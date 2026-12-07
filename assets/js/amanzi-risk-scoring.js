/**
 * Amanzi Africa — deterministic A–F risk scorecard (prototype).
 *
 * This module is deliberately separate from AI narrative generation.
 * It calculates weighted scores only from human-reviewed component inputs.
 * It is not a probability-of-default model and must not make lending decisions.
 *
 * Not yet wired to production. Use synthetic data for development and testing.
 */

export const RISK_GRADE_BANDS = Object.freeze([
  { grade: "A", min: 85, label: "Strong / very low observed risk" },
  { grade: "B", min: 75, label: "Good / low observed risk" },
  { grade: "C", min: 65, label: "Moderate risk" },
  { grade: "D", min: 50, label: "Elevated risk" },
  { grade: "E", min: 35, label: "High risk" },
  { grade: "F", min: 0, label: "Very high / currently unacceptable risk" }
]);

export const SCORECARD_CONFIG = Object.freeze({
  business_intelligence: Object.freeze([
    { key: "financial_health", label: "Financial health and cash-flow quality", weight: 20 },
    { key: "debt_burden", label: "Debt burden and repayment history", weight: 15 },
    { key: "commercial_ecosystem", label: "Commercial ecosystem", weight: 15 },
    { key: "governance_integrity", label: "Governance, management and information integrity", weight: 15 },
    { key: "operational_performance", label: "Operational performance and continuity", weight: 10 },
    { key: "macro_sector_exposure", label: "Sector and macroeconomic exposure", weight: 15 },
    { key: "management_adaptability", label: "Management decisions and adaptability", weight: 10 }
  ]),
  debt_transaction: Object.freeze([
    { key: "repayment_source", label: "Repayment source and cash generation", weight: 25 },
    { key: "debt_service_resilience", label: "Debt service capacity and stress resilience", weight: 20 },
    { key: "purpose_amount", label: "Financing purpose and amount suitability", weight: 15 },
    { key: "tenor_alignment", label: "Tenor and repayment alignment", weight: 15 },
    { key: "transaction_evidence", label: "Buyer, supplier and transaction evidence", weight: 10 },
    { key: "existing_obligations", label: "Existing obligations and priority", weight: 10 },
    { key: "risk_mitigants", label: "Risk mitigants and structure", weight: 5 }
  ])
});

const isValidNumber = (value) =>
  typeof value === "number" && Number.isFinite(value);

export function gradeForScore(score) {
  if (!isValidNumber(score) || score < 0 || score > 100) return null;
  return RISK_GRADE_BANDS.find((band) => score >= band.min)?.grade ?? "F";
}

/**
 * @param {object} input
 * @param {"business_intelligence"|"debt_transaction"} input.assessmentType
 * @param {Record<string, {score:number|null, evidenceCoverage:number}>} input.components
 * @param {"none"|"pending_review"|"confirmed"|"not_substantiated"|"remediated"} [input.integrityOverride]
 * @param {number} [input.minimumEvidenceCoverage=80]
 */
export function calculateRiskAssessment({
  assessmentType,
  components,
  integrityOverride = "none",
  minimumEvidenceCoverage = 80
}) {
  const dimensions = SCORECARD_CONFIG[assessmentType];
  if (!dimensions) throw new Error("Unsupported assessment type.");
  if (!components || typeof components !== "object") {
    throw new Error("Component assessments are required.");
  }
  if (!isValidNumber(minimumEvidenceCoverage) ||
      minimumEvidenceCoverage < 0 || minimumEvidenceCoverage > 100) {
    throw new Error("Minimum evidence coverage must be between 0 and 100.");
  }
  const allowedOverrides = new Set([
    "none", "pending_review", "confirmed", "not_substantiated", "remediated"
  ]);
  if (!allowedOverrides.has(integrityOverride)) {
    throw new Error("Invalid integrity override status.");
  }

  const expectedWeight = dimensions.reduce((sum, item) => sum + item.weight, 0);
  if (expectedWeight !== 100) {
    throw new Error("Configured scorecard weights must total 100.");
  }

  let weightedPoints = 0;
  let assessedWeight = 0;
  let weightedEvidence = 0;

  const breakdown = dimensions.map((dimension) => {
    const supplied = components[dimension.key] ?? {};
    const score = supplied.score;
    const evidenceCoverage = supplied.evidenceCoverage ?? 0;

    if (!isValidNumber(evidenceCoverage) ||
        evidenceCoverage < 0 || evidenceCoverage > 100) {
      throw new Error(`Invalid evidence coverage for ${dimension.key}.`);
    }
    if (score !== null && score !== undefined &&
        (!isValidNumber(score) || score < 0 || score > 100)) {
      throw new Error(`Invalid component score for ${dimension.key}.`);
    }

    const assessed = isValidNumber(score);
    if (assessed) {
      weightedPoints += score * dimension.weight;
      assessedWeight += dimension.weight;
    }
    weightedEvidence += evidenceCoverage * dimension.weight;

    return Object.freeze({
      ...dimension,
      score: assessed ? score : null,
      weightedContribution: assessed
        ? Number((score * dimension.weight / 100).toFixed(3))
        : null,
      evidenceCoverage,
      assessed
    });
  });

  const evidenceCoverage = Number((weightedEvidence / 100).toFixed(2));
  const complete = assessedWeight === 100;
  const provisionalScore = assessedWeight > 0
    ? Number((weightedPoints / assessedWeight).toFixed(2))
    : null;

  if (integrityOverride === "pending_review") {
    return Object.freeze({
      assessmentType,
      status: "HOLD_FOR_INTEGRITY_REVIEW",
      score: null,
      provisionalScore,
      grade: null,
      evidenceCoverage,
      complete,
      integrityOverride,
      breakdown
    });
  }

  if (integrityOverride === "confirmed") {
    return Object.freeze({
      assessmentType,
      status: "INTEGRITY_OVERRIDE_CONFIRMED",
      score: 0,
      provisionalScore,
      grade: "F",
      evidenceCoverage,
      complete,
      integrityOverride,
      ratingBasis: "human-confirmed material integrity override",
      breakdown
    });
  }

  const finalisable = complete && evidenceCoverage >= minimumEvidenceCoverage;
  const score = finalisable ? provisionalScore : null;

  return Object.freeze({
    assessmentType,
    status: finalisable ? "PROVISIONAL_GRADE_READY_FOR_HUMAN_REVIEW" : "INCOMPLETE_EVIDENCE",
    score,
    provisionalScore,
    grade: score === null ? null : gradeForScore(score),
    evidenceCoverage,
    complete,
    integrityOverride,
    breakdown
  });
}
