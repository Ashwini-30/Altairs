import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { Section } from '../ui/templates.js';
import { Timeline } from '../components/Timeline.js';
import { EpisodeCard } from '../components/EpisodeCard.js';

export function JourneyPage(){
  const container = h('div');
  container.appendChild(Section('Timeline', Timeline(state.episodes)));
  const grid = h('div',{class:'grid grid--2 mt-16'});
  state.episodes.slice(0,10).forEach(ep=>grid.appendChild(EpisodeCard(ep)));
  container.appendChild(Section('Recent Episodes', grid));
  return container;
}
