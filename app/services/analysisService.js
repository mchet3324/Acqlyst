import { computeConfidence } from "./scoringService.js";

export function buildAnalysis({ deal, docSignals }) {
  const confidence = computeConfidence(docSignals);

  return {
    confidence,
    investmentSummary: `${deal.name} in ${deal.location} appears directionally viable for first-pass review, subject to verification of operating assumptions, capital plan, and exit sensitivity.`,
    riskItems: [
      "Validate expense normalization against trailing operating statements.",
      "Pressure test rent premium assumptions against live submarket comparables.",
      "Evaluate refinance and exit risk under cap-rate expansion scenarios.",
    ],
    sponsorQuestions: [
      "Which core assumptions are supported by hard third-party evidence?",
      "What is your fallback plan if renovation premium capture underperforms?",
      "How did prior deals in this submarket perform versus original pro forma?",
    ],
    sensitivityScenarios: [
      { scenario: "Base", noi: "0%", cap: "0 bps", impact: "0%" },
      { scenario: "Downside", noi: "-7%", cap: "+50 bps", impact: "-13% to -17%" },
      {
        scenario: "Severe downside",
        noi: "-12%",
        cap: "+100 bps",
        impact: "-21% to -27%",
      },
      { scenario: "Upside", noi: "+5%", cap: "-25 bps", impact: "+8% to +12%" },
    ],
    missingDocuments: docSignals.missingDocuments,
    detectedDocTypes: docSignals.detectedDocTypes,
    detectionEvidence: docSignals.evidence,
    parsingStats: docSignals.parsingStats,
    disclaimer:
      "Acqlyst is first-pass underwriting support and not financial, legal, or tax advice.",
  };
}
