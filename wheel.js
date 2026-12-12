// Scroll wheel over a <select> (a side-by-side switch when there are only two choices). The select stays the source of truth: scrolling sets it and fires "change".
const WHEEL_ROW = 40;

function wheel(select) {
  let box = select.wheel;
  if (!box) {
    box = select.wheel = document.createElement('div');
    box.className = 'wheel';
    box.setAttribute('role', 'listbox');
    select.hidden = true;
    select.after(box);
    box.onscroll = () => {
      if (!box.clientHeight || box.classList.contains('two')) return; // hidden: scroll position means nothing
      const i = Math.min(select.options.length - 1, Math.max(0, Math.round(box.scrollTop / WHEEL_ROW)));
      pickOption(select, i);
    };
    // a wheel inside a closed dialog or another tab can only be positioned once it shows
    new ResizeObserver(() => place(select)).observe(box);
  }
  box.setAttribute('aria-label', select.getAttribute('aria-label') || select.closest('label')?.querySelector('span')?.textContent || '');
  box.classList.toggle('two', select.options.length === 2);
  box.replaceChildren(...[...select.options].map((option, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'option');
    b.textContent = option.textContent;
    b.onclick = () => box.classList.contains('two') ? pickOption(select, i) : box.scrollTo({ top: i * WHEEL_ROW, behavior: 'smooth' });
    return b;
  }));
  mark(select);
  place(select);
}

function pickOption(select, i) {
  if (i === select.selectedIndex) return;
  select.selectedIndex = i;
  mark(select);
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

function mark(select) {
  [...select.wheel.children].forEach((b, i) => b.setAttribute('aria-selected', i === select.selectedIndex));
}

function place(select) {
  select.wheel.scrollTop = select.selectedIndex * WHEEL_ROW;
  mark(select);
}
