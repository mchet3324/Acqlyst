export function renderSettingsView({ root }) {
  root.innerHTML = `
    <div class="app-layout">
      <aside class="sidebar">
        <h2>Acqlyst</h2>
        <a data-link href="/dashboard" class="nav-link">Dashboard</a>
        <a data-link href="/deals/new" class="nav-link">New deal</a>
        <a data-link href="/settings" class="nav-link nav-link-active">Settings</a>
      </aside>
      <section class="content">
        <header class="topbar">
          <h1>Settings</h1>
        </header>
        <article class="card">
          <h2>Underwriting defaults</h2>
          <p class="muted">Default assumptions and confidence weights can be configured in the next iteration.</p>
        </article>
      </section>
    </div>
  `;
}
