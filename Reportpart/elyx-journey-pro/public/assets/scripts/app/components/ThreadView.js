import { h } from '../ui/dom.js';
export function ThreadView(messages) {
  const box = h('div', { class: 'thread' });
  messages.forEach(m => {
    const isRohan = (m.sender||'').toLowerCase().includes('rohan');
    const klass = isRohan ? 'msg--rohan' : 'msg--team';
    const msg = h('div', { class: `msg ${klass}` },
      h('div', { class: 'msg__sender' }, m.sender || (isRohan?'Rohan':'Team')),
      h('div', { class: 'msg__text' }, m.message),
      h('div', { class: 'msg__time' }, new Date(m.timestamp).toLocaleString()),
      (m.tags && m.tags.length) ? h('div', { class: 'mt-8' }, m.tags.map(t=>`#${t}`).join(' ')) : null
    );
    box.appendChild(msg);
  });
  return box;
}
