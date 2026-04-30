export const REQUIRED_DOC_TYPES = ["om", "t12", "rent_roll"];
export const MAX_FILE_COUNT = 25;

export const DEAL_STATUS = {
  DRAFT: "draft",
  PROCESSING: "processing",
  READY: "ready",
  ERROR: "error",
};

export const SCORE_WEIGHTS = {
  documentCompleteness: 0.3,
  financialConsistency: 0.25,
  debtResilience: 0.2,
  marketSensitivity: 0.15,
  sponsorConfidence: 0.1,
};
