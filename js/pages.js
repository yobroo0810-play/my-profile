/* ============================================================
   KALYX — Page-specific: employee directory, expand, search, form
   ============================================================ */

(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {

        /* EMPLOYEE EXPAND */
        var expands = document.querySelectorAll('.emp-expand');
        expands.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var body = document.getElementById(btn.dataset.target);
                if (!body) return;
                var isHidden = body.hasAttribute('hidden');
                if (isHidden) {
                    body.removeAttribute('hidden');
                    btn.setAttribute('aria-expanded', 'true');
                    var label = btn.querySelector('span');
                    if (label) label.textContent = 'Sembunyikan record';
                } else {
                    body.setAttribute('hidden', '');
                    btn.setAttribute('aria-expanded', 'false');
                    var label2 = btn.querySelector('span');
                    if (label2) label2.textContent = 'Lihat record lengkap';
                }
            });
        });

        /* EMPLOYEE DIRECTORY FILTER + SEARCH */
        var cards = document.querySelectorAll('.emp');
        var deptChips = document.querySelectorAll('.chip[data-dept]');
        var searchInput = document.getElementById('dirSearch');
        var countEl = document.getElementById('dirCount');
        var state = { dept: 'all', q: '' };

        function applyFilter() {
            var visible = 0;
            cards.forEach(function (card) {
                var matchDept = state.dept === 'all' || card.dataset.dept === state.dept;
                var matchSearch = !state.q || (card.dataset.search || '').indexOf(state.q) > -1;
                var show = matchDept && matchSearch;
                card.style.display = show ? '' : 'none';
                if (show) visible++;
            });
            if (countEl) {
                countEl.textContent = String(visible).padStart(2, '0') + ' / ' +
                    String(cards.length).padStart(2, '0');
            }
        }

        if (deptChips.length && cards.length) {
            deptChips.forEach(function (chip) {
                chip.addEventListener('click', function () {
                    deptChips.forEach(function (c) { c.classList.remove('active'); });
                    chip.classList.add('active');
                    state.dept = chip.dataset.dept;
                    applyFilter();
                });
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', function () {
                state.q = searchInput.value.toLowerCase().trim();
                applyFilter();
            });
        }

        /* INSIGHTS SEARCH */
        var isearch = document.getElementById('searchInput');
        var arts = document.querySelectorAll('.art');
        if (isearch && arts.length) {
            isearch.addEventListener('input', function () {
                var q = isearch.value.toLowerCase().trim();
                arts.forEach(function (a) {
                    var hay = (a.dataset.search || '') + ' ' + a.textContent.toLowerCase();
                    a.style.display = (!q || hay.indexOf(q) > -1) ? '' : 'none';
                });
            });
        }

        /* CONTACT FORM */
        var form = document.getElementById('contactForm');
        if (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var s = document.getElementById('formStatus');
                if (!s) return;
                s.textContent = 'Permintaan diterima. Tim kami akan menghubungi dalam 1×24 jam kerja.';
                form.reset();
                setTimeout(function () { s.textContent = ''; }, 8000);
            });
        }

    });
})();