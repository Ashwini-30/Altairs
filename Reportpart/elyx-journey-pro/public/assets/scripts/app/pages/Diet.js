import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { Section } from '../ui/templates.js';

export function DietPage(){
  const tbl = h('table',{class:'table'},
    h('thead',{}, h('tr',{}, h('th',{},'Date'), h('th',{},'Meal/Plan'), h('th',{},'Calories'), h('th',{},'Protein (g)'), h('th',{},'Carbs (g)'), h('th',{},'Fat (g)'))),
    h('tbody',{},
      ...state.diet.map(r => h('tr',{},
        h('td',{}, r.date),
        h('td',{}, r.meal || '-'),
        h('td',{}, String(r.calories ?? '-')),
        h('td',{}, String(r.protein_g ?? '-')),
        h('td',{}, String(r.carbs_g ?? '-')),
        h('td',{}, String(r.fat_g ?? '-'))
      ))
    )
  );
  const wrap = h('div');
  wrap.appendChild(Section('Diet Plans', tbl));
  return wrap;
}
