import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { isValidEmail, normalizeEmail } from "@/lib/validators";
import { Lead, Website } from "@/models";
import { analyzeLead } from "@/services/leadAnalysisAgent";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to view leads." },
        { status: 401 },
      );
    }

    await connectToDatabase();

    const website = await Website.findOne({ userId: user._id })
      .sort({ createdAt: -1 })
      .lean();

    if (!website) {
      return NextResponse.json({ leads: [] });
    }

    const leads = await Lead.find({ websiteId: website._id })
      .sort({ capturedAt: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({ leads: JSON.parse(JSON.stringify(leads)) });
  } catch (error) {
    console.error("Lead list failed", error);
    return NextResponse.json(
      { error: "Unable to load leads right now." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to add leads." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = normalizeEmail(String(body.email ?? ""));
    const phone = String(body.phone ?? "").trim();
    const businessType = String(body.businessType ?? "").trim();
    const serviceRequired = String(body.serviceRequired ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (!name || !isValidEmail(email) || !businessType || !serviceRequired) {
      return NextResponse.json(
        {
          error:
            "Name, valid email, business type, and service required are required.",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const website = await Website.findOne({ userId: user._id }).sort({
      createdAt: -1,
    });

    if (!website) {
      return NextResponse.json(
        { error: "Add a website before creating leads." },
        { status: 400 },
      );
    }

    const analysis = analyzeLead({
      name,
      email,
      phone,
      businessType,
      serviceRequired,
      message,
    });
    const lead = await Lead.create({
      websiteId: website._id,
      name,
      email,
      phone,
      businessType,
      serviceRequired,
      company: businessType,
      message,
      source: "manual-entry",
      status:
        analysis.category === "High Potential Lead" ? "qualified" : "new",
      capturedAt: new Date(),
      analysis,
    });

    return NextResponse.json(
      { lead: JSON.parse(JSON.stringify(lead)) },
      { status: 201 },
    );
  } catch (error) {
    console.error("Lead creation failed", error);
    return NextResponse.json(
      { error: "Unable to save lead right now." },
      { status: 500 },
    );
  }
}
