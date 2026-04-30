const routes = [
  { name: "dashboard", pattern: /^\/dashboard$/ },
  { name: "newDeal", pattern: /^\/deals\/new$/ },
  {
    name: "dealLayout",
    pattern:
      /^\/deals\/([^/]+)\/(overview|financials|risks|sponsor|scenarios|questions)$/,
  },
  { name: "settings", pattern: /^\/settings$/ },
];

let onRouteChange = null;

function matchRoute(path) {
  for (const route of routes) {
    const matched = path.match(route.pattern);
    if (!matched) continue;

    if (route.name === "dealLayout") {
      return {
        name: route.name,
        path,
        params: {
          dealId: matched[1],
          tab: matched[2],
        },
      };
    }

    return { name: route.name, path, params: {} };
  }
  return { name: "notFound", path, params: {} };
}

export function navigate(path) {
  if (window.location.pathname !== path) {
    window.history.pushState({}, "", path);
  }
  if (onRouteChange) onRouteChange(matchRoute(path));
}

export function initRouter(handler) {
  onRouteChange = handler;

  window.addEventListener("popstate", () => {
    onRouteChange(matchRoute(window.location.pathname));
  });

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-link]");
    if (!target) return;
    event.preventDefault();
    navigate(target.getAttribute("href"));
  });
}
