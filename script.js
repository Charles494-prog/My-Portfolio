(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const fmt = (m) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };

  /* Theme */
  const toggle = $('#themeToggle');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const label = () => toggle.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme');
  label();
  toggle.addEventListener('click', () => { root.dataset.theme = isDark() ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {} label(); });

  /* Greeting by the visitor's own clock */
  const h = new Date().getHours();
  $('#greet').textContent = h < 5 ? 'Up late? Hi.' : h < 12 ? 'Good morning.' : h < 18 ? 'Good afternoon.' : 'Good evening.';

  /* Ask a question: jump there and the question is "written" into the margin */
  const typeQ = (q) => {
    if (calm || q.dataset.typing) return;
    const full = q.textContent; q.dataset.typing = 1; q.textContent = ''; q.classList.add('typing');
    let i = 0; const t = setInterval(() => { q.textContent = full.slice(0, ++i); if (i >= full.length) { clearInterval(t); q.classList.remove('typing'); delete q.dataset.typing; } }, 28);
  };
  $$('[data-go]').forEach(b => b.addEventListener('click', () => {
    const sec = document.getElementById(b.dataset.go);
    sec.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    sec.setAttribute('tabindex', '-1'); sec.focus({ preventScroll: true });
    typeQ($('.q', sec));
  }));

  /* Before / after reporting */
  const bench = $('.bench');
  $$('[data-set]', bench).forEach(b => b.addEventListener('click', () => {
    bench.dataset.state = b.dataset.set;
    $$('[data-set]', bench).forEach(x => x.setAttribute('aria-pressed', x === b));
    $('.bench-label', bench).textContent = b.dataset.set === 'after'
      ? 'After: 1–2 hours for one person. That sliver is the whole job now.'
      : 'Before: more than 30 days of manual work for a whole team.';
  }));

  /* Tabs */
  const tabs = $$('.tabs [role="tab"]');
  const pick = (t) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); t.focus(); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length]); } });
  });

  /* QR attendance with offline queue */
  const names = ['Ana Reyes', 'Ben Santos', 'Carla Dizon', 'Diego Ramos', 'Ella Cruz', 'Franco Lim'];
  const roll = $('#roll'), attMsg = $('#attMsg');
  let clock, next, online, queue;
  const steps = [3, 2, 4, 3, 5, 2];
  const resetAtt = () => {
    clock = 7 * 60 + 26; next = 0; online = true; queue = [];
    roll.innerHTML = names.map(n => `<li><span>${n}</span><span class="st">Not yet</span></li>`).join('');
    $('#attClock').textContent = fmt(clock); $('#netState').textContent = 'Online'; $('#netState').classList.remove('off');
    $('#netBtn').textContent = 'Turn Wi-Fi off'; $('#netBtn').setAttribute('aria-pressed', 'false');
    $('#scanBtn').disabled = false; attMsg.textContent = ''; mark();
  };
  const mark = () => $$('li', roll).forEach((li, i) => li.classList.toggle('cur', i === next));
  $('#scanBtn').addEventListener('click', () => {
    const li = $$('li', roll)[next]; if (!li) return;
    clock += steps[next] + (next > 2 ? 4 : 0);
    const late = clock > 7 * 60 + 40;
    li.className = (late ? 'late' : 'present') + (online ? '' : ' queued') + (calm ? '' : ' flash');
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
    if (online && queue.length) { const n = queue.length; queue.forEach(li => li.classList.remove('queued')); queue = []; attMsg.textContent = `Back online. Sent ${n} saved scan${n > 1 ? 's' : ''}, no duplicates.`; }
    else if (!online) attMsg.textContent = 'Wi-Fi is off. Keep scanning; scans are kept on this device.';
  });
  $('#attReset').addEventListener('click', resetAtt);
  resetAtt();

  /* Gradebook: DepEd Order 8, s. 2015 transmutation */
  const transmute = (ig) => ig >= 60 ? 75 + Math.floor((ig - 60) / 1.6) : 60 + Math.floor(ig / 4);
  const desc = (g) => g >= 90 ? 'Outstanding' : g >= 85 ? 'Very satisfactory' : g >= 80 ? 'Satisfactory' : g >= 75 ? 'Fairly satisfactory' : 'Did not meet expectations';
  const grade = () => {
    const v = k => +$('#r-' + k).value;
    ['ww', 'pt', 'qa'].forEach(k => $('#o-' + k).textContent = v(k));
    const ig = v('ww') * .4 + v('pt') * .4 + v('qa') * .2, t = transmute(ig);
    $('#g-init').textContent = ig.toFixed(2); $('#g-trans').textContent = t; $('#g-desc').textContent = desc(t);
  };
  $$('.sliders input').forEach(i => i.addEventListener('input', grade)); grade();

  /* Gate pass: one-time use */
  const qr = $('#passQr'), gateMsg = $('#gateMsg'), gateBtn = $('#gateBtn'), log = $('#gateLog');
  let pass = null, gateClock = 9 * 60 + 2;
  const drawQr = () => {
    let r = ''; const finder = (x, y) => r += `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff" style="fill:#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    finder(0, 0); finder(14, 0); finder(0, 14);
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue; if (Math.random() < .45) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
    qr.innerHTML = r;
  };
  drawQr();
  $('#issueBtn').addEventListener('click', () => {
    pass = { code: 'V-' + Math.floor(1000 + Math.random() * 9000), used: false };
    drawQr(); qr.classList.remove('used'); gateBtn.disabled = false;
    gateMsg.textContent = `Pass ${pass.code} issued. It works once.`;
  });
  gateBtn.addEventListener('click', () => {
    gateClock += 3 + Math.floor(Math.random() * 9);
    const li = document.createElement('li');
    if (!pass.used) { pass.used = true; qr.classList.add('used'); gateMsg.textContent = `Valid. Visitor let in at ${fmt(gateClock)}. Pass ${pass.code} is now used.`; li.textContent = `${fmt(gateClock)} ${pass.code} let in`; }
    else { gateMsg.textContent = `Refused. Pass ${pass.code} was already used. Ask the office for a new one.`; li.textContent = `${fmt(gateClock)} ${pass.code} refused, already used`; }
    log.prepend(li);
  });

  /* RepWise late-meal rule */
  const meal = $('#mealT');
  const fast = () => {
    const m = meal.value * 30; $('#mealO').textContent = fmt(m);
    $('#fastO').textContent = m <= 20 * 60
      ? 'Your usual window, 12:00 PM to 8:00 PM, stays the same tomorrow.'
      : `That’s after your window closed, so tomorrow’s window opens at ${fmt(m + 16 * 60)} instead of 12:00 PM.`;
  };
  meal.addEventListener('input', fast); fast();

  /* Year scrubber */
  const yr = $('#yr'), jobs = $$('.jobs > li');
  const years = () => {
    const y = +yr.value; $('#yrO').textContent = y;
    const on = jobs.filter(li => y >= +li.dataset.from && y <= +li.dataset.to);
    jobs.forEach(li => li.classList.toggle('off', !on.includes(li)));
    const list = on.map(li => li.dataset.doing);
    const said = list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list.at(-1) : list[0];
    $('#yrMsg').textContent = `In ${y} I was ${said}.` + (y >= 2022 && y <= 2026 ? ' All while studying for my IT degree.' : '');
  };
  yr.addEventListener('input', years); years();

  /* Process ring */
  const steps8 = $$('.loop li'), ring = $('#ring'), loop = $('.loop');
  const short = steps8.map(li => li.querySelector('b').textContent.replace('.', ''));
  let cur = 0;
  steps8.forEach((_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2, d = document.createElement('button');
    d.type = 'button'; d.className = 'dot'; d.textContent = i + 1; d.tabIndex = -1;
    d.style.left = (50 + 44 * Math.cos(a)) + '%'; d.style.top = (50 + 44 * Math.sin(a)) + '%';
    d.addEventListener('click', () => setStep(i)); ring.appendChild(d);
  });
  const now = document.createElement('div'); now.className = 'now'; ring.appendChild(now);
  const setStep = (i) => {
    cur = (i + 8) % 8; loop.classList.add('focus');
    steps8.forEach((li, j) => li.classList.toggle('on', j === cur));
    $$('.dot', ring).forEach((d, j) => d.classList.toggle('on', j === cur));
    now.textContent = short[cur] + (cur === 7 ? ', then back to 1' : '');
  };
  $('#loopNext').addEventListener('click', () => setStep(loop.classList.contains('focus') ? cur + 1 : 0));
  $('#loopPrev').addEventListener('click', () => setStep(cur - 1));
  now.textContent = 'Press Next step';

  /* Skills filter */
  const fl = $$('.filter button'), inv = $$('.inventory p');
  fl.forEach(b => b.addEventListener('click', () => {
    fl.forEach(x => x.setAttribute('aria-pressed', x === b));
    inv.forEach(p => p.classList.toggle('off', b.dataset.f !== 'all' && !p.dataset.tags.split(' ').includes(b.dataset.f)));
  }));

  /* Index demo */
  const fill = $('#idxFill'), idxMsg = $('#idxMsg'); let anim;
  const run = (target, label) => {
    cancelAnimationFrame(anim);
    const total = 10000, t0 = performance.now(), dur = calm ? 0 : (target > 100 ? 1800 : 400);
    const tick = (t) => {
      const p = dur ? Math.min(1, (t - t0) / dur) : 1, n = Math.round(target * p);
      fill.style.width = (n / total * 100) + '%'; idxMsg.textContent = `Rows checked: ${n.toLocaleString()}` + (p === 1 ? label : '');
      if (p < 1) anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  };
  $('#noIdx').addEventListener('click', () => run(7342, '. The database read every row until it got there.'));
  $('#withIdx').addEventListener('click', () => run(14, '. The index jumped straight there, like a book’s index.'));
  const topics = $$('.topics details');
  $('#randTopic').addEventListener('click', () => {
    const t = topics[Math.floor(Math.random() * topics.length)];
    topics.forEach(d => d.open = false); t.open = true;
    t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); t.querySelector('summary').focus({ preventScroll: true });
  });

  /* Copy email + draft */
  const copy = $('#copyEmail'), status = $('#copyStatus');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.dataset.email); status.textContent = 'Copied. Paste it into your email app.'; }
    catch (e) { status.textContent = 'Couldn’t copy automatically. The address is ' + copy.dataset.email + '.'; }
  });
  const draft = () => {
    const role = $('#dRole').value, co = $('#dCo').value.trim();
    const subject = `${role} role${co ? ' at ' + co : ''}`;
    const body = `Hi Charles,\n\nI saw your portfolio and I'd like to talk about a ${role.toLowerCase()} role${co ? ' at ' + co : ''}.\n\n`;
    $('#dGo').href = `mailto:${copy.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  $('#dRole').addEventListener('change', draft); $('#dCo').addEventListener('input', draft);
  $('#draft').addEventListener('submit', e => e.preventDefault()); draft();
})();
