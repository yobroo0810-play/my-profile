/* ============================================================
   KALYX — Theme, clock, menu, command palette, reveal,
   counters, cursor spotlight, magnetic, scroll progress,
   terminal animation.
   ============================================================ */

(function () {
    'use strict';

    function initTheme() {
        var btn = document.getElementById('themeToggle');
        if (!btn) return;
        btn.addEventListener('click', function () {
            var cur = document.documentElement.getAttribute('data-theme') || 'dark';
            var next = cur === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            try { localStorage.setItem('kx-theme', next); } catch (e) {}
        });
    }

    function initClock() {
        var navEl = document.getElementById('navClock');
        var footEl = document.getElementById('footerClock');
        if (!navEl && !footEl) return;

        function pad(n) { return String(n).padStart(2, '0'); }

        function tick() {
            var now = new Date();
            var utc = now.getTime() + now.getTimezoneOffset() * 60000;
            var wib = new Date(utc + 7 * 3600000);
            var hh = pad(wib.getHours());
            var mm = pad(wib.getMinutes());
            if (navEl) navEl.textContent = hh + ':' + mm + ' WIB';
            if (footEl) footEl.textContent = hh + ':' + mm + ' WIB';
        }
        tick();
        setInterval(tick, 30000);
    }

    function initMenu() {
        var btn = document.getElementById('menuToggle');
        var links = document.querySelector('.nav-links');
        if (!btn || !links) return;
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            links.classList.toggle('open');
        });
        links.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () { links.classList.remove('open'); });
        });
        document.addEventListener('click', function (e) {
            if (links.classList.contains('open') &&
                !links.contains(e.target) &&
                !btn.contains(e.target)) {
                links.classList.remove('open');
            }
        });
    }

    function initScrollBar() {
        var bar = document.getElementById('scrollBar');
        if (!bar) return;
        function update() {
            var h = document.documentElement.scrollHeight - window.innerHeight;
            var pct = h > 0 ? (window.scrollY / h) * 100 : 0;
            bar.style.width = pct + '%';
        }
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    function initReveal() {
        var els = document.querySelectorAll('.reveal');
        if (!els.length) return;
        if (!('IntersectionObserver' in window)) {
            els.forEach(function (e) { e.classList.add('visible'); });
            return;
        }
        var obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) {
                    e.target.classList.add('visible');
                    obs.unobserve(e.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        els.forEach(function (e) { obs.observe(e); });
    }

    function initCounters() {
        var nums = document.querySelectorAll('.metric-num[data-count]');
        if (!nums.length) return;

        function format(num, dec) {
            if (dec) return num.toFixed(dec);
            if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
            if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
            return String(num);
        }

        function animate(el) {
            var target = parseFloat(el.dataset.count) || 0;
            var decimals = parseInt(el.dataset.decimals, 10) || 0;
            var start = performance.now();
            var dur = 1600;
            function step(t) {
                var p = Math.min(1, (t - start) / dur);
                var eased = 1 - Math.pow(1 - p, 3);
                el.textContent = format(target * eased, decimals);
                if (p < 1) requestAnimationFrame(step);
                else el.textContent = format(target, decimals);
            }
            requestAnimationFrame(step);
        }

        var obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) {
                    animate(e.target);
                    obs.unobserve(e.target);
                }
            });
        }, { threshold: 0.4 });
        nums.forEach(function (n) { obs.observe(n); });
    }

    function initSpotlight() {
        var els = document.querySelectorAll('.spotlight');
        if (!els.length) return;
        els.forEach(function (el) {
            el.addEventListener('mousemove', function (e) {
                var r = el.getBoundingClientRect();
                el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                el.style.setProperty('--my', (e.clientY - r.top) + 'px');
            });
        });
    }

    function initMagnetic() {
        var els = document.querySelectorAll('.magnetic');
        if (!els.length) return;
        els.forEach(function (el) {
            el.addEventListener('mousemove', function (e) {
                var r = el.getBoundingClientRect();
                var x = e.clientX - r.left - r.width / 2;
                var y = e.clientY - r.top - r.height / 2;
                el.style.transform = 'translate(' + (x * 0.15) + 'px, ' + (y * 0.15) + 'px)';
            });
            el.addEventListener('mouseleave', function () {
                el.style.transform = '';
            });
        });
    }

    function initCommandPalette() {
        var cmdk = document.getElementById('cmdk');
        var input = document.getElementById('cmdkInput');
        var list = document.getElementById('cmdkList');
        var trigger = document.getElementById('cmdkTrigger');
        if (!cmdk || !input || !list) return;

        var items = Array.prototype.slice.call(list.querySelectorAll('li'));
        var selected = 0;
        var filtered = items.slice();

        function open() {
            cmdk.classList.add('open');
            cmdk.setAttribute('aria-hidden', 'false');
            input.value = '';
            applyFilter('');
            setTimeout(function () { input.focus(); }, 50);
        }
        function close() {
            cmdk.classList.remove('open');
            cmdk.setAttribute('aria-hidden', 'true');
        }
        function applyFilter(q) {
            q = q.toLowerCase().trim();
            filtered = items.filter(function (li) {
                var label = (li.dataset.label || '') + ' ' + li.textContent.toLowerCase();
                return !q || label.toLowerCase().indexOf(q) > -1;
            });
            list.innerHTML = '';
            filtered.forEach(function (li) { list.appendChild(li); });
            selected = 0;
            highlight();
        }
        function highlight() {
            items.forEach(function (li) { li.classList.remove('selected'); });
            if (filtered[selected]) {
                filtered[selected].classList.add('selected');
                filtered[selected].scrollIntoView({ block: 'nearest' });
            }
        }

        if (trigger) trigger.addEventListener('click', open);
        document.addEventListener('keydown', function (e) {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (cmdk.classList.contains('open')) close();
                else open();
            }
            if (e.key === 'Escape' && cmdk.classList.contains('open')) close();
        });

        cmdk.addEventListener('click', function (e) {
            if (e.target.hasAttribute('data-close')) close();
        });

        input.addEventListener('input', function () {
            applyFilter(input.value);
        });

        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                selected = Math.min(selected + 1, filtered.length - 1);
                highlight();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                selected = Math.max(selected - 1, 0);
                highlight();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filtered[selected]) {
                    window.location.href = filtered[selected].dataset.href;
                }
            }
        });

        list.addEventListener('click', function (e) {
            var li = e.target.closest('li');
            if (li && li.dataset.href) window.location.href = li.dataset.href;
        });
    }

    function initTerminal() {
        var body = document.getElementById('terminalBody');
        if (!body) return;

        var lines = [
            { html: '<span class="t-out">› scanning configuration</span> <span class="t-dim">..........</span> <span class="t-ok">128 endpoints</span>', delay: 500 },
            { html: '<span class="t-out">› analyzing access matrix</span> <span class="t-dim">.......</span> <span class="t-ok">342 roles</span>', delay: 550 },
            { html: '<span class="t-out">› checking encryption layer</span> <span class="t-dim">....</span> <span class="t-ok">AES-256 ✓</span>', delay: 500 },
            { html: '<span class="t-out">› monitoring query patterns</span> <span class="t-dim">...</span> <span class="t-ok">1.2M / day</span>', delay: 600 },
            { html: '<span class="t-out">› auditing access logs</span> <span class="t-dim">.........</span> <span class="t-warn">2 anomali</span>', delay: 700 },
            { html: '<span class="t-warn">! medium · peran db_admin terlalu luas</span>', delay: 500 },
            { html: '<span class="t-crit">! critical · 1 tabel tanpa enkripsi kolom sensitif</span>', delay: 500 },
            { html: '', delay: 300 },
            { html: '<span class="t-ok">[ ✓ ] Audit selesai · 3 temuan · 1 kritis · 2 medium</span>', delay: 400 },
            { html: '<span class="tprompt">kalyx@sec</span> <span class="tpath">~</span> <span class="tcmd">_</span><span class="t-cursor"></span>', delay: 0 }
        ];

        var i = 0;
        function next() {
            if (i >= lines.length) return;
            var l = lines[i++];
            var div = document.createElement('div');
            div.className = 'tline';
            div.innerHTML = l.html;
            body.appendChild(div);
            body.scrollTop = body.scrollHeight;
            if (l.delay > 0) setTimeout(next, l.delay);
        }
        setTimeout(next, 600);
    }

    /* ---------- AUDIO ---------- */
