/* Xtrude Models website behaviour. No libraries. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header ---------- */
  const head = $('.site-head');
  const onScroll = () => { if (head) head.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuBtn = $('.menu-btn');
  const nav = $('#site-nav');
  if (menuBtn && nav) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-open', open);
    };
    menuBtn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); menuBtn.focus(); }
    });
    window.matchMedia('(min-width: 1001px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
  }

  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- hero: each project "prints" layer by layer ----------
     The tab bars fill over CYCLE ms (the 7.8s fill in site.css) and are the slideshow's clock.
     The clock stops while the slideshow is paused, while the mouse is over it, while a keyboard
     user is on one of its controls, and while the browser tab is hidden. It resumes where it stopped. */
  const hero = $('.hero');
  if (hero) {
    const slides = $$('.slide', hero);
    const tabs = $$('.hero-tab', hero);
    const pauseBtn = $('.hero-pause', hero);
    const PRINT = 1800, CYCLE = 7800;
    let cur = -1, busy = false, queued = false, timer = 0, used = 0, since = 0;
    let playing = !reduce, hovered = false, focused = false;

    const held = () => hovered || focused || document.hidden;
    const running = () => playing && !held() && slides.length > 1;
    const stopClock = () => {
      if (timer) { used += Date.now() - since; clearTimeout(timer); timer = 0; }
    };
    const startClock = () => {
      clearTimeout(timer); timer = 0;
      if (!running()) return;
      since = Date.now();
      timer = setTimeout(advance, Math.max(0, CYCLE - used));
    };
    const sync = () => {
      hero.classList.toggle('paused', !playing);
      hero.classList.toggle('held', held());
      if (document.hidden) void hero.offsetWidth; // apply the freeze now, not when the tab comes back
      if (pauseBtn) {
        pauseBtn.setAttribute('aria-pressed', String(!playing));
        pauseBtn.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
      }
    };
    const update = () => { stopClock(); sync(); startClock(); };

    const whenLoaded = (img, fn) => {
      if (!img || (img.complete && img.naturalWidth)) { fn(); return; }
      let done = false;
      const go = () => { if (!done) { done = true; fn(); } };
      img.addEventListener('load', go, { once: true });
      img.addEventListener('error', go, { once: true });
      setTimeout(go, 4000);
    };
    function advance() {
      timer = 0;
      if (busy) { queued = true; return; }
      show((cur + 1) % slides.length);
    }
    function show(i) {
      if (busy || i === cur) return;
      busy = true;
      const next = slides[i], prev = slides[cur];
      // restart the chosen tab's bar and the clock together
      tabs.forEach((t) => t.setAttribute('aria-current', 'false'));
      void hero.offsetWidth;
      if (tabs[i]) tabs[i].setAttribute('aria-current', 'true');
      clearTimeout(timer); timer = 0; used = 0;
      startClock();
      whenLoaded(next.querySelector('img'), () => {
        const finish = () => {
          if (prev) prev.classList.remove('is-current');
          next.classList.remove('is-printing');
          next.classList.add('is-current');
          hero.classList.remove('printing');
          cur = i; busy = false;
          if (queued) { queued = false; if (running()) show((cur + 1) % slides.length); }
        };
        if (reduce) { finish(); return; }
        hero.classList.remove('printing');
        void hero.offsetWidth; // restart the nozzle animation
        hero.classList.add('printing');
        next.classList.add('is-printing');
        setTimeout(finish, PRINT + 40);
      });
    }

    tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    if (pauseBtn) pauseBtn.addEventListener('click', () => { playing = !playing; update(); });
    // hold while a mouse is over the slideshow (touch taps do not hold it)
    hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = true; update(); } });
    hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hovered = false; update(); } });
    // hold while keyboard focus is inside it (a mouse click on a tab does not count)
    hero.addEventListener('focusin', (e) => {
      let keyboard = true;
      try { keyboard = e.target.matches(':focus-visible'); } catch (_) { /* older browsers: treat as keyboard */ }
      if (keyboard && !focused) { focused = true; update(); }
    });
    hero.addEventListener('focusout', (e) => {
      if (focused && !hero.contains(e.relatedTarget)) { focused = false; update(); }
    });
    document.addEventListener('visibilitychange', update);
    sync();
    if (slides.length) show(0);
  }

  /* ---------- service panels ---------- */
  const panels = $$('.panel');
  if (panels.length) {
    const wide = window.matchMedia('(min-width: 821px)');
    const open = (p) => panels.forEach((x) => x.classList.toggle('is-open', x === p));
    panels.forEach((p) => {
      p.addEventListener('pointerenter', (e) => { if (wide.matches && e.pointerType === 'mouse') open(p); });
      p.addEventListener('focus', () => { if (wide.matches) open(p); });
      p.addEventListener('pointerdown', (e) => { p.dataset.touch = e.pointerType === 'mouse' ? '' : '1'; p.dataset.was = p.classList.contains('is-open') ? '1' : ''; });
      p.addEventListener('click', (e) => {
        if (wide.matches && p.dataset.touch && !p.dataset.was) { e.preventDefault(); open(p); }
      });
    });
  }

  /* ---------- carousel ---------- */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.car', root);
    const prev = $('[data-dir="-1"]', root), next = $('[data-dir="1"]', root);
    if (!track) return;
    const stepSize = () => {
      const item = $('.car-item', track);
      return item ? item.getBoundingClientRect().width + 20 : track.clientWidth * 0.8;
    };
    const go = (d) => track.scrollBy({ left: d * stepSize(), behavior: reduce ? 'auto' : 'smooth' });
    const sync = () => {
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  /* ---------- portfolio filter and lightbox ---------- */
  const grid = $('.masonry');
  if (grid) {
    const tiles = $$('.tile', grid);
    const buttons = $$('.filters button');
    const empty = $('.empty');
    const apply = (f) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
      let n = 0;
      tiles.forEach((t) => { t.hidden = !(f === 'all' || t.dataset.cat === f); if (!t.hidden) n++; });
      if (empty) empty.hidden = n > 0;
    };
    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.f)));
    const fromHash = () => {
      const h = location.hash.slice(1);
      if (h && buttons.some((b) => b.dataset.f === h)) apply(h);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);

    const lb = $('#lightbox');
    if (lb) {
      const lbImg = $('img', lb), lbCap = $('figcaption', lb);
      let idx = 0;
      const visible = () => tiles.filter((t) => !t.hidden);
      const render = () => {
        const t = visible()[idx];
        if (!t) return;
        const img = $('img', t);
        lbImg.src = $('.tile-btn', t).dataset.full || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = $('.cap b', t).textContent;
      };
      const move = (d) => { const n = visible().length; idx = (idx + d + n) % n; render(); };
      tiles.forEach((t) => $('.tile-btn', t).addEventListener('click', () => {
        idx = visible().indexOf(t); render();
        try { lb.showModal(); } catch (err) { lb.setAttribute('open', ''); }
      }));
      $('.lb-prev', lb).addEventListener('click', () => move(-1));
      $('.lb-next', lb).addEventListener('click', () => move(1));
      const closeLb = () => { if (typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open'); };
      $('.lb-close', lb).addEventListener('click', closeLb);
      lb.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
      });
      lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    }
  }

  /* ---------- forms (sent through FormSubmit on the live site) ----------
     Each form's action is https://formsubmit.co/<address or alias>.
     The quote form posts there directly (so its file attachment goes too);
     the contact form posts to FormSubmit's /ajax/ endpoint and stays on the page. */
  const LIVE = /(^|\.)xtrudemodels\.com$/i.test(location.hostname) || /\.github\.io$/i.test(location.hostname) || /\.netlify\.app$/i.test(location.hostname);
  const MAX_FILE = 8 * 1024 * 1024;

  const messageFor = (c) => {
    if (c.dataset.tooBig) return 'This file is over 8 MB. Please email it to info@xtrudemodels.com instead.';
    if (c.type === 'radio') return c.dataset.msg || 'Please choose one option.';
    if (c.validity.valueMissing) return c.dataset.msg || 'Please fill in this field.';
    if (c.validity.typeMismatch && c.type === 'email') return 'Please enter a valid email address, like name@company.com.';
    if (c.validity.rangeUnderflow) return 'Please enter 1 or more.';
    return c.validationMessage || 'Please check this field.';
  };
  const setError = (field, msg) => {
    let e = $(':scope > .err', field);
    const ctrls = $$('input, select, textarea', field);
    if (msg) {
      if (!e) {
        e = document.createElement('p');
        e.className = 'err';
        e.id = 'err-' + Math.random().toString(36).slice(2, 8);
        field.appendChild(e);
      }
      e.textContent = msg;
      ctrls.forEach((c) => { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', e.id); });
    } else {
      if (e) e.remove();
      ctrls.forEach((c) => { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); });
    }
  };
  const checkField = (field) => {
    const ctrls = $$('input:not([type=hidden]), select, textarea', field);
    const radios = ctrls.filter((c) => c.type === 'radio');
    if (radios.length) return radios.some((r) => r.required) && !radios.some((r) => r.checked) ? radios[0] : null;
    for (const c of ctrls) {
      delete c.dataset.tooBig;
      if (c.type === 'file' && c.files && c.files[0] && c.files[0].size > MAX_FILE) { c.dataset.tooBig = '1'; return c; }
      if (!c.checkValidity()) return c;
    }
    return null;
  };
  const validate = (scope, ui = true) => {
    let first = null;
    $$('.field', scope).forEach((f) => {
      const bad = checkField(f);
      if (ui) setError(f, bad ? messageFor(bad) : '');
      if (bad && !first) first = bad;
    });
    if (first && ui) first.focus();
    return !first;
  };
  const clearOnEdit = (form) => {
    const handler = (e) => {
      const f = e.target.closest('.field');
      if (f && $(':scope > .err', f) && !checkField(f)) setError(f, '');
    };
    form.addEventListener('input', handler);
    form.addEventListener('change', handler);
  };
  const showStatus = (el, kind, msg) => { el.className = 'status show ' + kind; el.textContent = msg; };
  const PREVIEW_MSG = 'This is a preview, so nothing was sent. Once the site is live on xtrudemodels.com, this form goes straight to the Xtrude Models team.';
  // after a direct post, FormSubmit returns the visitor to thanks.html on whichever address they used
  const setNext = (form) => {
    const n = $('input[name="_next"]', form);
    if (n) n.value = new URL('thanks.html', location.href).href;
  };
  const post = (form, statusEl) => {
    if (!LIVE) { showStatus(statusEl, 'info', PREVIEW_MSG); return; }
    const btn = $('button[type=submit]', form);
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending…';
    // if the visitor comes back with the Back button, the button works again
    window.addEventListener('pageshow', () => { btn.disabled = false; btn.textContent = label; }, { once: true });
    setNext(form);
    form.submit();
  };
  const send = async (form, statusEl, onOk) => {
    if (!LIVE) { showStatus(statusEl, 'info', PREVIEW_MSG); return; }
    const btn = $('button[type=submit]', form);
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const data = Object.fromEntries(new FormData(form));
      if (data._honey) { onOk(); return; }
      const url = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || 'HTTP ' + res.status);
      onOk();
    } catch (err) {
      showStatus(statusEl, 'err', 'Sorry, something went wrong and your message was not sent. Please email info@xtrudemodels.com or call +973 3871 7298.');
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  };

  /* quote: three steps */
  const qf = $('#quote-form');
  if (qf) {
    const steps = $$('.step', qf);
    const bar = $$('.steps-bar li', qf);
    const status = $('.status', qf);
    let at = 0;
    const go = (i, focus = true) => {
      steps.forEach((s, k) => { s.hidden = k !== i; });
      bar.forEach((b, k) => { b.classList.toggle('on', k <= i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      at = i;
      if (i === steps.length - 1) buildSummary();
      if (focus) {
        const top = qf.getBoundingClientRect().top + window.scrollY - 110;
        if (window.scrollY > top) window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
        const t = $('.step-title', steps[i]);
        if (t) t.focus({ preventScroll: true });
      }
    };
    const val = (name) => {
      const els = $$(`[name="${name}"]`, qf);
      if (!els.length) return '';
      const el = els[0];
      if (el.type === 'radio') { const c = els.find((r) => r.checked); return c ? c.value : ''; }
      if (el.type === 'file') return el.files && el.files[0] ? el.files[0].name : '';
      if (el.type === 'date' && el.value) {
        const [y, m, d] = el.value.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      }
      return el.value.trim();
    };
    const buildSummary = () => {
      const box = $('#summary', qf);
      if (!box) return;
      const rows = [
        ['Project', val('project_type')], ['Size', val('size')], ['Quantity', val('quantity')],
        ['Location', val('location')], ['Finish', val('finish')], ['Needed by', val('deadline')],
        ['Installation', val('installation')], ['Reference file', val('attachment')]
      ].filter((r) => r[1]);
      const dl = document.createElement('dl');
      rows.forEach(([k, v]) => {
        const dt = document.createElement('dt'); dt.textContent = k;
        const dd = document.createElement('dd'); dd.textContent = v;
        dl.append(dt, dd);
      });
      const h = document.createElement('h3'); h.textContent = 'Your project';
      box.replaceChildren(h, dl);
    };
    qf.addEventListener('click', (e) => {
      if (e.target.closest('[data-next]') && validate(steps[at])) go(at + 1);
      if (e.target.closest('[data-back]')) go(at - 1);
    });
    // Enter in a text field moves forward instead of submitting early
    qf.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('input:not([type=submit]):not([type=radio])') && at < steps.length - 1) {
        e.preventDefault();
        if (validate(steps[at])) go(at + 1);
      }
    });
    const pick = { sculptures: 'Life-sized sculptures', architectural: 'Architectural & scaled models', furniture: 'Furniture & installations', characters: 'Characters & art installations', arches: 'Decorative frames & archways' }[location.hash.slice(1)];
    if (pick) { const r = $$('input[name="project_type"]', qf).find((x) => x.value === pick); if (r) r.checked = true; }
    clearOnEdit(qf);
    qf.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = steps.findIndex((s) => !validate(s, false));
      if (bad !== -1) { go(bad); validate(steps[bad]); return; }
      post(qf, status);
    });
    go(0, false);
  }

  /* contact */
  const cf = $('#contact-form');
  if (cf) {
    const status = $('.status', cf);
    clearOnEdit(cf);
    cf.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate(cf)) return;
      send(cf, status, () => { cf.reset(); showStatus(status, 'ok', 'Thank you. Your message has been sent and we will get back to you soon.'); });
    });
  }
})();
