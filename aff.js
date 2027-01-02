/* MS Scooter — entry affiliate popup (shown once per visit / browser session) */
(function () {
  var KEY = 'ms-aff-seen-v1';
  var DELAY = 950;
  var el = null, lastF = null, lockPrev = null, timer = null, on = false, keyBound = false;
  var MSG = {
    ar: 'السلام عليكم، أريد الانضمام إلى نظام الشراكة مع MS Scooter والربح حتى 6000 دج من المنزل.',
    fr: 'Bonjour, je veux rejoindre le programme d’affiliation MS Scooter et gagner jusqu’à 6 000 DA depuis chez moi.',
    en: 'Hello, I want to join the MS Scooter affiliate program and earn up to 6,000 DA from home.'
  };
  function lang() {
    var l = (document.documentElement.lang || 'ar').toLowerCase();
    return MSG[l] ? l : 'ar';
  }
  function waHref() {
    var s = (window.MS_SITE && window.MS_SITE.whatsapp) || '0791977957';
    var n = String(s).replace(/\D/g, '');
    if (n.charAt(0) === '0') n = '213' + n.slice(1);
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(MSG[lang()]);
  }
  function seen() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }
  function busyOverlay() {
    return !!document.querySelector('#md.on,#oq.on,#dr.on,#lb.on,#sm.on');
  }
  function focusables() {
    if (!el) return [];
    return [].slice.call(el.querySelectorAll('button,a[href]')).filter(function (x) {
      return !x.disabled && x.offsetParent !== null;
    });
  }
  function keyHandler(e) {
    if (!on) return;
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'Tab') {
      var f = focusables();
      if (!f.length) { e.preventDefault(); return; }
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === a || !el.contains(document.activeElement))) {
        e.preventDefault(); e.stopPropagation(); z.focus();
      } else if (!e.shiftKey && (document.activeElement === z || !el.contains(document.activeElement))) {
        e.preventDefault(); e.stopPropagation(); a.focus();
      }
    }
  }
  function applyLinks() {
    var a = document.getElementById('affwa');
    if (a) a.href = waHref();
  }
  function open(force) {
    el = el || document.getElementById('affp');
    if (!el || on) return false;
    if (!force && seen()) return false;
    if (busyOverlay()) return false;
    on = true;
    markSeen();
    lastF = document.activeElement;
    applyLinks();
    lockPrev = { h: document.documentElement.style.overflow, b: document.body.style.overflow };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add('on');
    if (!keyBound) { document.addEventListener('keydown', keyHandler, true); keyBound = true; }
    var cta = document.getElementById('affwa') || el.querySelector('.affp-c');
    if (cta) { try { cta.focus({ preventScroll: true }); } catch (e) { cta.focus(); } }
    return true;
  }
  function finishClose() {
    if (!el) return;
    el.hidden = true;
    if (lockPrev) {
      document.documentElement.style.overflow = lockPrev.h;
      document.body.style.overflow = lockPrev.b;
    }
    lockPrev = null;
    if (lastF && lastF.focus) { try { lastF.focus({ preventScroll: true }); } catch (e) { lastF.focus(); } }
  }
  function close() {
    if (!el || !on) return;
    on = false;
    el.classList.remove('on');
    if (keyBound) { document.removeEventListener('keydown', keyHandler, true); keyBound = false; }
    var rm = false;
    try { rm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    setTimeout(finishClose, rm ? 0 : 230);
  }
  function wire() {
    el = document.getElementById('affp');
    if (!el) return;
    el.addEventListener('click', function (e) {
      if (e.target === el || (e.target && e.target.hasAttribute && e.target.hasAttribute('data-aff-close'))) close();
    });
    var x = document.getElementById('affpx'), no = document.getElementById('affpno');
    if (x) x.addEventListener('click', close);
    if (no) no.addEventListener('click', close);
    applyLinks();
  }
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      timer = null;
      if (!open(false)) {
        /* if a drawer/modal was open at entry, do not nag later: just skip this visit */
      }
    }, DELAY);
  }
  function boot() {
    if (/[?&]noaff=1(?:&|$)/.test(location.search)) return;
    wire();
    if (!el || seen()) return;
    document.addEventListener('langchange', applyLinks);
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.MSAff = { open: open, close: close };
})();
