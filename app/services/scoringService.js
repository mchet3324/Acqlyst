import { SCORE_WEIGHTS } from "../constants.js";

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

export function computeConfidence(input) {
  const components = [
    {
      key: "documentCompleteness",
      label: "Document completeness",
      score: clamp(input.documentCompleteness ?? 50),
    },
    {
      key: "financialConsistency",
      label: "Financial consistency",
      score: clamp(input.financialConsistency ?? 55),
    },
    {
      key: "debtResilience",
      label: "Debt resilience",
      score: clamp(input.debtResilience ?? 52),
    },
    {
      key: "marketSensitivity",
      label: "Market sensitivity",
      score: clamp(input.marketSensitivity ?? 53),
    },
    {
      key: "sponsorConfidence",
      label: "Sponsor confidence",
      score: clamp(input.sponsorConfidence ?? 54),
    },
  ];

  const overallScore = Math.round(
    components.reduce(
      (acc, component) => acc + component.score * SCORE_WEIGHTS[component.key],
      0
    )
  );

  const rationale =
    overallScore >= 75
      ? "Higher first-pass confidence. Continue full underwriting validation."
      : overallScore >= 60
      ? "Moderate confidence. Proceed with targeted diligence follow-ups."
      : "Lower confidence. Resolve missing documents and assumptions first.";

  return { overallScore, components, rationale };
}
