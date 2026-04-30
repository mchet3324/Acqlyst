function defaultState() {
  return {
    version: 1,
    deals: [],
    currentDealId: null,
    ui: {
      activeRoute: "/dashboard",
    },
  };
}

export function createStore(seed) {
  let state = seed || defaultState();
  const listeners = new Set();

  function getState() {
    return state;
  }

  function setState(updater) {
    const next = typeof updater === "function" ? updater(state) : updater;
    state = next;
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { getState, setState, subscribe };
}

export const actions = {
  createDeal(prev, deal) {
    return {
      ...prev,
      deals: [deal, ...prev.deals],
      currentDealId: deal.id,
    };
  },
  updateDeal(prev, dealId, patch) {
    return {
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId
          ? { ...deal, ...patch, updatedAt: new Date().toISOString() }
          : deal
      ),
    };
  },
};
