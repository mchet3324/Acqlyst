const uploadForm = document.getElementById("uploadForm");
const analyzeButton = document.getElementById("analyzeButton");
const formError = document.getElementById("formError");
const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");
const errorState = document.getElementById("errorState");
const errorText = document.getElementById("errorText");
const results = document.getElementById("results");

const summaryText = document.getElementById("summaryText");
const confidenceScore = document.getElementById("confidenceScore");
const confidenceRationale = document.getElementById("confidenceRationale");
const riskList = document.getElementById("riskList");
const questionsList = document.getElementById("questionsList");
const sensitivityBody = document.getElementById("sensitivityBody");

const requiredKeywords = ["om", "t12", "rent"];

function setVisibility({ loading = false, empty = false, error = false, showResults = false }) {
  loadingState.classList.toggle("hidden", !loading);
  emptyState.classList.toggle("hidden", !empty);
  errorState.classList.toggle("hidden", !error);
  results.classList.toggle("hidden", !showResults);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function getFileCoverageScore(files) {
  const names = Array.from(files, (f) => f.name.toLowerCase());
  let hits = 0;
  requiredKeywords.forEach((key) => {
    if (names.some((n) => n.includes(key))) hits += 1;
  });
  return Math.round((hits / requiredKeywords.length) * 20);
}

function buildReview(input) {
  const baseScore = 52;
  const coverageScore = getFileCoverageScore(input.files);
  const priceScaleScore = input.purchasePrice > 20000000 ? -5 : 6;
  const confidence = Math.max(25, Math.min(92, baseScore + coverageScore + priceScaleScore));

  const riskItems = [
    "Operational execution risk: review trailing expense controls and payroll trend consistency.",
    "Income durability risk: confirm in-place rent growth assumptions against current comps.",
    "Exit liquidity risk: pressure test valuation if cap rates expand 50-100 bps.",
    "Debt structure risk: verify DSCR durability under higher rates and slower lease-up.",
  ];

  const sponsorQuestions = [
    "What are your top three assumptions in the current business plan and why?",
    "Which value-add line items have recent hard bids versus internal estimates?",
    "How have similar assets in this submarket performed versus pro forma over 24 months?",
    "What contingency plan do you use if renovation premiums underperform by 15%?",
  ];

  const scenarioRows = [
    { label: "Base", noi: "0%", cap: "0 bps", impact: "0%" },
    { label: "Downside", noi: "-7%", cap: "+50 bps", impact: "-13% to -17%" },
    { label: "Severe downside", noi: "-12%", cap: "+100 bps", impact: "-21% to -27%" },
    { label: "Upside", noi: "+5%", cap: "-25 bps", impact: "+8% to +12%" },
  ];

  const summary = `${input.dealName} in ${input.location} at ${formatCurrency(
    input.purchasePrice
  )} appears to be a potentially viable acquisition candidate for first-pass review, contingent on validating operating assumptions, debt resilience, and sponsor execution plan. Current package coverage is ${
    input.files.length
  } file(s), which supports directional diligence but still requires full model verification before any investment decision.`;

  const rationale =
    confidence >= 75
      ? "Higher confidence for first-pass underwriting due to stronger document coverage and manageable pricing profile."
      : confidence >= 60
      ? "Moderate confidence. Proceed with targeted diligence before advancing to final IC recommendation."
      : "Lower confidence. Missing documents and/or underwriting pressure points require deeper review.";

  return { confidence, riskItems, sponsorQuestions, scenarioRows, summary, rationale };
}

function renderResults(review) {
  summaryText.textContent = review.summary;
  confidenceScore.textContent = String(review.confidence);
  confidenceRationale.textContent = review.rationale;

  riskList.innerHTML = "";
  review.riskItems.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    riskList.appendChild(li);
  });

  questionsList.innerHTML = "";
  review.sponsorQuestions.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    questionsList.appendChild(li);
  });

  sensitivityBody.innerHTML = "";
  review.scenarioRows.forEach((row) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${row.label}</td><td>${row.noi}</td><td>${row.cap}</td><td>${row.impact}</td>`;
    sensitivityBody.appendChild(tr);
  });
}

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.textContent = "";

  const dealName = document.getElementById("dealName").value.trim();
  const location = document.getElementById("location").value.trim();
  const purchasePrice = Number(document.getElementById("purchasePrice").value);
  const files = document.getElementById("files").files;

  if (!dealName || !location || !purchasePrice || files.length === 0) {
    formError.textContent = "Please complete all required fields and upload at least one file.";
    return;
  }

  analyzeButton.disabled = true;
  setVisibility({ loading: true, empty: false, error: false, showResults: false });

  try {
    await new Promise((resolve) => setTimeout(resolve, 1200));

    if (files.length > 25) {
      throw new Error("Too many files uploaded. Please limit to 25 files per review.");
    }

    const review = buildReview({ dealName, location, purchasePrice, files });
    renderResults(review);
    setVisibility({ loading: false, empty: false, error: false, showResults: true });
  } catch (err) {
    errorText.textContent = err instanceof Error ? err.message : "Unknown analysis error.";
    setVisibility({ loading: false, empty: false, error: true, showResults: false });
  } finally {
    analyzeButton.disabled = false;
  }
});
