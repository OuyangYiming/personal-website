(() => {
  const nav = document.querySelector('.nav');
  const menu = document.querySelector('.hamburger');
  function toggle(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.hidden = false;
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  document.documentElement.classList.add('enhanced');

  if (document.body.classList.contains('home')) {
    const links = Array.from(nav.querySelectorAll('a'));
    const sections = links.map(a => document.querySelector(a.hash));
    let current = -1;
    function highlight() {
      const cutoff = Math.min(230, innerHeight * 0.3);
      let index = 0;
      sections.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= cutoff) index = i;
      });
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) index = links.length - 1;
      if (current === index) return;
      current = index;
      links.forEach((a, i) => {
        if (i === index) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', highlight, {passive:true});
    window.addEventListener('resize', highlight);
    highlight();

    const copy = document.querySelector('.copy');
    const label = document.querySelector('.address-row a span');
    const status = document.querySelector('.feedback');
    let timer;
    if (navigator.clipboard?.writeText) {
      copy.hidden = false;
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(label.textContent);
          status.textContent = '邮箱已复制';
        } catch {
          const range = document.createRange();
          range.selectNodeContents(label);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          status.textContent = '已选中邮箱，请手动复制';
        }
        clearTimeout(timer);
        timer = setTimeout(() => { status.textContent = ''; }, 2600);
      });
    }
  }

  const group = document.querySelector('.switcher [role=group]');
  if (group) {
    const controls = group.querySelectorAll('button');
    controls.forEach(button => {
      button.addEventListener('click', () => {
        controls.forEach(b => {
          b.setAttribute('aria-pressed', String(b === button));
          document.getElementById(b.getAttribute('aria-controls')).hidden = b !== button;
        });
      });
    });
    group.hidden = false;
    document.querySelector('.static-rate').hidden = true;
  }
})();

;(() => {
  function initChart(plot) {
    const rows = JSON.parse(plot.dataset.rows);
    const min = Number(plot.dataset.min), max = Number(plot.dataset.max);
    const last = rows.length - 1;
    const probe = plot.querySelector('.nc-probe');
    const tip = probe.querySelector('.nc-tip');
    const time = tip.querySelector('time');
    const qVal = tip.querySelector('.nc-q'), bVal = tip.querySelector('.nc-b');
    const qPos = probe.querySelector('.nc-dot.nc-q'), bPos = probe.querySelector('.nc-dot.nc-b');
    const top = v => (max - v) / (max - min) * 100 + '%';
    let index = last, keyboard = false;

    function select(i) {
      index = Math.max(0, Math.min(last, i));
      const [date, q, b] = rows[index];
      time.dateTime = time.textContent = date;
      qVal.textContent = q.toFixed(5);
      bVal.textContent = b.toFixed(5);
      probe.style.left = index / last * 100 + '%';
      qPos.style.top = top(q);
      bPos.style.top = top(b);
      tip.classList.toggle('nc-left', index > last / 2);
      tip.classList.toggle('nc-bottom', q + b > min + max);
      plot.setAttribute('aria-valuenow', String(index));
      plot.setAttribute('aria-valuetext', date + '，高分组 Q5 ' + q.toFixed(5) + '，等权基准 ' + b.toFixed(5));
      probe.hidden = false;
    }
    function point(event) {
      const box = plot.getBoundingClientRect();
      keyboard = false;
      select(Math.round((event.clientX - box.left) / box.width * last));
    }
    function hide() { probe.hidden = true; keyboard = false; }

    plot.setAttribute('role', 'slider');
    plot.setAttribute('aria-label', '月末净值，按左右方向键逐月查看');
    plot.setAttribute('aria-valuemin', '0');
    plot.setAttribute('aria-valuemax', String(last));
    plot.tabIndex = 0;
    select(last);
    hide();
    plot.addEventListener('focus', () => {
      keyboard = true;
      select(index);
    });
    plot.addEventListener('blur', hide);
    plot.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      plot.focus({preventScroll: true});
      point(event);
    });
    plot.addEventListener('pointermove', event => {
      if (event.isPrimary) point(event);
    });
    plot.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && !keyboard) hide();
    });
    plot.addEventListener('pointercancel', hide);
    plot.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') { hide(); return; }
      const position = {
        Home: 0, End: last, ArrowLeft: index - 1, ArrowRight: index + 1,
        ArrowDown: index - 1, ArrowUp: index + 1, PageDown: index - 12, PageUp: index + 12
      }[event.key];
      if (typeof position !== 'number') return;
      event.preventDefault();
      keyboard = true;
      select(position);
    });
  }
  function init() {
    document.querySelectorAll('.navchart .nc-plot[data-rows]').forEach(initChart);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
