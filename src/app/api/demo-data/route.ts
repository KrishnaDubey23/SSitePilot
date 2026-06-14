import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  EmailReport,
  Issue,
  Lead,
  Recommendation,
  ScanResult,
  Website,
} from "@/models";

export async function DELETE() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to clear demo data." },
        { status: 401 },
      );
    }

    await connectToDatabase();

    const website = await Website.findOne({ userId: user._id }).sort({
      createdAt: -1,
    });

    if (!website) {
      return NextResponse.json({ deleted: 0 });
    }

    const [scans, issues, recommendations, leads, reports] = await Promise.all([
      ScanResult.deleteMany({ websiteId: website._id }),
      Issue.deleteMany({ websiteId: website._id }),
      Recommendation.deleteMany({ websiteId: website._id }),
      Lead.deleteMany({ websiteId: website._id }),
      EmailReport.deleteMany({ websiteId: website._id }),
    ]);

    return NextResponse.json({
      deleted:
        scans.deletedCount +
        issues.deletedCount +
        recommendations.deletedCount +
        leads.deletedCount +
        reports.deletedCount,
    });
  } catch (error) {
    console.error("Clear demo data failed", error);
    return NextResponse.json(
      { error: "Unable to clear demo data right now." },
      { status: 500 },
    );
  }
}
