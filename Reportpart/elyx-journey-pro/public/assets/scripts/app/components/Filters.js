import { h } from '../ui/dom.js';
import { state } from '../state.js';

export function Filters(onChange){
  const q = h('input',{type:'text', placeholder:'Search text...', value: state.filters.q});
  const sender = h('select',{}, ...['all','Ruby','Member','Team','Rohan'].map(s => {
    const opt = h('option',{value:s}, s); if(state.filters.sender===s) opt.selected = true; return opt;
  }));
  const df = h('input',{type:'date', value: state.filters.dateFrom});
  const dt = h('input',{type:'date', value: state.filters.dateTo});
  const tags = ['sleep','hydration','training','travel','nutrition','diagnostics'];
  const tagWrap = h('div', {class:'flex gap-8'});
  tags.forEach(t => {
    const chip = h('button', {class:`tag ${state.filters.tags.has(t)?'active':''}`, onClick:()=>{
      if(state.filters.tags.has(t)) state.filters.tags.delete(t); else state.filters.tags.add(t);
      onChange();
    }}, t);
    tagWrap.appendChild(chip);
  });
  const root = h('div',{class:'filters'},
    q, sender, df, dt, tagWrap,
    h('button',{class:'badge', onClick:()=>{
      state.filters.q = q.value.trim();
      state.filters.sender = sender.value;
      state.filters.dateFrom = df.value;
      state.filters.dateTo = dt.value;
      onChange();
    }}, 'Apply'),
    h('button',{class:'badge', onClick:()=>{
      state.filters.q=''; q.value='';
      state.filters.sender='all'; sender.value='all';
      state.filters.dateFrom=''; df.value='';
      state.filters.dateTo=''; dt.value='';
      state.filters.tags.clear();
      onChange();
    }}, 'Reset')
  );
  return root;
}

export function applyMessageFilters(list){
  const { q, sender, dateFrom, dateTo, tags } = state.filters;
  return list.filter(m => {
    // Sender filter
    if(sender!=='all'){
      const lowerSender = (m.sender||'').toLowerCase();
      const isRohan = lowerSender.includes('rohan');
      const isRuby = lowerSender.includes('ruby');
      const isTeam = !isRohan;
      if(sender==='Rohan' && !isRohan) return false;
      if(sender==='Ruby' && !isRuby) return false;
      if(sender==='Team' && !isTeam) return false;
      if(sender==='Member' && isTeam && !isRohan) return false;
    }
    // Text query
    if(q && !(`${m.sender} ${m.message}`.toLowerCase().includes(q.toLowerCase()))) return false;
    // Date range
    const t = new Date(m.timestamp);
    if(dateFrom && t < new Date(dateFrom)) return false;
    if(dateTo && t > new Date(dateTo + 'T23:59:59')) return false;
    // Tags (all selected must be present)
    if(tags.size){
      const mt = new Set(m.tags||[]);
      for(const t of tags){ if(!mt.has(t)) return false; }
    }
    return true;
  });
}
