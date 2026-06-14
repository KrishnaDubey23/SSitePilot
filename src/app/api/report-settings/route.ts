import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { isValidEmail, normalizeEmail } from "@/lib/validators";
import { ReportSetting, Website } from "@/models";

const scanFrequencies = ["manual", "daily", "weekly", "monthly"] as const;

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to update report settings." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const recipientEmail = normalizeEmail(String(body.recipientEmail ?? ""));
    const scanFrequency = String(body.scanFrequency ?? "weekly");

    if (!isValidEmail(recipientEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid recipient email." },
        { status: 400 },
      );
    }

    if (!scanFrequencies.includes(scanFrequency as any)) {
      return NextResponse.json(
        { error: "Please choose a valid scan frequency." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const website = await Website.findOne({ userId: user._id }).sort({
      createdAt: -1,
    });

    if (!website) {
      return NextResponse.json(
        { error: "Add a website before updating report settings." },
        { status: 400 },
      );
    }

    website.reportEmail = recipientEmail;
    await website.save();

    const settings = await ReportSetting.findOneAndUpdate(
      { userId: user._id, websiteId: website._id },
      {
        userId: user._id,
        websiteId: website._id,
        recipientEmail,
        cadence: scanFrequency === "daily" ? "daily" : "weekly",
        scanFrequency,
        dailyReportEnabled: Boolean(body.dailyReportEnabled),
        weeklyReportEnabled: Boolean(body.weeklyReportEnabled),
        leadAlertsEnabled: Boolean(body.leadAlertsEnabled),
        enabled:
          Boolean(body.dailyReportEnabled) ||
          Boolean(body.weeklyReportEnabled) ||
          Boolean(body.leadAlertsEnabled),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    return NextResponse.json({
      settings: JSON.parse(JSON.stringify(settings)),
    });
  } catch (error) {
    console.error("Report settings update failed", error);
    return NextResponse.json(
      { error: "Unable to update report settings right now." },
      { status: 500 },
    );
  }
}
