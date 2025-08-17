export function Section(title, content){
  const wrapper = document.createElement('section');
  wrapper.className = 'card mb-16';
  const header = document.createElement('div');
  header.className = 'flex items-center justify-between mb-12';
  header.innerHTML = `<h2>${title}</h2>`;
  wrapper.appendChild(header);
  wrapper.appendChild(content);
  return wrapper;
}
