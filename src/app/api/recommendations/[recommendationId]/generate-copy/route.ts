import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Issue, Recommendation, Website } from "@/models";
import { generateRecommendationCopy } from "@/services/recommendationCopyAgent";

export async function POST(
  request: Request,
  { params }: { params: { recommendationId: string } },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to generate copy." },
        { status: 401 },
      );
    }

    if (!Types.ObjectId.isValid(params.recommendationId)) {
      return NextResponse.json(
        { error: "Invalid recommendation id." },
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

    const issue = recommendation.issueId
      ? await Issue.findById(recommendation.issueId)
      : null;
    const suggestedCopyOrCode = await generateRecommendationCopy({
      recommendedAction: recommendation.title,
      whyItMatters:
        recommendation.whyItMatters ??
        "This recommendation supports website growth and trust.",
      businessImpact:
        recommendation.businessImpact ??
        "Improves website conversion readiness.",
      relatedIssue: issue?.title,
      websiteUrl: website.url,
    });

    recommendation.suggestedCopyOrCode = suggestedCopyOrCode;
    recommendation.aiSuggestion = suggestedCopyOrCode;
    await recommendation.save();

    return NextResponse.json({
      recommendationId: recommendation._id.toString(),
      suggestedCopyOrCode,
      aiSuggestion: recommendation.aiSuggestion,
      usedOpenAI: Boolean(process.env.OPENAI_API_KEY),
    });
  } catch (error) {
    console.error("Recommendation copy generation failed", error);
    return NextResponse.json(
      { error: "Unable to generate copy right now." },
      { status: 500 },
    );
  }
}
