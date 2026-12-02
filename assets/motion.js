/* Motion layer: entrances, index with preview, control feedback, one moving picture.
   Transform and opacity only. Honours prefers-reduced-motion. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { document.documentElement.classList.add('no-motion'); }

  /* ---- staggered entrances ---- */
  var revealables = document.querySelectorAll('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    for (var i = 0; i < revealables.length; i++) revealables[i].classList.add('in');
  } else {
    var groups = new Map();
    var io = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        var el = entries[e].target;
        if (!entries[e].isIntersecting) continue;
        var parent = el.parentElement;
        var n = groups.get(parent) || 0;
        el.style.setProperty('--rd', Math.min(n, 6) * 70 + 'ms');
        groups.set(parent, n + 1);
        el.classList.add('in');
        io.unobserve(el);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var j = 0; j < revealables.length; j++) io.observe(revealables[j]);
    // anything still hidden after 2.5s is shown, so nothing is ever lost
    setTimeout(function () {
      for (var k = 0; k < revealables.length; k++) revealables[k].classList.add('in');
    }, 2500);
  }

  /* ---- signature: index with preview ---- */
  var list = document.getElementById('component-index');
  var preview = document.getElementById('index-preview');
  if (list && preview && !reduced) {
    var rows = list.querySelectorAll('.index-row');
    var frame = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
    var place = function (row) {
      var r = row.getBoundingClientRect();
      var w = 240, h = w * 5 / 4;
      var x = Math.min(window.innerWidth - w - 24, r.right - w);
      var y = Math.min(window.innerHeight - h - 24, Math.max(16, r.top + r.height / 2 - h / 2));
      frame.tx = x; frame.ty = y;
      if (!frame.raf) frame.raf = requestAnimationFrame(tick);
    };
    var tick = function () {
      frame.x += (frame.tx - frame.x) * 0.18;
      frame.y += (frame.ty - frame.y) * 0.18;
      preview.style.transform = 'translate(' + Math.round(frame.x) + 'px,' + Math.round(frame.y) + 'px)';
      if (Math.abs(frame.tx - frame.x) > 0.5 || Math.abs(frame.ty - frame.y) > 0.5) {
        frame.raf = requestAnimationFrame(tick);
      } else { frame.raf = 0; }
    };
    var show = function (row) {
      var src = row.getAttribute('data-img');
      var img = preview.querySelector('img');
      if (src) {
        if (!img) {
          preview.innerHTML = '<img alt="">';
          img = preview.querySelector('img');
        }
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      } else if (img) {
        preview.innerHTML = '<span class="idx-none">No photograph yet</span>';
      }
      frame.x = frame.tx; frame.y = frame.ty;
      place(row);
      preview.classList.add('on');
    };
    var hide = function () { preview.classList.remove('on'); };
    for (var r = 0; r < rows.length; r++) {
      rows[r].addEventListener('mouseenter', function (ev) { show(ev.currentTarget); });
      rows[r].addEventListener('focus', function (ev) { show(ev.currentTarget); });
      rows[r].addEventListener('mouseleave', hide);
      rows[r].addEventListener('blur', hide);
    }
    list.addEventListener('mouseleave', hide);
  }

  /* ---- drag row progress ---- */
  var strip = document.getElementById('moments');
  var bar = document.querySelector('#moments-progress i');
  if (strip && bar) {
    var update = function () {
      var max = strip.scrollWidth - strip.clientWidth;
      var pct = max > 4 ? (strip.scrollLeft / max) * 100 : 100;
      bar.style.width = Math.max(6, pct) + '%';
    };
    strip.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---- rolling total ---- */
  var fig = document.getElementById('total-figure');
  if (fig && !reduced && 'IntersectionObserver' in window) {
    var value = parseInt(fig.getAttribute('data-value'), 10);
    var roll = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      roll.disconnect();
      var start = performance.now(), dur = 900;
      var step = function (now) {
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        fig.textContent = '₹' + Math.round(value * eased).toLocaleString('en-IN');
        if (t < 1) requestAnimationFrame(step);
        else fig.textContent = '₹' + value.toLocaleString('en-IN');
      };
      requestAnimationFrame(step);
    }, { threshold: 0.4 });
    roll.observe(fig);
  }

  /* ---- copy code button handler ---- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn-copy-code');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var container = btn.closest('details.code-fold') || btn.closest('.code-wrap') || btn.parentElement;
    var codeEl = container ? container.querySelector('pre code') : null;
    if (!codeEl) return;

    var text = codeEl.innerText || codeEl.textContent;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () {
        var orig = btn.innerText;
        btn.innerText = 'Copied!';
        btn.style.background = 'var(--ok)';
        btn.style.color = '#1c150d';
        setTimeout(function () {
          btn.innerText = orig;
          btn.style.background = '';
          btn.style.color = '';
        }, 2000);
      });
    }
  });

  /* ---- clickable SVG diagram viewer ---- */
  var diagramSvgs = document.querySelectorAll('.diagram-card svg');
  if (diagramSvgs.length) {
    var lb = document.createElement('div');
    lb.className = 'svg-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Full diagram view');
    lb.innerHTML =
      '<div class="svg-lightbox-bar">' +
        '<button type="button" class="svg-lightbox-btn" data-action="tab">Open Alone in Tab &#8599;</button>' +
        '<button type="button" class="svg-lightbox-btn" data-action="close">Close &times;</button>' +
      '</div>' +
      '<div class="svg-lightbox-stage"></div>';
    document.body.appendChild(lb);

    var stage = lb.querySelector('.svg-lightbox-stage');
    var activeSvg = null;

    var closeLb = function () {
      lb.classList.remove('open');
      stage.innerHTML = '';
      activeSvg = null;
    };

    var buildStandaloneSvgBlob = function (svgEl) {
      var clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      var cs = getComputedStyle(document.documentElement);
      var vars = ['--bg', '--bg-code', '--accent-bg', '--ink', '--muted', '--fg', '--accent', '--ok', '--warn', '--danger'];
      var rootVars = vars.map(function (v) { return v + ':' + cs.getPropertyValue(v).trim() + ';'; }).join('');
      var style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
      style.textContent = ':root{' + rootVars + '}svg{background:var(--bg,#111);font-family:system-ui,sans-serif;}' +
        '.t-fg{fill:var(--ink,#f5f1ea);}.t-mut{fill:var(--muted,#a79d90);}.s-in{stroke:var(--ink,#f5f1ea);}.k-radar{stroke:var(--accent,#d4a373);}.b-soft{fill:var(--ink,#f5f1ea);}';
      clone.insertBefore(style, clone.firstChild);
      var xml = new XMLSerializer().serializeToString(clone);
      return new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    };

    for (var s = 0; s < diagramSvgs.length; s++) {
      diagramSvgs[s].setAttribute('title', 'Click to view full diagram');
      diagramSvgs[s].addEventListener('click', function (ev) {
        activeSvg = ev.currentTarget;
        stage.innerHTML = '';
        stage.appendChild(activeSvg.cloneNode(true));
        lb.classList.add('open');
      });
    }

    lb.addEventListener('click', function (ev) {
      var actionBtn = ev.target.closest('[data-action]');
      if (actionBtn) {
        var act = actionBtn.getAttribute('data-action');
        if (act === 'close') closeLb();
        if (act === 'tab' && activeSvg) {
          var url = URL.createObjectURL(buildStandaloneSvgBlob(activeSvg));
          window.open(url, '_blank', 'noopener');
        }
        return;
      }
      if (ev.target === lb) closeLb();
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && lb.classList.contains('open')) closeLb();
    });
  }

  /* ---- collapsible sidebar (shared across all 3 wikis) ---- */
  var sidebarEl = document.querySelector('.sidebar');
  if (sidebarEl) {
    var STORE_KEY = 'wiki-sidebar-collapsed';
    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'sidebar-toggle';
    toggleBtn.setAttribute('aria-label', 'Toggle sidebar');

    var applySidebarState = function (collapsed) {
      document.body.classList.toggle('sidebar-collapsed', collapsed);
      toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      toggleBtn.setAttribute('title', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
      toggleBtn.innerHTML = collapsed ? '&#9776;' : '&laquo;';
    };

    var saved = false;
    try { saved = localStorage.getItem(STORE_KEY) === '1'; } catch (err) {}
    applySidebarState(saved);

    toggleBtn.addEventListener('click', function () {
      var next = !document.body.classList.contains('sidebar-collapsed');
      applySidebarState(next);
      try { localStorage.setItem(STORE_KEY, next ? '1' : '0'); } catch (err) {}
    });

    document.body.appendChild(toggleBtn);
  }
})();
