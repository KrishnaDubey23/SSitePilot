type RecommendationCopyInput = {
  recommendedAction: string;
  whyItMatters: string;
  businessImpact: string;
  relatedIssue?: string;
  websiteUrl?: string;
};

export async function generateRecommendationCopy(
  input: RecommendationCopyInput,
) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    const aiCopy = await generateWithOpenAI(input, apiKey);

    if (aiCopy) {
      return aiCopy;
    }
  }

  return generateRuleBasedCopy(input);
}

async function generateWithOpenAI(
  input: RecommendationCopyInput,
  apiKey: string,
) {
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content:
              "Write concise website copy or code suggestions for a website growth recommendation. Return only the suggested copy/code.",
          },
          {
            role: "user",
            content: JSON.stringify(input),
          },
        ],
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const outputText = data.output_text;

    if (typeof outputText === "string" && outputText.trim()) {
      return outputText.trim();
    }

    const nestedText = data.output?.[0]?.content?.[0]?.text;
    return typeof nestedText === "string" && nestedText.trim()
      ? nestedText.trim()
      : null;
  } catch {
    return null;
  }
}

function generateRuleBasedCopy(input: RecommendationCopyInput) {
  const action = input.recommendedAction.toLowerCase();

  if (action.includes("meta description")) {
    return '<meta name="description" content="Improve your website performance, SEO, and lead generation with a practical growth audit. Book your consultation today.">';
  }

  if (action.includes("title")) {
    return "<title>Website Growth and SEO Services for Growing Businesses | Your Brand</title>";
  }

  if (action.includes("heading") || action.includes("h1")) {
    return "<h1>Turn Your Website Into a Reliable Lead Generation Channel</h1>";
  }

  if (action.includes("alt text") || action.includes("image")) {
    return '<img src="/team-planning.jpg" alt="Website growth team reviewing SEO and conversion improvements">';
  }

  if (action.includes("offer") || action.includes("stale")) {
    return "Replace stale campaign text with: Book a Website Growth Audit and get a prioritized action plan for your next 30 days.";
  }

  if (action.includes("link") || action.includes("cta")) {
    return '<a href="/contact" class="button">Book a Website Growth Audit</a>';
  }

  if (action.includes("speed") || action.includes("response")) {
    return "Add caching for rendered pages, defer non-critical scripts, and profile server work before the first HTML response.";
  }

  return `Suggested update: ${input.recommendedAction}. Use clear benefit-led copy, connect it to ${input.businessImpact.toLowerCase()}, and point visitors to the next conversion step.`;
}
