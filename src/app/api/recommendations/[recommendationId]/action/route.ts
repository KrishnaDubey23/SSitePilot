import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Issue, Recommendation, Website } from "@/models";

const actions = ["mark_fixed", "ignore", "send_to_developer"] as const;
type RecommendationAction = (typeof actions)[number];

export async function POST(
  request: Request,
  { params }: { params: { recommendationId: string } },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to update recommendations." },
        { status: 401 },
      );
    }

    if (!Types.ObjectId.isValid(params.recommendationId)) {
      return NextResponse.json(
        { error: "Invalid recommendation id." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const action = String(body.action ?? "") as RecommendationAction;

    if (!actions.includes(action)) {
      return NextResponse.json(
        { error: "Invalid recommendation action." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const recommendation = await Recommendation.findById(
      params.recommendationId,
    );

    if (!recommendation) {
      return NextResponse.json(
        { error: "Recommendation not found." },
        { status: 404 },
      );
    }

    const website = await Website.findOne({
      _id: recommendation.websiteId,
      userId: user._id,
    });

    if (!website) {
      return NextResponse.json(
        { error: "Recommendation not found." },
        { status: 404 },
      );
    }

    if (action === "mark_fixed") {
      recommendation.status = "done";

      if (recommendation.issueId) {
        await Issue.findByIdAndUpdate(recommendation.issueId, {
          status: "fixed",
        });
      }
    }

    if (action === "ignore") {
      recommendation.status = "dismissed";
    }

    if (action === "send_to_developer") {
      recommendation.status = "accepted";
      recommendation.developerStatus = "sent_to_developer";
    }

    await recommendation.save();

    return NextResponse.json({
      recommendationId: recommendation._id.toString(),
      status: recommendation.status,
      developerStatus: recommendation.developerStatus,
    });
  } catch (error) {
    console.error("Recommendation action failed", error);
    return NextResponse.json(
      { error: "Unable to update recommendation right now." },
      { status: 500 },
    );
  }
}
