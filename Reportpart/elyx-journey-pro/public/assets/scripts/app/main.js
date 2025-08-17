import { mountHeader } from './components/Header.js';
import { mountSidebar } from './components/Sidebar.js';
import { initRouter } from './router.js';
import { initStore } from './store.js';

(async function start(){
  await initStore();
  mountHeader(document.getElementById('header'));
  mountSidebar(document.getElementById('sidebar'));
  initRouter(document.getElementById('main'));
})();
