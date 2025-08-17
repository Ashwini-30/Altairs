import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { Section } from '../ui/templates.js';

export function WearablesPage(){
  const tbl = h('table',{class:'table'},
    h('thead',{}, h('tr',{}, h('th',{},'Date'), h('th',{},'Steps'), h('th',{},'Sleep (h)'), h('th',{},'HRV'), h('th',{},'Resting HR'))),
    h('tbody',{},
      ...state.wearables.map(r => h('tr',{},
        h('td',{}, r.date),
        h('td',{}, r.steps ?? '-'),
        h('td',{}, r.sleep_hours ?? '-'),
        h('td',{}, r.hrv ?? '-'),
        h('td',{}, r.resting_hr ?? '-')
      ))
    )
  );

  const charts = h('div',{class:'grid grid--2 mt-16'},
    h('div',{class:'card chart-card'}, h('canvas',{id:'w_steps'})),
    h('div',{class:'card chart-card'}, h('canvas',{id:'w_sleep'}))
  );

  const wrap = h('div');
  wrap.appendChild(Section('Wearable Readings', tbl));
  wrap.appendChild(Section('Wearable Trends', charts));

  setTimeout(()=>{
    new Chart(document.getElementById('w_steps').getContext('2d'), {
      type:'line', data:{ labels: state.wearables.map(x=>x.date), datasets:[{label:'Steps', data: state.wearables.map(x=>x.steps)}] }
    });
    new Chart(document.getElementById('w_sleep').getContext('2d'), {
      type:'line', data:{ labels: state.wearables.map(x=>x.date), datasets:[{label:'Sleep (hours)', data: state.wearables.map(x=>x.sleep_hours)}] }
    });
  },0);

  return wrap;
}
