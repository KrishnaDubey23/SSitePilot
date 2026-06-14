import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Issue, Recommendation, ScanResult, Website } from "@/models";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to view scans." },
        { status: 401 },
      );
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const websiteId = searchParams.get("websiteId");
    const website = websiteId
      ? await Website.findOne({ _id: websiteId, userId: user._id }).lean()
      : await Website.findOne({ userId: user._id })
          .sort({ createdAt: -1 })
          .lean();

    if (!website) {
      return NextResponse.json(
        { error: "No website found for this user." },
        { status: 404 },
      );
    }

    const scan = await ScanResult.findOne({ websiteId: website._id })
      .sort({ createdAt: -1 })
      .lean();

    if (!scan) {
      return NextResponse.json(
        { error: "No scan has been run for this website yet." },
        { status: 404 },
      );
    }

    const [issues, recommendations] = await Promise.all([
      Issue.find({ scanResultId: scan._id }).sort({ severity: 1 }).lean(),
      Recommendation.find({ websiteId: website._id })
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    return NextResponse.json(
      serialize({
        website,
        scan,
        issues,
        recommendations,
      }),
    );
  } catch (error) {
    console.error("Latest scan lookup failed", error);
    return NextResponse.json(
      { error: "Unable to load latest scan right now." },
      { status: 500 },
    );
  }
}

function serialize<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}
