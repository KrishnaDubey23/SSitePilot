import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  isValidEmail,
  normalizeEmail,
  normalizeOptionalUrl,
  normalizeWebsiteUrl,
} from "@/lib/validators";
import { ReportSetting, Website } from "@/models";

const scanFrequencies = ["manual", "daily", "weekly", "monthly"] as const;

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to update settings." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const businessName = String(body.businessName ?? "").trim();
    const category = String(body.category ?? "").trim();
    const reportEmail = normalizeEmail(String(body.reportEmail ?? ""));
    const scanFrequency = String(body.scanFrequency ?? "weekly");

    if (businessName.length < 2 || !category || !isValidEmail(reportEmail)) {
      return NextResponse.json(
        { error: "Business name, category, and valid report email are required." },
        { status: 400 },
      );
    }

    if (!scanFrequencies.includes(scanFrequency as any)) {
      return NextResponse.json(
        { error: "Please choose a valid scan frequency." },
        { status: 400 },
      );
    }

    let websiteUrl: string;
    let githubRepositoryUrl: string | undefined;

    try {
      websiteUrl = normalizeWebsiteUrl(String(body.websiteUrl ?? ""));
      githubRepositoryUrl = normalizeOptionalUrl(
        String(body.githubRepositoryUrl ?? ""),
      );
    } catch {
      return NextResponse.json(
        { error: "Please enter valid http or https URLs." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const website = await Website.findOne({ userId: user._id }).sort({
      createdAt: -1,
    });

    if (!website) {
      return NextResponse.json(
        { error: "Website settings not found." },
        { status: 404 },
      );
    }

    website.businessName = businessName;
    website.url = websiteUrl;
    website.category = category;
    website.reportEmail = reportEmail;
    website.githubRepositoryUrl = githubRepositoryUrl;
    await website.save();

    await ReportSetting.findOneAndUpdate(
      { userId: user._id, websiteId: website._id },
      {
        userId: user._id,
        websiteId: website._id,
        recipientEmail: reportEmail,
        scanFrequency,
        cadence: scanFrequency === "daily" ? "daily" : "weekly",
      },
      { upsert: true, setDefaultsOnInsert: true },
    );

    return NextResponse.json({
      website: JSON.parse(JSON.stringify(website)),
    });
  } catch (error) {
    console.error("Profile settings update failed", error);
    return NextResponse.json(
      { error: "Unable to update settings right now." },
      { status: 500 },
    );
  }
}
