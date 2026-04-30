import { createStore, actions } from "./store.js";
import { initRouter, navigate } from "./router.js";
import { loadState, saveState } from "./storage.js";
import { renderDashboardView } from "./views/dashboardView.js";
import { renderNewDealView } from "./views/newDealView.js";
import { renderDealLayoutView } from "./views/dealLayoutView.js";
import { renderSettingsView } from "./views/settingsView.js";

const root = document.getElementById("app");
const store = createStore(loadState());

function renderRoute(route) {
  if (route.name === "dashboard") {
    renderDashboardView({ root, getState: store.getState });
    return;
  }
  if (route.name === "newDeal") {
    renderNewDealView({
      root,
      setState: store.setState,
      actions,
      navigate,
    });
    return;
  }
  if (route.name === "dealLayout") {
    renderDealLayoutView({ root, route, getState: store.getState });
    return;
  }
  if (route.name === "settings") {
    renderSettingsView({ root });
    return;
  }

  root.innerHTML = `<section class="stack"><article class="card"><h1>Page not found</h1><a data-link href="/dashboard" class="btn">Go to dashboard</a></article></section>`;
}

initRouter((route) => {
  store.setState((prev) => ({
    ...prev,
    ui: { ...prev.ui, activeRoute: route.path },
  }));
  renderRoute(route);
});

store.subscribe((state) => saveState(state));
navigate(window.location.pathname === "/" ? "/dashboard" : window.location.pathname);
