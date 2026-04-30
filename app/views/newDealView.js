import { MAX_FILE_COUNT, DEAL_STATUS } from "../constants.js";
import { buildAnalysis } from "../services/analysisService.js";

function buildDocSignals(files) {
  const names = Array.from(files, (file) => file.name.toLowerCase());
  const hasOm = names.some((name) => name.includes("om"));
  const hasT12 = names.some((name) => name.includes("t12"));
  const hasRentRoll = names.some((name) => name.includes("rent"));

  const missingDocuments = [];
  if (!hasOm) missingDocuments.push("OM");
  if (!hasT12) missingDocuments.push("T12");
  if (!hasRentRoll) missingDocuments.push("Rent Roll");

  const documentCompleteness = Math.round(((3 - missingDocuments.length) / 3) * 100);

  return {
    documentCompleteness,
    financialConsistency: 58,
    debtResilience: 56,
    marketSensitivity: 54,
    sponsorConfidence: 55,
    missingDocuments,
  };
}

export function renderNewDealView({ root, setState, actions, navigate }) {
  root.innerHTML = `
    <div class="app-layout">
      <aside class="sidebar">
        <h2>Acqlyst</h2>
        <a data-link href="/dashboard" class="nav-link">Dashboard</a>
        <a data-link href="/deals/new" class="nav-link nav-link-active">New deal</a>
        <a data-link href="/settings" class="nav-link">Settings</a>
      </aside>
      <section class="content">
        <header class="topbar">
          <h1>New deal intake</h1>
        </header>
        <article class="card">
          <h2>Step 1 of 3: Basic package upload</h2>
          <p class="muted">Acqlyst provides first-pass underwriting support only, not investment advice.</p>
          <form id="newDealForm" class="form-grid">
            <label>Deal name<input id="dealName" required placeholder="Sunset Ridge Apartments"/></label>
            <label>Location<input id="location" required placeholder="Tampa, FL"/></label>
            <label>Purchase price (USD)<input id="purchasePrice" type="number" min="1" required /></label>
            <label>Upload documents<input id="files" type="file" multiple required /></label>
            <p class="muted">Recommended docs: OM, T12, rent roll, debt terms, sponsor memo.</p>
            <p id="formError" class="error"></p>
            <button class="btn" type="submit">Run first-pass review</button>
          </form>
        </article>
      </section>
    </div>
  `;

  const form = document.getElementById("newDealForm");
  const formError = document.getElementById("formError");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formError.textContent = "";

    const dealName = document.getElementById("dealName").value.trim();
    const location = document.getElementById("location").value.trim();
    const purchasePrice = Number(document.getElementById("purchasePrice").value);
    const files = document.getElementById("files").files;

    if (!dealName || !location || !purchasePrice || files.length === 0) {
      formError.textContent = "Complete all fields and upload at least one file.";
      return;
    }
    if (files.length > MAX_FILE_COUNT) {
      formError.textContent = `Please upload no more than ${MAX_FILE_COUNT} files.`;
      return;
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const docSignals = buildDocSignals(files);

    const deal = {
      id,
      name: dealName,
      location,
      purchasePrice,
      status: DEAL_STATUS.PROCESSING,
      files: Array.from(files).map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
      })),
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => actions.createDeal(prev, deal));

    const analysis = buildAnalysis({ deal, docSignals });

    setState((prev) =>
      actions.updateDeal(prev, id, { status: DEAL_STATUS.READY, analysis })
    );

    navigate(`/deals/${id}/overview`);
  });
}
