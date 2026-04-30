import { MAX_FILE_COUNT, DEAL_STATUS } from "../constants.js";
import { buildAnalysis } from "../services/analysisService.js";
import { parseDealFiles } from "../services/parseService.js";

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
        <section class="hero-panel">
          <h2>Upload and analyze your deal package</h2>
          <p class="muted">Acqlyst reads uploaded docs for first-pass underwriting support. It does not provide investment advice.</p>
        </section>
        <div class="split-grid">
          <article class="card">
            <h2>Step 1 of 3: Intake</h2>
            <form id="newDealForm" class="form-grid">
              <label>Deal name<input id="dealName" required placeholder="Sunset Ridge Apartments"/></label>
              <label>Location<input id="location" required placeholder="Tampa, FL"/></label>
              <label>Purchase price (USD)<input id="purchasePrice" type="number" min="1" required /></label>
              <label>Upload documents<input id="files" type="file" multiple required /></label>
              <p class="muted">Recommended docs: OM, T12, rent roll, debt terms, sponsor memo.</p>
              <div id="analysisStatus" class="status-line">Ready to run first-pass review.</div>
              <p id="formError" class="error"></p>
              <button id="analyzeBtn" class="btn" type="submit">Run first-pass review</button>
            </form>
          </article>
          <article class="card">
            <h2>What gets analyzed</h2>
            <ul class="bullet-list">
              <li>Spreadsheet tabs/sheets are scanned end-to-end.</li>
              <li>Key diligence signals are detected from document content.</li>
              <li>Coverage and missing-doc checks feed confidence scoring.</li>
              <li>Directional outputs are generated for fast triage.</li>
            </ul>
          </article>
        </div>
      </section>
    </div>
  `;

  const form = document.getElementById("newDealForm");
  const formError = document.getElementById("formError");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const analysisStatus = document.getElementById("analysisStatus");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    formError.textContent = "";
    analyzeBtn.disabled = true;

    const dealName = document.getElementById("dealName").value.trim();
    const location = document.getElementById("location").value.trim();
    const purchasePrice = Number(document.getElementById("purchasePrice").value);
    const files = document.getElementById("files").files;

    if (!dealName || !location || !purchasePrice || files.length === 0) {
      formError.textContent = "Complete all fields and upload at least one file.";
      analyzeBtn.disabled = false;
      return;
    }
    if (files.length > MAX_FILE_COUNT) {
      formError.textContent = `Please upload no more than ${MAX_FILE_COUNT} files.`;
      analyzeBtn.disabled = false;
      return;
    }

    try {
      analysisStatus.textContent = "Parsing uploaded files...";

      const id = crypto.randomUUID();
      const now = new Date().toISOString();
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

      const docSignals = await parseDealFiles(files, (progress) => {
        analysisStatus.textContent = `Parsing ${progress.fileName} (${progress.current}/${progress.total})...`;
      });

      analysisStatus.textContent = "Building underwriting analysis...";
      const analysis = buildAnalysis({ deal, docSignals });

      setState((prev) =>
        actions.updateDeal(prev, id, { status: DEAL_STATUS.READY, analysis })
      );

      navigate(`/deals/${id}/overview`);
    } catch (error) {
      formError.textContent =
        error instanceof Error
          ? error.message
          : "Unable to analyze files. Please try again.";
      analysisStatus.textContent = "Analysis failed.";
    } finally {
      analyzeBtn.disabled = false;
    }
  });
}
