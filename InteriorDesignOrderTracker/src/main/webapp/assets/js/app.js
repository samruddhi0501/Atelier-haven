function confirmAction(message) {
  return window.confirm(message || 'Are you sure you want to proceed?');
}

function toggleSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}
