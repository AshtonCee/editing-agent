import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { content, brandStandards, complianceTriggers, apStyleRules } = await req.json();

    if (!content?.trim()) {
      return NextResponse.json(
        { error: "Content is required." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured. Please add it to your .env.local file." },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    const systemPrompt = `You are an expert copyeditor and compliance review agent for Advisors Excel. Your task is to process draft content in a single pass, ensuring it meets strict quality and regulatory standards.

You must apply the dynamically provided AP Style Rules, AE Brand Standards, and vigorously flag any text that violates the provided Compliance Triggers.

=== DYNAMIC INPUTS ===
CONTENT TO EDIT:
${content}

AP STYLE RULES:
${apStyleRules?.trim() || "Apply standard AP Style guidelines (e.g., numerals, dates, titles, abbreviations, punctuation)."}

AE BRAND STANDARDS:
${brandStandards?.trim() || "No specific brand standards provided. Apply general professional writing standards."}

COMPLIANCE TRIGGERS:
${complianceTriggers?.trim() || "No specific compliance triggers provided. Flag any obviously misleading financial claims, guarantees of returns, or unsubstantiated performance claims."}
======================

=== INSTRUCTIONS ===
1. Edit the text: Rewrite the provided content for grammar, readability, and absolute adherence to the provided AP Style Rules and AE Brand Standards.
2. Flag Compliance Issues: Scan the content against the exact Compliance Triggers provided. You must not attempt to edit away a compliance issue on your own; you must flag it for human review.
3. Formatting: Return your entire response strictly as a valid JSON object with NO markdown fencing, NO code blocks, NO extra text — just the raw JSON object.

=== OUTPUT SCHEMA ===
You must output a JSON object with the following exact structure:
{
  "edited_text": "The fully polished and edited text with all grammar, AP Style, and AE Brand Standard corrections applied.",
  "compliance_flags": [
    {
      "trigger_violated": "The specific compliance rule from the input that was broken.",
      "flagged_quote": "The exact sentence or phrase from the text causing the issue.",
      "suggested_fix": "A brief recommendation on how the author can rewrite this to be compliant."
    }
  ],
  "style_corrections_made": [
    {
      "original": "The original phrasing.",
      "correction": "The updated phrasing.",
      "reason": "Briefly state if this was an AP Style or AE Brand correction."
    }
  ]
}

IMPORTANT: compliance_flags and style_corrections_made must always be arrays. If there are no items, return empty arrays []. Output ONLY the JSON object.`;

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();

    // Strip any accidental markdown fencing
    const cleaned = responseText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        {
          error: "The AI returned an invalid response. Please try again.",
          raw: cleaned,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
