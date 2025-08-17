import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { Section } from '../ui/templates.js';

export function ExercisePage(){
  const tbl = h('table',{class:'table'},
    h('thead',{}, h('tr',{}, h('th',{},'Date'), h('th',{},'Session'), h('th',{},'Cardio (min)'), h('th',{},'Distance (km)'), h('th',{},'Sets'), h('th',{},'Reps'))),
    h('tbody',{},
      ...state.exercise.map(r => h('tr',{},
        h('td',{}, r.date),
        h('td',{}, r.name || '-'),
        h('td',{}, String(r.cardio_min ?? '-')),
        h('td',{}, String(r.distance_km ?? '-')),
        h('td',{}, String(r.sets ?? '-')),
        h('td',{}, String(r.reps ?? '-'))
      ))
    )
  );
  const wrap = h('div');
  wrap.appendChild(Section('Exercise Plans', tbl));
  return wrap;
}
