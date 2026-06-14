import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  isValidEmail,
  normalizeEmail,
  normalizeWebsiteUrl,
} from "@/lib/validators";
import { Website } from "@/models";
import { runWebsiteMaintenanceAgent } from "@/services/website-maintenance/websiteMaintenanceAgent";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to run a scan." },
        { status: 401 },
      );
    }

    const body = await readJsonBody(request);
    await connectToDatabase();

    const website = await resolveWebsiteForScan(user, body);

    if (!website) {
      return NextResponse.json(
        { error: "Add a website in onboarding before running a scan." },
        { status: 400 },
      );
    }

    const report = await runWebsiteMaintenanceAgent({
      userId: user._id.toString(),
      websiteId: website._id.toString(),
      websiteUrl: website.url,
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error("Scan failed", error);
    return NextResponse.json(
      { error: "Unable to run website scan right now." },
      { status: 500 },
    );
  }
}

async function readJsonBody(request: Request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

async function resolveWebsiteForScan(
  user: { _id: unknown; email: string; name?: string },
  body: Record<string, unknown>,
) {
  const websiteId = String(body.websiteId ?? "").trim();

  if (websiteId) {
    return Website.findOne({ _id: websiteId, userId: user._id });
  }

  const rawWebsiteUrl = String(body.websiteUrl ?? "").trim();

  if (rawWebsiteUrl) {
    const websiteUrl = normalizeWebsiteUrl(rawWebsiteUrl);
    const reportEmail = normalizeEmail(String(body.reportEmail ?? user.email));
    const businessName =
      String(body.businessName ?? "").trim() || new URL(websiteUrl).hostname;
    const businessCategory =
      String(body.businessCategory ?? "").trim() || "Other";

    return Website.findOneAndUpdate(
      { userId: user._id, url: websiteUrl },
      {
        userId: user._id,
        businessName,
        url: websiteUrl,
        category: businessCategory,
        reportEmail: isValidEmail(reportEmail) ? reportEmail : user.email,
        githubRepositoryUrl: String(body.githubRepositoryUrl ?? "").trim(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  return Website.findOne({ userId: user._id }).sort({ createdAt: -1 });
}
