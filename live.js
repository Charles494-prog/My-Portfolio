/* Interactive parts: question jumps, E-Skwela demo, RepWise clock, years, hiring filter, email drafter. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmQ = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => calmQ.matches;
  const fmt = (m) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const tween = (from, to, dur, step) => {
    if (calm() || !dur) { step(to); return; }
    const t0 = performance.now();
    const f = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); step(from + (to - from) * e); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };

  /* Greeting by the visitor's own clock */
  const h = new Date().getHours();
  const g = $('#greet'); if (g) g.textContent = h < 5 ? 'Up late? Hi' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';

  /* Range fill */
  const fill = (r) => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
  $$('input[type="range"]').forEach(r => { fill(r); r.addEventListener('input', () => fill(r)); });

  /* Question jumps: scroll there and the heading is "asked" */
  $$('[data-go]').forEach(b => b.addEventListener('click', () => {
    const sec = document.getElementById(b.dataset.go), h2 = $('h2', sec);
    sec.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
    h2.setAttribute('tabindex', '-1'); h2.focus({ preventScroll: true });
    if (calm() || h2.dataset.typing) return;
    const full = h2.textContent; h2.dataset.typing = 1; h2.classList.add('typing');
    setTimeout(() => {
      let i = 0; h2.textContent = '';
      const t = setInterval(() => { h2.textContent = full.slice(0, ++i); if (i >= full.length) { clearInterval(t); h2.classList.remove('typing'); delete h2.dataset.typing; } }, 32);
    }, 450);
  }));

  /* Tabs */
  const tabs = $$('.tabs [role="tab"]');
  const pick = (t, focus) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); p.hidden = !on; }); if (focus) t.focus(); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); } });
  });

  /* QR attendance with offline queue */
  const names = ['Ana Reyes', 'Ben Santos', 'Carla Dizon', 'Diego Ramos', 'Ella Cruz', 'Franco Lim'];
  const steps = [3, 2, 4, 3, 5, 2];
  const roll = $('#roll'), attMsg = $('#attMsg'), vf = $('#vf');
  let clock, next, online, queue;
  const mark = () => $$('li', roll).forEach((li, i) => li.classList.toggle('cur', i === next));
  const resetAtt = () => {
    clock = 7 * 60 + 26; next = 0; online = true; queue = [];
    roll.innerHTML = names.map(n => `<li><span>${n}</span><span class="st">Not yet</span></li>`).join('');
    $('#attClock').textContent = fmt(clock); $('#netState').textContent = 'Online'; $('#netState').classList.remove('off');
    $('#netBtn').textContent = 'Turn Wi-Fi off'; $('#netBtn').setAttribute('aria-pressed', 'false');
    $('#scanBtn').disabled = false; attMsg.textContent = ''; $('#vfWho').textContent = 'ready'; mark();
  };
  $('#scanBtn').addEventListener('click', () => {
    const li = $$('li', roll)[next]; if (!li) return;
    restart(vf, 'scan'); $('#vfWho').textContent = names[next].split(' ')[0];
    clock += steps[next] + (next > 2 ? 4 : 0);
    const late = clock > 7 * 60 + 40;
    li.className = (late ? 'late' : 'present') + (online ? '' : ' queued');
    restart(li, 'in');
    $('.st', li).textContent = (late ? 'Late, ' : 'Present, ') + fmt(clock);
    if (!online) queue.push(li);
    $('#attClock').textContent = fmt(clock);
    attMsg.textContent = online ? `${names[next]} marked ${late ? 'late (after the grace period)' : 'present'}.` : `No connection. Saved on this device: ${queue.length} waiting.`;
    next++; mark();
    if (next >= names.length) { $('#scanBtn').disabled = true; attMsg.textContent += ' Everyone is scanned.'; }
  });
  $('#netBtn').addEventListener('click', (e) => {
    online = !online;
    e.currentTarget.textContent = online ? 'Turn Wi-Fi off' : 'Turn Wi-Fi on';
    e.currentTarget.setAttribute('aria-pressed', String(!online));
    $('#netState').textContent = online ? 'Online' : 'Offline'; $('#netState').classList.toggle('off', !online);
    if (online && queue.length) {
      const n = queue.length;
      queue.forEach((li, i) => setTimeout(() => { li.classList.remove('queued'); restart(li, 'in'); }, calm() ? 0 : i * 140));
      queue = []; attMsg.textContent = `Back online. Sent ${n} saved scan${n > 1 ? 's' : ''}, no duplicates.`;
    } else if (!online) attMsg.textContent = 'Wi-Fi is off. Keep scanning; scans are kept on this device.';
  });
  $('#attReset').addEventListener('click', resetAtt);
  resetAtt();

  /* Gradebook: DepEd Order 8, s. 2015 transmutation */
  const transmute = (ig) => ig >= 60 ? 75 + Math.floor((ig - 60) / 1.6) : 60 + Math.floor(ig / 4);
  const desc = (x) => x >= 90 ? 'Outstanding' : x >= 85 ? 'Very satisfactory' : x >= 80 ? 'Satisfactory' : x >= 75 ? 'Fairly satisfactory' : 'Did not meet expectations';
  const dial = $('#dial'), fg = $('.fg', dial), dialT = $('#dialT');
  let shown = 60;
  const grade = (first) => {
    const v = k => +$('#r-' + k).value;
    ['ww', 'pt', 'qa'].forEach(k => $('#o-' + k).textContent = v(k));
    const ig = v('ww') * .4 + v('pt') * .4 + v('qa') * .2, t = transmute(ig);
    $('#g-init').textContent = ig.toFixed(2); $('#g-trans').textContent = t; $('#g-desc').textContent = desc(t);
    fg.style.strokeDashoffset = 314.16 * (1 - (t - 60) / 40);
    dial.classList.toggle('low', t < 75);
    const from = shown; shown = t;
    tween(from, t, first ? 900 : 450, x => dialT.textContent = Math.round(x));
  };
  $$('.sliders input').forEach(i => i.addEventListener('input', () => grade()));
  grade(true);

  /* Gate pass: one-time use */
  const qr = $('#passQr'), gateMsg = $('#gateMsg'), gateBtn = $('#gateBtn'), log = $('#gateLog'), stamp = $('#stamp'), wrap = $('#passWrap');
  let pass = null, gateClock = 9 * 60 + 2;
  const drawQr = () => {
    let r = ''; const finder = (x, y) => r += `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" style="fill:#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    finder(0, 0); finder(14, 0); finder(0, 14);
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue; if (Math.random() < .45) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
    qr.innerHTML = r;
  };
  drawQr();
  $('#issueBtn').addEventListener('click', () => {
    pass = { code: 'V-' + Math.floor(1000 + Math.random() * 9000), used: false };
    drawQr(); qr.classList.remove('used'); stamp.classList.remove('show'); gateBtn.disabled = false;
    gateMsg.textContent = `Pass ${pass.code} issued. It works once.`;
  });
  gateBtn.addEventListener('click', () => {
    gateClock += 3 + Math.floor(Math.random() * 9);
    const li = document.createElement('li');
    if (!pass.used) {
      pass.used = true; qr.classList.add('used');
      stamp.className = 'stampmark ok'; $('span', stamp).textContent = 'LET IN'; restart(stamp, 'show');
      gateMsg.textContent = `Valid. Visitor let in at ${fmt(gateClock)}. Pass ${pass.code} is now used.`; li.textContent = `${fmt(gateClock)} ${pass.code} let in`;
    } else {
      stamp.className = 'stampmark no'; $('span', stamp).textContent = 'USED'; restart(stamp, 'show'); restart(wrap, 'shake');
      gateMsg.textContent = `Refused. Pass ${pass.code} was already used. Ask the office for a new one.`; li.textContent = `${fmt(gateClock)} ${pass.code} refused, already used`;
    }
    log.prepend(li);
  });

  /* RepWise late-meal rule with a moving day-arc */
  const meal = $('#mealT');
  if (meal) {
    const dot = $('#mealDot'), arc = $('#winArc');
    const fast = () => {
      const m = meal.value * 30, hrs = (m / 60) % 24 || 24;
      $('#mealO').textContent = fmt(m);
      const late = m > 20 * 60, open = late ? (m / 60 + 16) % 24 : 12;
      $('#fastO').textContent = late
        ? `That’s after your window closed, so tomorrow’s window opens at ${fmt(m + 16 * 60)} instead of 12:00 PM.`
        : 'Your usual window, 12:00 PM to 8:00 PM, stays the same tomorrow.';
      arc.style.strokeDashoffset = -open;
      const a = Math.PI * (1 - hrs / 24); // 0h at left, 24h at right
      dot.setAttribute('cx', (100 + 80 * Math.cos(a)).toFixed(1)); dot.setAttribute('cy', (100 - 80 * Math.sin(a)).toFixed(1));
    };
    meal.addEventListener('input', fast); fast();
  }

  /* Year scrubber */
  const yr = $('#yr'), jobs = $$('.stop[data-from]');
  if (yr) {
    let last = +yr.value;
    const years = () => {
      const y = +yr.value, o = $('#yrO'); o.textContent = y; if (y !== last) { restart(o, 'bump'); last = y; }
      const on = jobs.filter(li => y >= +li.dataset.from && y <= +li.dataset.to);
      jobs.forEach(li => li.classList.toggle('off', !on.includes(li)));
      const list = on.map(li => li.dataset.doing);
      const said = list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list.at(-1) : list[0];
      $('#yrMsg').textContent = `In ${y} I was ${said}.` + (y >= 2022 ? ' All while studying for my IT degree.' : '');
    };
    yr.addEventListener('input', years); years();
  }

  /* Hiring filter with FLIP so the grid morphs instead of jumping */
  const fl = $$('.filter button'), groups = $$('.skills > [data-tags]');
  fl.forEach(b => b.addEventListener('click', () => {
    fl.forEach(x => x.setAttribute('aria-pressed', x === b));
    const first = new Map(groups.map(gr => [gr, gr.getBoundingClientRect()]));
    groups.forEach(gr => gr.classList.toggle('off', b.dataset.f !== 'all' && !gr.dataset.tags.split(' ').includes(b.dataset.f)));
    if (calm()) return;
    groups.forEach(gr => {
      if (gr.classList.contains('off')) return;
      const a = first.get(gr), z = gr.getBoundingClientRect();
      if (!a.width) { gr.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); return; }
      gr.animate([{ transform: `translate(${a.left - z.left}px, ${a.top - z.top}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
  }));

  /* Email drafter with a typed preview */
  const email = 'formalcharlesandreigalvan@gmail.com', prev = $('#dPrev');
  let typer;
  const draft = () => {
    const role = $('#dRole').value, co = $('#dCo').value.trim();
    const subject = `${role} role${co ? ' at ' + co : ''}`;
    const body = `Hi Charles,\n\nI saw your portfolio and I'd like to talk about a ${role.toLowerCase()} role${co ? ' at ' + co : ''}.\n\n`;
    $('#dGo').href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const text = `Subject: ${subject}\n\n${body.trim()}`;
    clearInterval(typer);
    if (calm()) { prev.textContent = text; return; }
    let i = 0; typer = setInterval(() => { i = Math.min(text.length, i + 2); prev.innerHTML = ''; prev.append(text.slice(0, i)); const c = document.createElement('span'); c.className = 'caret'; prev.append(c); if (i >= text.length) clearInterval(typer); }, 16);
  };
  $('#dRole').addEventListener('change', draft);
  let deb; $('#dCo').addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(draft, 250); });
  $('#draft').addEventListener('submit', e => e.preventDefault());
  draft();
})();
