export function renderDashboardView({ root, getState }) {
  const { deals } = getState();

  const averageConfidence =
    deals.length === 0
      ? "--"
      : Math.round(
          deals.reduce(
            (acc, deal) => acc + (deal.analysis?.confidence?.overallScore ?? 0),
            0
          ) / deals.length
        );

  root.innerHTML = `
    <div class="app-layout">
      <aside class="sidebar">
        <h2>Acqlyst</h2>
        <a data-link href="/dashboard" class="nav-link nav-link-active">Dashboard</a>
        <a data-link href="/deals/new" class="nav-link">New deal</a>
        <a data-link href="/settings" class="nav-link">Settings</a>
      </aside>
      <section class="content">
        <header class="topbar">
          <h1>Dashboard</h1>
          <a data-link href="/deals/new" class="btn">Upload new deal</a>
        </header>

        <div class="kpi-grid">
          <article class="card"><h3>${deals.length}</h3><p>Total deals</p></article>
          <article class="card"><h3>${deals.filter((d) => d.status === "ready").length}</h3><p>Ready reviews</p></article>
          <article class="card"><h3>${deals.filter((d) => (d.analysis?.confidence?.overallScore ?? 100) < 60).length}</h3><p>At risk</p></article>
          <article class="card"><h3>${averageConfidence}</h3><p>Avg confidence</p></article>
        </div>

        <article class="card">
          <h2>Recent deals</h2>
          ${
            deals.length === 0
              ? `<p class="muted">No deals yet. Start by uploading your first package.</p>`
              : `<table>
                  <thead><tr><th>Deal</th><th>Status</th><th>Confidence</th></tr></thead>
                  <tbody>
                    ${deals
                      .map(
                        (deal) =>
                          `<tr>
                            <td><a data-link href="/deals/${deal.id}/overview">${deal.name}</a></td>
                            <td>${deal.status}</td>
                            <td>${deal.analysis?.confidence?.overallScore ?? "--"}</td>
                          </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>`
          }
        </article>
      </section>
    </div>
  `;
}
