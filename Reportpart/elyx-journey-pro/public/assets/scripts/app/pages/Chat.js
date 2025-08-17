import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { Section } from '../ui/templates.js';
import { ThreadView } from '../components/ThreadView.js';
import { Filters, applyMessageFilters } from '../components/Filters.js';

function getRefFromHash(){
  try{
    const hash = location.hash || '';
    const q = new URLSearchParams(hash.split('?')[1]);
    return q.get('ref');
  }catch(e){ return null; }
}

export function ChatPage() {
  const ref = getRefFromHash();
  let list = state.messages.slice().sort((a,b)=> new Date(a.timestamp) - new Date(b.timestamp));

  const root = h('div');
  const rerender = ()=>{
    let filtered = applyMessageFilters(list);
    root.innerHTML = '';
    root.appendChild(Section('Filters', Filters(rerender)));
    root.appendChild(Section('Conversation Log', ThreadView(filtered)));
  };
  rerender();
  return root;
}
