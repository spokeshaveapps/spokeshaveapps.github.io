(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- app data (detail sheet) ---------- */
  const PLAY = 'https://play.google.com/store/apps/details?id=com.spokeshaveapps.';
  const APPS = {
    whittle: { name: 'Whittle', kind: 'Photo compressor', status: 'live',
      desc: 'Make any photo fit an exact size limit, such as 100 KB, without guessing. Built for the forms that reject your upload: passports, visas, exams and job applications. Everything is processed on your phone and nothing is uploaded.',
      points: ['Exact KB targets, e.g. 3.4 MB down to 98 KB', 'Presets for passport, visa, exam and ID forms', 'Crop and rotate to 7:9, 1:1, 3:4 and more', 'Sharp, small signatures for exam forms', 'Before and after comparison', 'Turn photos into a PDF'],
      shots: ['whittle-1', 'whittle-2', 'whittle-3'] },
    chiselmark: { name: 'Chiselmark', kind: 'QR & barcode maker and scanner', status: 'testing',
      desc: 'A QR code scanner, barcode reader and QR code maker in one app that works offline. It shows what a code holds before anything opens, and your scans and codes never leave your phone.',
      points: ['Reads and makes 13 kinds of code, from QR to Code 128', 'Checks links first and strips tracking tags', 'Wi-Fi, UPI, contacts, events and product codes', 'Scan from a photo or screenshot', 'Reads back every code it makes before saving', 'Printable label sheets: A4, Letter and Avery'],
      shots: ['chiselmark-1', 'chiselmark-2', 'chiselmark-3'] },
    arcadeattic: { name: 'Arcade Attic', kind: 'Retro games', status: 'testing',
      desc: '66 retro games in one app that plays with no Wi-Fi and no mobile data: quick arcade rounds, card games, board games against the computer and brain puzzles. No account and no sign-in.',
      points: ['Link 2 to 4 phones by Bluetooth or Wi-Fi Direct', 'A new daily challenge with 3 attempts', 'Chess, Ludo, Solitaire, Hearts, Spades and more', '340 achievements and day streaks', 'A local top-20 leaderboard for every game', 'Challenge codes to beat a friend\u2019s score'],
      shots: ['arcadeattic-1', 'arcadeattic-2', 'arcadeattic-3'] },
    humanddrum: { name: 'Hum & Drum', kind: 'Baby piano & drums \u00b7 ages 2 to 6', status: 'testing',
      desc: 'A musical playground for babies, toddlers and preschoolers: a rainbow piano, a drum kit, a xylophone, tabla and 13 more toy instruments, with nursery rhymes to play along to. No ads, ever.',
      points: ['No wrong notes: everything sounds good together', 'Magic songs: tap anywhere and the tune comes out right', 'Follow the lights, a gentle first music lesson', 'Animal band, from cow to frog', 'Big picture buttons, no reading needed', 'Works offline, no account, no data collected'],
      shots: ['humanddrum-1', 'humanddrum-2'] },
    letterwood: { name: 'Letterwood', kind: 'ABC tracing \u00b7 ages 2 to 7', status: 'testing',
      desc: 'A calm, ad-free alphabet app where children learn letters, trace them and write them, guided by Gilli the squirrel. Every alphabet is free and complete: English, Hindi, Spanish and French.',
      points: ['Watch, trace, then write: three-step tracing', 'Real stroke checking: start point, direction, order', 'Spots b and d mix-ups and shows the right way', 'Letter names, letter sounds and picture words', 'Left-handed mode and stylus support', 'Gilli never says \u201cwrong\u201d'],
      shots: ['letterwood-1', 'letterwood-2'] },
    pegwood: { name: 'Pegwood', kind: 'Pretend play town \u00b7 ages 3 to 9', status: 'soon',
      desc: 'A wooden toy town where peg-doll families live, shop, travel and play. No rules and no scores: children make up their own stories, and everything stays where they left it.',
      points: ['A five-room home, park, school and market', 'Hospital, chai stall, railway station and salon', 'Cook roti, make chai, pop popcorn', 'A doll workshop with every option free', 'Day and night, and 26 hidden surprises', 'No ads, no account. Pay once for the whole town'],
      shots: ['pegwood-1', 'pegwood-2', 'pegwood-3'] },
    bumblewood: { name: 'Bumblewood', kind: 'Toddler games \u00b7 ages 2 to 5', status: 'soon',
      desc: 'A box of 32 short, calm games with Humu the bee as a friendly guide. Puzzles, sorting, shapes, colours, counting, memory, mazes and painting, all spoken aloud so children can play before they can read.',
      points: ['12 complete games free, for good', '5 levels that follow your child', 'A sticker book with 24 stickers', 'A different Pro game to try free every day', 'Every language and every voice included', 'Works offline. No ads, ever'],
      shots: ['bumblewood-1', 'bumblewood-2'] },
    honkwood: { name: 'Honkwood', kind: 'Car games \u00b7 ages 2 to 6', status: 'soon',
      desc: 'A box of wooden toy vehicles. Paint a fire engine, a digger or a tractor, drive it through a little world and do its job, then wash it, fill it up and fix a flat tyre. Nothing to fail and no timer.',
      points: ['26 vehicles, from auto-rickshaw to moon rover', '32 jobs across six worlds, including the Moon', 'Paint with 14 colours and 9 patterns, including truck art', 'Golu the goose honks back', 'Names in English, Hindi, Spanish and French', 'Vehicles never crash. No ads'],
      shots: [] }
  };

  /* ---------- loader ---------- */
  const seen = sessionStorage.getItem('spk-seen');
  const finishLoad = () => { root.classList.add('is-loaded'); sessionStorage.setItem('spk-seen', '1'); startHero(); };
  if (reduce || seen) { const l = $('.loader'); if (l) l.style.transition = 'none'; finishLoad(); }
  else {
    const t0 = performance.now();
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1500))])
      .then(() => setTimeout(finishLoad, Math.max(0, 1250 - (performance.now() - t0))));
  }

  /* ---------- split text ---------- */
  $$('.split').forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.append(s); frag.append(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
      });
    };
    walk(el);
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  $$('.reveal, .split, .rule, .timeline li').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  function startHero() {
    const t = $('.hero__title'); if (t) { t.style.setProperty('--base', '.15s'); t.classList.add('is-in'); }
    $$('.hero .reveal').forEach(el => el.classList.add('is-in'));
    typeTerminal();
  }

  /* ---------- counters ---------- */
  const countIO = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return; countIO.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, from = to === 0 ? 99 : 0, dur = 1700, t0 = performance.now();
    if (reduce) { el.textContent = to; return; }
    const step = now => {
      const p = clamp((now - t0) / dur, 0, 1), k = 1 - Math.pow(2, -10 * p);
      el.textContent = Math.round(lerp(from, to, p === 1 ? 1 : k));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- terminal ---------- */
  const BUILDS = [['whittle', '1.0.6', 10], ['chiselmark', '0.9.4', 5], ['arcadeattic', '1.0.3', 7], ['humanddrum', '1.0.5', 7], ['letterwood', '1.0.3', 4]];
  function typeTerminal() {
    const out = $('#term'); if (!out) return;
    let b = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const line = (html) => { out.insertAdjacentHTML('beforeend', html + '\n'); };
    const typeCmd = async (txt) => {
      const span = document.createElement('span'); span.className = 'k';
      out.insertAdjacentHTML('beforeend', '<span class="p">\u276f </span>'); out.append(span);
      for (const ch of txt) { span.textContent += ch; await sleep(reduce ? 0 : 28 + Math.random() * 40); }
      out.append('\n'); await sleep(260);
    };
    const run = async () => {
      for (;;) {
        const [app, ver, vc] = BUILDS[b++ % BUILDS.length];
        out.innerHTML = '';
        await typeCmd(`cd ~/workshop/${app}`);
        await typeCmd('./gradlew bundleRelease');
        for (const t of [':app:compileReleaseKotlin', ':app:minifyReleaseWithR8', ':app:bundleRelease', ':app:signReleaseBundle']) {
          line(`<span class="d">&gt; Task ${t}</span>`); await sleep(reduce ? 0 : 230 + Math.random() * 280);
        }
        line('<span class="ok">BUILD SUCCESSFUL</span>'); await sleep(300);
        line(`<span class="ok">\u2713</span> ${app}-${ver}-vc${vc}.aab  <span class="d">signed, ready for Play</span>`);
        await sleep(reduce ? 60000 : 3200);
      }
    };
    run();
  }

  /* ---------- hero wood-grain canvas ---------- */
  const cv = $('.hero__grain');
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  if (cv) {
    const ctx = cv.getContext('2d');
    let W, H, dpr, visible = true, t = 0;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const knots = [{ x: .72, y: .3, r: 140 }, { x: .2, y: .78, r: 110 }];
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      mouse.x = lerp(mouse.x, mouse.tx, .08); mouse.y = lerp(mouse.y, mouse.ty, .08);
      const lines = Math.round(H / 22);
      for (let i = 0; i < lines; i++) {
        const base = (i + .5) * (H / lines);
        ctx.beginPath();
        for (let x = -10; x <= W + 10; x += 14) {
          let y = base + Math.sin(x * .004 + i * .35 + t * .25) * 10 + Math.sin(x * .011 - i * .2 + t * .12) * 4;
          for (const k of knots) {
            const kx = k.x * W, ky = k.y * H, dx = x - kx, dy = base - ky, d2 = dx * dx + dy * dy;
            y += Math.sign(dy || 1) * k.r * .55 * Math.exp(-d2 / (k.r * k.r));
          }
          const mx = x - mouse.x, my = base - mouse.y, m2 = mx * mx + my * my;
          y += Math.sign(my || 1) * 46 * Math.exp(-m2 / 16000);
          x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        const a = .05 + .05 * Math.sin(i * .9);
        ctx.strokeStyle = `rgba(242,165,65,${a.toFixed(3)})`; ctx.lineWidth = 1; ctx.stroke();
      }
    };
    const loop = () => { if (visible) { t += 1 / 60; draw(); } if (!reduce) requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cv);
    reduce ? draw() : requestAnimationFrame(loop);
  }

  /* ---------- floats parallax ---------- */
  const floats = $$('.float');
  const hero = $('.hero');
  if (hero && !reduce) hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top;
    const nx = (e.clientX / innerWidth - .5), ny = (e.clientY / innerHeight - .5);
    floats.forEach(f => { const d = +f.dataset.depth; f.style.setProperty('--px', `${-nx * 40 * d}px`); f.style.setProperty('--py', `${-ny * 40 * d}px`); });
  });
  if (hero) hero.addEventListener('pointerleave', () => { mouse.tx = -9999; mouse.ty = -9999; });

  /* ---------- custom cursor ---------- */
  if (fine && !reduce) {
    const c = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
    let x = -100, y = -100, rx = -100, ry = -100;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.setProperty('--x', x + 'px'); dot.style.setProperty('--y', y + 'px'); }, { passive: true });
    const tick = () => { rx = lerp(rx, x, .18); ry = lerp(ry, y, .18); ring.style.setProperty('--x', rx + 'px'); ring.style.setProperty('--y', ry + 'px'); requestAnimationFrame(tick); };
    tick();
    document.addEventListener('pointerover', e => {
      const v = e.target.closest('.card'), h = e.target.closest('a, button, .chip, figure');
      c.classList.toggle('is-view', !!v); c.classList.toggle('is-hover', !v && !!h);
    });
    document.addEventListener('pointerleave', () => { x = y = -100; });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${dx * .25}px, ${dy * .35}px)`;
      el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* ---------- marquee ---------- */
  const rows = $$('.marquee__row').map(row => {
    const track = $('.marquee__track', row);
    const n = Math.ceil((innerWidth * 2) / Math.max(1, track.scrollWidth)) + 1;
    for (let i = 0; i < n; i++) row.append(track.cloneNode(true));
    return { row, dir: +row.dataset.speed, x: 0, w: track.getBoundingClientRect().width };
  });

  /* ---------- scroll-driven bits ---------- */
  const nav = $('.nav'), bar = $('.progress');
  const bench = $('.bench'), sticky = $('.bench__sticky'), meter = $('.bench__meter');
  const timeline = $('.timeline'), contact = $('.contact');
  let lastY = scrollY, vel = 0;
  const onFrame = () => {
    const y = scrollY, dy = y - lastY; lastY = y;
    vel = lerp(vel, dy, .15);
    const max = document.body.scrollHeight - innerHeight;
    bar.style.setProperty('--p', (y / max).toFixed(4));
    nav.classList.toggle('is-scrolled', y > 40);
    if (Math.abs(dy) > 4) nav.classList.toggle('is-hidden', dy > 0 && y > 500);

    if (!reduce) rows.forEach(r => {
      r.x -= r.dir * (0.6 + Math.min(12, Math.abs(vel) * .35));
      if (r.x <= -r.w) r.x += r.w; if (r.x > 0) r.x -= r.w;
      r.row.style.transform = `translateX(${r.x}px)`;
    });

    if (bench && innerWidth > 820) {
      const r = bench.getBoundingClientRect(), span = r.height - innerHeight;
      const p = clamp(-r.top / span, 0, 1);
      const tr = $('.bench__track'), shift = Math.max(0, tr.offsetLeft + tr.scrollWidth - sticky.clientWidth);
      const skew = reduce ? 0 : clamp(vel * .06, -4, 4);
      [...sticky.children].forEach(ch => ch.style.transform = `translateX(${-p * shift}px)`);
      tr.style.transform = `translateX(${-p * shift}px) skewX(${-skew}deg)`;
      meter.style.setProperty('--p', p.toFixed(3));
    }
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      timeline.style.setProperty('--fill', clamp((innerHeight * .8 - r.top) / (r.height + innerHeight * .3), 0, 1).toFixed(3));
    }
    if (contact) {
      const r = contact.getBoundingClientRect();
      contact.style.setProperty('--draw', clamp((innerHeight - r.top) / (innerHeight * .9), 0, 1).toFixed(3));
    }
    requestAnimationFrame(onFrame);
  };
  requestAnimationFrame(onFrame);

  /* ---------- card tilt + glow ---------- */
  $$('.card').forEach(card => {
    if (fine && !reduce) {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.classList.add('tilting');
        card.style.setProperty('--ry', `${(px - .5) * 10}deg`); card.style.setProperty('--rx', `${(.5 - py) * 10}deg`);
        card.style.setProperty('--gx', `${px * 100}%`); card.style.setProperty('--gy', `${py * 100}%`);
      });
      card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    }
    card.addEventListener('click', () => openSheet(card.dataset.app));
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSheet(card.dataset.app); } });
  });

  /* ---------- filters (FLIP) ---------- */
  const cards = $$('.card');
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-selected', c === chip); });
    const f = chip.dataset.filter;
    const first = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
    cards.forEach(c => { const show = f === 'all' || c.dataset.cat === f; c.hidden = !show; });
    cards.forEach(c => {
      if (c.hidden) return;
      const a = first.get(c), b = c.getBoundingClientRect();
      if (reduce) return;
      if (!a.width) { c.animate([{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' }); return; }
      c.animate([{ translate: `${a.left - b.left}px ${a.top - b.top}px` }, { translate: '0 0' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  }));

  /* ---------- detail sheet ---------- */
  const sheet = $('#sheet');
  function openSheet(id) {
    const a = APPS[id]; if (!a || !sheet) return;
    $('#sheet-fg').src = `assets/img/${id}-fg.webp`; $('#sheet-fg').alt = `${a.name} feature artwork`;
    $('#sheet-icon').src = `assets/img/${id}-icon.webp`; $('#sheet-icon').alt = `${a.name} icon`;
    $('#sheet-title').textContent = a.name; $('#sheet-kind').textContent = a.kind; $('#sheet-desc').textContent = a.desc;
    $('#sheet-points').innerHTML = ''; a.points.forEach(p => { const li = document.createElement('li'); li.textContent = p; $('#sheet-points').append(li); });
    $('#sheet-shots').innerHTML = a.shots.map(s => `<img src="assets/img/${s}.webp" alt="${a.name} screenshot" loading="lazy">`).join('');
    const links = [];
    if (a.status === 'live') links.push(`<a class="btn btn--primary" href="${PLAY}${id}" target="_blank" rel="noopener"><span>Get it on Google Play</span></a>`);
    links.push(`<a class="btn btn--ghost" href="${id}/privacy/"><span>Privacy policy</span></a>`);
    links.push(`<a class="btn btn--ghost" href="mailto:spokeshaveapps+${id}@gmail.com"><span>Email about ${a.name}</span></a>`);
    if (a.status === 'testing') links.push('<span class="sheet__note">In closed testing on Google Play.</span>');
    if (a.status === 'soon') links.push('<span class="sheet__note">Coming to Google Play soon.</span>');
    $('#sheet-links').innerHTML = links.join('');
    sheet.scrollTop = 0; sheet.showModal(); root.style.overflow = 'hidden';
  }
  if (sheet) {
    sheet.addEventListener('close', () => { root.style.overflow = ''; });
    $('.sheet__close').addEventListener('click', () => sheet.close());
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  }

  /* ---------- footer letters + year ---------- */
  const giant = $('.footer__giant');
  if (giant) giant.innerHTML = [...giant.textContent].map(ch => `<span>${ch}</span>`).join('');
  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
})();
