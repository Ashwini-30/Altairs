export const state = {
  member: null,
  messages: [],
  episodes: [],
  diagnostics: [],
  metrics: {},
  wearables: [],
  diet: [],
  exercise: [],
  filters: { q:'', sender:'all', dateFrom:'', dateTo:'', tags: new Set() }
};
