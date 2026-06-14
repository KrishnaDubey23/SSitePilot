import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Issue, Website } from "@/models";

const allowedStatuses = ["open", "fixed", "ignored"] as const;
type IssueStatus = (typeof allowedStatuses)[number];

export async function PATCH(
  request: Request,
  { params }: { params: { issueId: string } },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to update issues." },
        { status: 401 },
      );
    }

    if (!Types.ObjectId.isValid(params.issueId)) {
      return NextResponse.json(
        { error: "Invalid issue id." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const status = String(body.status ?? "").trim();

    if (!allowedStatuses.includes(status as IssueStatus)) {
      return NextResponse.json(
        { error: "Status must be Open, Fixed, or Ignored." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const issue = await Issue.findById(params.issueId);

    if (!issue) {
      return NextResponse.json(
        { error: "Issue not found." },
        { status: 404 },
      );
    }

    const website = await Website.findOne({
      _id: issue.websiteId,
      userId: user._id,
    });

    if (!website) {
      return NextResponse.json(
        { error: "Issue not found." },
        { status: 404 },
      );
    }

    issue.status = status as IssueStatus;
    await issue.save();

    return NextResponse.json({
      issueId: issue._id.toString(),
      status: issue.status,
    });
  } catch (error) {
    console.error("Issue status update failed", error);
    return NextResponse.json(
      { error: "Unable to update issue status right now." },
      { status: 500 },
    );
  }
}
