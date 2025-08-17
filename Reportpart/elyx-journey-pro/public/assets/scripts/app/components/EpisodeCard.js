import { h } from '../ui/dom.js';
export function EpisodeCard(ep){
  return h('div',{class:'card'},
    h('div',{class:'flex items-center justify-between'}, h('h3',{}, ep.title), h('div',{}, (ep.tags||[]).map(t=>`#${t}`).join(' '))),
    h('p',{class:'mt-8'}, ep.summary),
    h('div',{class:'mt-8'}, `From ${new Date(ep.start).toLocaleDateString()} to ${new Date(ep.end).toLocaleDateString()}`),
    ep.rationaleLinks ? h('div',{class:'mt-8'}, ...ep.rationaleLinks.map(r=> h('a',{href:`#/chat?ref=${encodeURIComponent(r.ref)}`, class:'badge'},`See ${r.type}`))) : null
  );
}
