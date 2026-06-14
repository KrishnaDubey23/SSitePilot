import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { signAuthToken, setAuthCookie } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  Issue,
  Lead,
  Recommendation,
  ReportSetting,
  ScanResult,
  User,
  Website,
} from "@/models";

const demoEmail = "demo@aiwebsitegrowthagent.local";

export async function POST() {
  try {
    await connectToDatabase();

    let user = await User.findOne({ email: demoEmail });

    if (!user) {
      const passwordHash = await bcrypt.hash("demo-password", 12);
      user = await User.create({
        name: "Demo User",
        email: demoEmail,
        passwordHash,
        role: "demo",
        onboardingCompleted: true,
      });
    }

    const website = await Website.findOneAndUpdate(
      { userId: user._id, url: "https://example.com/" },
      {
        userId: user._id,
        businessName: "Example Growth Studio",
        url: "https://example.com/",
        category: "Professional services",
        reportEmail: "demo@aiwebsitegrowthagent.local",
        githubRepositoryUrl: "https://github.com/example/growth-site",
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    await ReportSetting.findOneAndUpdate(
      { userId: user._id, websiteId: website._id },
      {
        userId: user._id,
        websiteId: website._id,
        recipientEmail: "demo@aiwebsitegrowthagent.local",
        cadence: "weekly",
        enabled: true,
      },
      { upsert: true, setDefaultsOnInsert: true },
    );

    const scan = await ScanResult.findOneAndUpdate(
      { websiteId: website._id, status: "completed" },
      {
        websiteId: website._id,
        status: "completed",
        score: 84,
        summary: "Demo scan with SEO and conversion opportunities.",
        scannedAt: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const issue = await Issue.findOneAndUpdate(
      { websiteId: website._id, title: "Homepage title can target buying intent" },
      {
        websiteId: website._id,
        scanResultId: scan._id,
        category: "seo",
        check: "homepage-title-buying-intent",
        severity: "medium",
        title: "Homepage title can target buying intent",
        description:
          "The current title is brand-first. Add service and location terms to match search intent.",
        pageUrl: "https://example.com/",
        status: "open",
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    await Recommendation.findOneAndUpdate(
      { websiteId: website._id, title: "Rewrite the homepage title and H1" },
      {
        websiteId: website._id,
        issueId: issue._id,
        title: "Rewrite the homepage title and H1",
        description:
          "Use a clear service-led phrase and add proof points above the fold to improve qualified lead intent.",
        priority: "high",
        effort: "small",
        impact: "leads",
        status: "suggested",
      },
      { upsert: true, setDefaultsOnInsert: true },
    );

    await Lead.findOneAndUpdate(
      { websiteId: website._id, email: "jordan@example.com" },
      {
        websiteId: website._id,
        name: "Jordan Lee",
        email: "jordan@example.com",
        company: "Northstar Ops",
        source: "contact-form",
        status: "new",
        message: "Interested in improving our site conversion rate.",
      },
      { upsert: true, setDefaultsOnInsert: true },
    );

    await User.findByIdAndUpdate(user._id, { onboardingCompleted: true });

    const token = signAuthToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({ redirectPath: "/dashboard" });
    setAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error("Demo login failed", error);
    return NextResponse.json(
      { error: "Unable to start the demo right now." },
      { status: 500 },
    );
  }
}
