(() => {
  const copyText = async (button) => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.dataset.state = 'done';
      button.textContent = 'Copied';
    } catch {
      const code = button.previousElementSibling;
      getSelection().selectAllChildren(code);
      button.dataset.state = 'fail';
      button.textContent = 'Press Ctrl+C';
    }
    setTimeout(() => { delete button.dataset.state; button.textContent = 'Copy'; }, 1800);
  };
  document.addEventListener('click', (e) => {
    const button = e.target.closest('.copy');
    if (button) copyText(button);
  });

  for (const box of document.querySelectorAll('[data-tabs]')) {
    const tabs = [...box.querySelectorAll('[role=tab]')];
    const select = (tab) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      }
    };
    box.addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) select(t); });
    box.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  }

  const review = document.querySelector('[data-review]');
  if (!review) return;
  review.classList.add('js');
  const list = review.querySelector('.movelist');
  const buttons = [...list.querySelectorAll('[data-step]')];
  const hl = document.createElement('span');
  hl.className = 'hl';
  hl.setAttribute('aria-hidden', 'true');
  list.prepend(hl);
  const status = review.querySelector('[data-status]');
  const prev = review.querySelector('[data-prev]');
  const next = review.querySelector('[data-next]');
  const last = buttons.length;
  let step = 0;

  const show = (n, animate) => {
    review.classList.toggle('instant', !animate);
    step = Math.max(1, Math.min(last, n));
    buttons.forEach((b, i) => (i + 1 === step ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    const row = buttons[step - 1].parentElement;
    hl.style.transform = 'translateY(' + row.offsetTop + 'px)';
    hl.style.height = row.offsetHeight + 'px';
    review.querySelector('[data-panel=planted]').hidden = step === last;
    review.querySelector('[data-panel=final]').hidden = step !== last;
    for (const line of review.querySelectorAll('.ln[data-fix]')) line.classList.toggle('on', Number(line.dataset.fix) === step);
    for (const note of review.querySelectorAll('[data-note]')) {
      const on = Number(note.dataset.note) === step;
      note.hidden = !on;
      note.classList.toggle('landed', on && step === last);
    }
    status.textContent = 'Move ' + step + ' of ' + last;
    prev.disabled = step === 1;
    next.disabled = step === last;
    if (animate) {
      for (const ann of buttons[step - 1].querySelectorAll('.ann')) {
        ann.classList.remove('landing');
        void ann.offsetWidth;
        ann.classList.add('landing');
      }
    }
  };

  buttons.forEach((b, i) => b.addEventListener('click', () => show(i + 1, true)));
  prev.addEventListener('click', () => show(step - 1, true));
  next.addEventListener('click', () => show(step + 1, true));
  review.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(step + 1, false); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(step - 1, false); }
  });
  addEventListener('resize', () => show(step, false));
  show(last, false);
  document.fonts.ready.then(() => show(step, false));
})();
