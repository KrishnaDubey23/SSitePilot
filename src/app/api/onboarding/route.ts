import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  isValidEmail,
  normalizeEmail,
  normalizeOptionalUrl,
  normalizeWebsiteUrl,
} from "@/lib/validators";
import { ReportSetting, User, Website } from "@/models";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to complete onboarding." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const businessName = String(body.businessName ?? "").trim();
    const businessCategory = String(body.businessCategory ?? "").trim();
    const reportEmail = normalizeEmail(String(body.reportEmail ?? ""));

    if (businessName.length < 2) {
      return NextResponse.json(
        { error: "Business name must be at least 2 characters." },
        { status: 400 },
      );
    }

    if (!businessCategory) {
      return NextResponse.json(
        { error: "Please choose a business category." },
        { status: 400 },
      );
    }

    if (!isValidEmail(reportEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid report email." },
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

    const website = await Website.findOneAndUpdate(
      { userId: user._id, url: websiteUrl },
      {
        userId: user._id,
        businessName,
        url: websiteUrl,
        category: businessCategory,
        reportEmail,
        githubRepositoryUrl,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    await ReportSetting.findOneAndUpdate(
      { userId: user._id, websiteId: website._id },
      {
        userId: user._id,
        websiteId: website._id,
        recipientEmail: reportEmail,
        cadence: "weekly",
        enabled: true,
      },
      { upsert: true, setDefaultsOnInsert: true },
    );

    await User.findByIdAndUpdate(user._id, { onboardingCompleted: true });

    return NextResponse.json({
      websiteId: website._id.toString(),
      redirectPath: "/dashboard",
    });
  } catch (error) {
    console.error("Onboarding failed", error);
    return NextResponse.json(
      { error: "Unable to save onboarding details right now." },
      { status: 500 },
    );
  }
}
