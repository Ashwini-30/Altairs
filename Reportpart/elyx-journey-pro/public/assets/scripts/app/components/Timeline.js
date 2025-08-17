import { h } from '../ui/dom.js';
export function Timeline(episodes){
  const bar = h('div',{class:'timeline'});
  episodes.forEach(ep=>{
    const item = h('div',{class:'timeline__item card'},
      h('div',{}, ep.title),
      h('div',{class:'badge mt-8'}, new Date(ep.start).toLocaleDateString()),
      h('div',{class:'mt-8'}, ep.summary)
    );
    bar.appendChild(item);
  });
  return bar;
}
