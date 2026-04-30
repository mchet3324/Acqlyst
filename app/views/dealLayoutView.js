function renderTabContent(deal, tab) {
  const analysis = deal.analysis;
  if (!analysis) return "<p class='muted'>Analysis is still processing.</p>";

  const evidence = analysis.detectionEvidence || { om: [], t12: [], rentRoll: [] };
  const parsingStats = analysis.parsingStats || {
    parsedFiles: 0,
    totalFiles: 0,
    excelSheetsScanned: 0,
    errors: [],
  };

  if (tab === "overview") {
    return `
      <article class="card">
        <h2>Investment summary</h2>
        <p>${analysis.investmentSummary}</p>
      </article>
      <article class="card">
        <h2>Deal confidence</h2>
        <h3>${analysis.confidence.overallScore}/100</h3>
        <p>${analysis.confidence.rationale}</p>
        <div class="confidence-grid">
          ${analysis.confidence.components
            .map(
              (component) => `
                <div class="confidence-row">
                  <span>${component.label}</span>
                  <strong>${component.score}</strong>
                </div>
              `
            )
            .join("")}
        </div>
      </article>
      <article class="card">
        <h2>Document coverage</h2>
        ${
          analysis.missingDocuments.length === 0
            ? "<p>All core docs detected from parsed content.</p>"
            : `<ul>${analysis.missingDocuments
                .map((doc) => `<li>${doc}</li>`)
                .join("")}</ul>`
        }
        <p class="muted">Files parsed: ${parsingStats.parsedFiles}/${parsingStats.totalFiles} | Excel sheets scanned: ${parsingStats.excelSheetsScanned}</p>
        ${
          parsingStats.errors.length > 0
            ? `<p class="error">Some files could not be fully parsed.</p><ul>${parsingStats.errors
                .map((err) => `<li>${err}</li>`)
                .join("")}</ul>`
            : ""
        }
      </article>
      <article class="card">
        <h2>Detection evidence</h2>
        <div class="evidence-grid">
          <div>
            <h3>OM</h3>
            ${evidence.om.length ? `<ul>${evidence.om.map((x) => `<li>${x}</li>`).join("")}</ul>` : "<p class='muted'>No OM evidence</p>"}
          </div>
          <div>
            <h3>T12</h3>
            ${evidence.t12.length ? `<ul>${evidence.t12.map((x) => `<li>${x}</li>`).join("")}</ul>` : "<p class='muted'>No T12 evidence</p>"}
          </div>
          <div>
            <h3>Rent Roll</h3>
            ${evidence.rentRoll.length ? `<ul>${evidence.rentRoll.map((x) => `<li>${x}</li>`).join("")}</ul>` : "<p class='muted'>No rent roll evidence</p>"}
          </div>
        </div>
      </article>
    `;
  }

  if (tab === "risks") {
    return `<article class="card"><h2>Risk review</h2><ul>${analysis.riskItems
      .map((risk) => `<li>${risk}</li>`)
      .join("")}</ul></article>`;
  }

  if (tab === "sponsor") {
    return `<article class="card"><h2>Sponsor diligence questions</h2><ul>${analysis.sponsorQuestions
      .map((q) => `<li>${q}</li>`)
      .join("")}</ul></article>`;
  }

  if (tab === "scenarios") {
    return `
      <article class="card">
        <h2>Sensitivity scenarios</h2>
        <table>
          <thead><tr><th>Scenario</th><th>NOI</th><th>Exit Cap</th><th>Implied Value Impact</th></tr></thead>
          <tbody>
            ${analysis.sensitivityScenarios
              .map(
                (row) =>
                  `<tr><td>${row.scenario}</td><td>${row.noi}</td><td>${row.cap}</td><td>${row.impact}</td></tr>`
              )
              .join("")}
          </tbody>
        </table>
      </article>
    `;
  }

  if (tab === "financials") {
    return `<article class="card"><h2>Financials</h2><p class="muted">Structured extraction panel goes here in next iteration.</p></article>`;
  }

  if (tab === "questions") {
    return `<article class="card"><h2>Questions tracker</h2><p class="muted">Owner, status, and follow-up workflow goes here in next iteration.</p></article>`;
  }

  return "<p class='muted'>Tab not found.</p>";
}

export function renderDealLayoutView({ root, route, getState }) {
  const { dealId, tab } = route.params;
  const state = getState();
  const deal = state.deals.find((item) => item.id === dealId);

  if (!deal) {
    root.innerHTML = `
      <div class="app-layout">
        <aside class="sidebar">
          <h2>Acqlyst</h2>
          <a data-link href="/dashboard" class="nav-link nav-link-active">Dashboard</a>
        </aside>
        <section class="content">
          <article class="card">
            <h1>Deal not found</h1>
            <a data-link href="/dashboard" class="btn">Back to dashboard</a>
          </article>
        </section>
      </div>
    `;
    return;
  }

  const tabs = ["overview", "financials", "risks", "sponsor", "scenarios", "questions"];
  const tabLinks = tabs
    .map(
      (name) =>
        `<a data-link href="/deals/${deal.id}/${name}" class="tab-link ${
          tab === name ? "tab-link-active" : ""
        }">${name}</a>`
    )
    .join("");

  root.innerHTML = `
    <div class="app-layout">
      <aside class="sidebar">
        <h2>Acqlyst</h2>
        <a data-link href="/dashboard" class="nav-link">Dashboard</a>
        <a data-link href="/deals/new" class="nav-link">New deal</a>
        <a data-link href="/settings" class="nav-link">Settings</a>
      </aside>
      <section class="content">
        <header class="topbar">
          <div>
            <h1>${deal.name}</h1>
            <p class="muted">${deal.location} | ${deal.status}</p>
          </div>
          <a data-link href="/dashboard" class="btn btn-secondary">Back</a>
        </header>
        <article class="notice">
          Acqlyst is first-pass underwriting support and does not provide financial, legal, or tax advice.
        </article>
        <nav class="tab-row">${tabLinks}</nav>
        <section class="stack">${renderTabContent(deal, tab)}</section>
      </section>
    </div>
  `;
}
