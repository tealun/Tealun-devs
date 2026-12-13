(() => {
  const trigger = document.getElementById('carrot-experience');
  const dialog = document.getElementById('carrot-dialog');
  if (!trigger || !dialog || typeof dialog.showModal !== 'function') return;
  const close = dialog.querySelector('.qr-close');
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) return;
    event.preventDefault();
    dialog.showModal();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => trigger.focus({preventScroll:true}));
})();
