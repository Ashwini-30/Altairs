import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { Section } from '../ui/templates.js';

function block(label, value){
  const d = document.createElement('div');
  d.className='card';
  d.innerHTML = `<div class="kpi__label">${label}</div><div class="kpi__value">${value}</div>`;
  return d;
}

export function MemberPage(){
  const m = state.member || {name:'-', residence:'-', age:'-'};
  const info = h('div',{class:'grid grid--2'},
    block('Name', m.name),
    block('Residence', m.residence),
    block('Age', String(m.age || '-')),
    block('Preferences', m.preferences?.comm || '-')
  );
  const goals = h('ul',{},
    ...(m.goals||[]).map(g => h('li',{}, `${g.title} – target ${new Date(g.targetDate).toLocaleDateString()}`))
  );
  const wrap = h('div');
  wrap.appendChild(Section('Member', info));
  wrap.appendChild(Section('Goals', goals));
  return wrap;
}
