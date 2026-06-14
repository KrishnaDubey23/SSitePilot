export type LeadAnalysisInput = {
  name: string;
  email: string;
  phone?: string;
  businessType: string;
  serviceRequired: string;
  message: string;
};

export type LeadAnalysisResult = {
  buyingIntent: number;
  urgency: number;
  budgetMention: string;
  businessSize: string;
  serviceFit: number;
  timeline: string;
  leadScore: number;
  category:
    | "High Potential Lead"
    | "Medium Potential Lead"
    | "Low Potential Lead";
  aiSummary: string;
  reason: string;
  suggestedNextAction: string;
};

const buyingIntentTerms = [
  "need",
  "looking for",
  "hire",
  "quote",
  "proposal",
  "pricing",
  "interested",
  "book",
  "schedule",
  "start",
  "ready",
  "help",
];

const urgencyTerms = [
  "urgent",
  "asap",
  "immediately",
  "this week",
  "next week",
  "soon",
  "deadline",
  "launch",
  "today",
  "tomorrow",
];

const budgetTerms = [
  "budget",
  "$",
  "usd",
  "inr",
  "cost",
  "price",
  "pricing",
  "quote",
  "investment",
];

const largeBusinessTerms = [
  "enterprise",
  "multi-location",
  "franchise",
  "team",
  "employees",
  "company",
  "agency",
];

export function analyzeLead(input: LeadAnalysisInput): LeadAnalysisResult {
  const text = [
    input.businessType,
    input.serviceRequired,
    input.message,
  ]
    .join(" ")
    .toLowerCase();

  const buyingIntent = scoreTerms(text, buyingIntentTerms, 35, 95);
  const urgency = scoreUrgency(text);
  const serviceFit = scoreServiceFit(input.serviceRequired, input.message);
  const budgetMention = detectBudgetMention(text);
  const businessSize = detectBusinessSize(text, input.businessType);
  const budgetBusinessScore = scoreBudgetAndBusinessSize(
    budgetMention,
    businessSize,
  );
  const leadScore = Math.round(
    buyingIntent * 0.35 +
      urgency * 0.25 +
      serviceFit * 0.2 +
      budgetBusinessScore * 0.2,
  );
  const category = getLeadCategory(leadScore);
  const timeline = detectTimeline(text);

  return {
    buyingIntent,
    urgency,
    budgetMention,
    businessSize,
    serviceFit,
    timeline,
    leadScore,
    category,
    aiSummary: buildSummary(input, leadScore, category),
    reason: buildReason({
      buyingIntent,
      urgency,
      serviceFit,
      budgetMention,
      businessSize,
      timeline,
    }),
    suggestedNextAction: getSuggestedNextAction(category, timeline),
  };
}

function scoreTerms(
  text: string,
  terms: string[],
  baseScore: number,
  maxScore: number,
) {
  const matches = terms.filter((term) => text.includes(term)).length;
  return Math.min(maxScore, baseScore + matches * 12);
}

function scoreUrgency(text: string) {
  if (/\b(today|tomorrow|asap|urgent|immediately)\b/.test(text)) {
    return 95;
  }

  if (/\b(this week|next week|deadline|launch)\b/.test(text)) {
    return 80;
  }

  if (/\b(soon|this month|next month)\b/.test(text)) {
    return 62;
  }

  return 35;
}

function scoreServiceFit(serviceRequired: string, message: string) {
  const combined = `${serviceRequired} ${message}`.toLowerCase();

  if (!serviceRequired.trim()) {
    return 35;
  }

  if (
    /\b(website|seo|lead|conversion|growth|redesign|maintenance|landing page|performance|content)\b/.test(
      combined,
    )
  ) {
    return 92;
  }

  if (message.trim().length > 80) {
    return 72;
  }

  return 58;
}

function detectBudgetMention(text: string) {
  if (/\$\s?\d+|\b\d+\s?(k|usd|inr|dollars|rupees)\b/.test(text)) {
    return "Specific budget mentioned";
  }

  if (budgetTerms.some((term) => text.includes(term))) {
    return "Budget or pricing mentioned";
  }

  return "No budget mentioned";
}

function detectBusinessSize(text: string, businessType: string) {
  const combined = `${businessType} ${text}`.toLowerCase();

  if (/\b(enterprise|500\+|1000\+|national|global)\b/.test(combined)) {
    return "Enterprise";
  }

  if (largeBusinessTerms.some((term) => combined.includes(term))) {
    return "Growing business";
  }

  if (/\b(startup|solo|founder|local|small business)\b/.test(combined)) {
    return "Small business";
  }

  return "Unknown business size";
}

function scoreBudgetAndBusinessSize(
  budgetMention: string,
  businessSize: string,
) {
  let score = 35;

  if (budgetMention === "Specific budget mentioned") {
    score += 35;
  } else if (budgetMention === "Budget or pricing mentioned") {
    score += 22;
  }

  if (businessSize === "Enterprise") {
    score += 25;
  } else if (businessSize === "Growing business") {
    score += 18;
  } else if (businessSize === "Small business") {
    score += 10;
  }

  return Math.min(100, score);
}

function detectTimeline(text: string) {
  if (/\b(today|tomorrow|asap|immediately)\b/.test(text)) {
    return "Immediate";
  }

  if (/\b(this week|next week|within a week)\b/.test(text)) {
    return "Within 1 week";
  }

  if (/\b(this month|next month|30 days)\b/.test(text)) {
    return "Within 30 days";
  }

  if (/\b(quarter|q1|q2|q3|q4)\b/.test(text)) {
    return "This quarter";
  }

  return "Not specified";
}

function getLeadCategory(score: number): LeadAnalysisResult["category"] {
  if (score >= 75) {
    return "High Potential Lead";
  }

  if (score >= 50) {
    return "Medium Potential Lead";
  }

  return "Low Potential Lead";
}

function buildSummary(
  input: LeadAnalysisInput,
  score: number,
  category: LeadAnalysisResult["category"],
) {
  const name = input.name || "This lead";
  return `${name} is a ${category.toLowerCase()} with a lead score of ${score}/100 for ${input.serviceRequired || "the requested service"}.`;
}

function buildReason({
  buyingIntent,
  urgency,
  serviceFit,
  budgetMention,
  businessSize,
  timeline,
}: Pick<
  LeadAnalysisResult,
  | "buyingIntent"
  | "urgency"
  | "serviceFit"
  | "budgetMention"
  | "businessSize"
  | "timeline"
>) {
  return `Buying intent ${buyingIntent}/100, urgency ${urgency}/100, service fit ${serviceFit}/100, ${budgetMention.toLowerCase()}, ${businessSize.toLowerCase()}, timeline ${timeline.toLowerCase()}.`;
}

function getSuggestedNextAction(
  category: LeadAnalysisResult["category"],
  timeline: string,
) {
  if (category === "High Potential Lead") {
    return timeline === "Immediate"
      ? "Call within 15 minutes and send a same-day proposal outline."
      : "Book a discovery call and send a tailored audit summary.";
  }

  if (category === "Medium Potential Lead") {
    return "Reply with qualifying questions and offer a short consultation.";
  }

  return "Add to nurture, send a helpful resource, and ask one qualifying question.";
}
