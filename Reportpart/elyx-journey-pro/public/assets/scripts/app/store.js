import { state } from './state.js';
import { loadJSON } from './api.js';

export async function initStore(){
  const [member, messages, episodes, diagnostics, metrics, wearables, diet, exercise] = await Promise.all([
    loadJSON('data/member-profile.json'),
    loadJSON('data/messages.json'),
    loadJSON('data/episodes.json'),
    loadJSON('data/diagnostics.json'),
    loadJSON('data/metrics.json'),
    loadJSON('data/wearables.json'),
    loadJSON('data/diet.json'),
    loadJSON('data/exercise.json'),
  ]);
  state.member = member;
  state.messages = messages;
  state.episodes = episodes;
  state.diagnostics = diagnostics;
  state.metrics = metrics;
  state.wearables = wearables;
  state.diet = diet;
  state.exercise = exercise;
}