function initAudio() {
    var btn = document.getElementById('musicControl');
    var audio = document.getElementById('backsound');
    if (!btn || !audio) return;

    var hasError = false;
    audio.addEventListener('error', function () { hasError = true; });

    // Restore state dari halaman sebelumnya
    try {
        var state = localStorage.getItem('kx-music-state');
        var time = parseFloat(localStorage.getItem('kx-music-time') || '0') || 0;
        if (state === 'playing' && time > 0) {
            audio.currentTime = time;
            var p = audio.play();
            if (p && p.then) {
                p.then(function () {
                    btn.classList.add('playing');
                }).catch(function () {});
            }
        }
    } catch (e) {}

    // Simpan posisi saat pindah halaman
    window.addEventListener('beforeunload', function () {
        try { localStorage.setItem('kx-music-time', audio.currentTime); } catch (e) {}
    });

    btn.addEventListener('click', function () {
        if (hasError) return;
        if (audio.paused) {
            var p = audio.play();
            if (p && p.then) {
                p.then(function () {
                    btn.classList.add('playing');
                    try { localStorage.setItem('kx-music-state', 'playing'); } catch (e) {}
                }).catch(function () {});
            }
        } else {
            audio.pause();
            btn.classList.remove('playing');
            try { localStorage.setItem('kx-music-state', 'paused'); } catch (e) {}
        }
    });
}

    document.addEventListener('DOMContentLoaded', function () {
        initTheme();
        initClock();
        initMenu();
        initScrollBar();
        initReveal();
        initCounters();
        initSpotlight();
        initMagnetic();
        initCommandPalette();
        initTerminal();
        initAudio();
    });
})();