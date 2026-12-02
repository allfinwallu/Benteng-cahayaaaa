const key = 'benteng-orientasi';
const options = {auto:'Otomatis', landscape:'Lanskap', portrait:'Potret'};
let preference = 'auto';
try {
  const stored = localStorage.getItem(key);
  if (Object.hasOwn(options, stored)) preference = stored;
} catch {}

export function orientationPicker() {
  const label = document.createElement('label');
  label.className = 'orientationPicker';
  label.append('Orientasi layar ');
  const select = document.createElement('select');
  for (const [value, name] of Object.entries(options)) select.add(new Option(name, value));
  select.value = preference;
  select.onchange = () => {
    preference = select.value;
    try { localStorage.setItem(key, preference); } catch {}
    applyOrientation();
  };
  label.append(select);
  return label;
}

function applyOrientation() {
  const physical = innerHeight >= innerWidth ? 'portrait' : 'landscape';
  const layout = preference === 'auto' ? physical : preference;
  const rotated = layout !== physical;
  const root = document.documentElement;
  root.dataset.layout = layout;
  root.dataset.turn = rotated ? layout : '';
  root.style.setProperty('--screen-w', (rotated ? innerHeight : innerWidth) + 'px');
  root.style.setProperty('--screen-h', (rotated ? innerWidth : innerHeight) + 'px');
  for (const select of document.querySelectorAll('.orientationPicker select')) select.value = preference;
}
applyOrientation();
window.addEventListener('resize', applyOrientation);
