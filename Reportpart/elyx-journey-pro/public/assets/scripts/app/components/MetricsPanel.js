import { h } from '../ui/dom.js';
export function KPICard(label, value){
  return h('div',{class:'card kpi'}, h('div',{class:'kpi__label'},label), h('div',{class:'kpi__value'}, value));
}
