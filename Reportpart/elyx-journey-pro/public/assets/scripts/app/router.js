import { DashboardPage } from './pages/Dashboard.js';
import { JourneyPage } from './pages/Journey.js';
import { MemberPage } from './pages/Member.js';
import { DiagnosticsPage } from './pages/Diagnostics.js';
import { ChatPage } from './pages/Chat.js';
import { WearablesPage } from './pages/Wearables.js';
import { DietPage } from './pages/Diet.js';
import { ExercisePage } from './pages/Exercise.js';

const routes = {
  '/': DashboardPage,
  '/journey': JourneyPage,
  '/diagnostics': DiagnosticsPage,
  '/member': MemberPage,
  '/chat': ChatPage,
  '/wearables': WearablesPage,
  '/diet': DietPage,
  '/exercise': ExercisePage
};

export function initRouter(mainEl){
  function render(){
    const path = location.hash.replace('#','') || '/';
    const Page = routes[path] || routes['/'];
    mainEl.innerHTML = '';
    mainEl.appendChild(Page());
  }
  window.addEventListener('hashchange', render);
  render();
}
