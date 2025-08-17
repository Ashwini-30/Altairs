import { h } from '../ui/dom.js';
const links = [
  { href:'#/', label:'Dashboard' },
  { href:'#/journey', label:'Timeline' },
  { href:'#/diagnostics', label:'Biomarkers' },
  { href:'#/wearables', label:'Wearables' },
  { href:'#/diet', label:'Diet Plans' },
  { href:'#/exercise', label:'Exercise Plans' },
  { href:'#/chat', label:'Chat Log' },
  { href:'#/member', label:'Member' }
];
export function mountSidebar(root){
  const nav = h('nav',{class:'nav'});
  links.forEach(l=>{
    const a = h('a',{href:l.href}, l.label);
    if(location.hash === l.href) a.classList.add('active');
    nav.appendChild(a);
  });
  root.appendChild(nav);
}
