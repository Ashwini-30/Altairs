import { h } from '../ui/dom.js';
export function mountHeader(root){
  const left = h('div', {class:'header__brand'}, h('strong',{},'Elyx Journey'));
  const right = h('div',{class:'header__actions'}, h('button',{class:'badge', onClick:()=>toggleTheme()},'Toggle Theme'));
  root.appendChild(h('div',{class:'flex items-center justify-between w-full'}, left, right));
}
function toggleTheme(){ document.body.classList.toggle('theme-light'); }
