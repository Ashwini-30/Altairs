import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { Section } from '../ui/templates.js';

export function DiagnosticsPage(){
  const tbl = h('table',{class:'table'},
    h('thead',{}, h('tr',{},
      h('th',{},'Date'), h('th',{},'Panel'), h('th',{},'Chol'), h('th',{},'LDL'), h('th',{},'HDL'), h('th',{},'BP')
    )),
    h('tbody',{},
      ...(state.diagnostics||[]).map(d => h('tr',{},
        h('td',{}, new Date(d.date).toLocaleDateString()),
        h('td',{}, d.panel || '-'),
        h('td',{}, d.lipids?.chol ?? '-'),
        h('td',{}, d.lipids?.ldl ?? '-'),
        h('td',{}, d.lipids?.hdl ?? '-'),
        h('td',{}, d.bp ?? '-')
      ))
    )
  );

  const charts = h('div',{class:'grid grid--2 mt-16'},
    h('div',{class:'card chart-card'}, h('canvas',{id:'diag_bp'})),
    h('div',{class:'card chart-card'}, h('canvas',{id:'diag_lip'}))
  );

  const wrap = h('div');
  wrap.appendChild(Section('Diagnostics Panels', tbl));
  wrap.appendChild(Section('Biomarker Trends', charts));

  setTimeout(()=>{
    const ctx1 = document.getElementById('diag_bp').getContext('2d');
    new Chart(ctx1, {type:'line', data:{
      labels: state.metrics.bpTrend.map(x=>x.date),
      datasets:[
        {label:'Systolic', data: state.metrics.bpTrend.map(x=>x.systolic)},
        {label:'Diastolic', data: state.metrics.bpTrend.map(x=>x.diastolic)}
      ]
    }});

    const ctx2 = document.getElementById('diag_lip').getContext('2d');
    new Chart(ctx2, {type:'line', data:{
      labels: state.metrics.lipidsTrend.map(x=>x.date),
      datasets:[
        {label:'LDL', data: state.metrics.lipidsTrend.map(x=>x.ldl)},
        {label:'HDL', data: state.metrics.lipidsTrend.map(x=>x.hdl)},
        {label:'Chol', data: state.metrics.lipidsTrend.map(x=>x.chol)}
      ]
    }});
  },0);

  return wrap;
}
