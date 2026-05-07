/**
 * Daems shared DatePicker — themed calendar popover.
 *
 * Reusable across sites/pages. Anchor it to any trigger element.
 *
 * Usage:
 *   window.DaemsDatePicker.open(triggerEl, {
 *     initial: '2026-04-26',          // optional, '' for none
 *     onSelect: function (ymd) { ... } // ymd = 'Y-m-d' | null (Clear)
 *   });
 *
 * Pairs with: /shared/date-picker/date-picker.css (must be loaded too).
 *
 * Self-contained: no external deps, no localStorage, no fetch. The
 * caller decides what to do with the picked date string.
 */
(function (global) {
    'use strict';

    if (global.DaemsDatePicker) return; // idempotent

    var WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']; // Mon-first
    var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];

    function pad2(n) { return String(n).padStart(2, '0'); }

    var picker = null;          // built once, reused
    var triggerRef = null;      // last trigger for reposition + focus restore

    function open(triggerEl, opts) {
        opts = opts || {};
        triggerRef = triggerEl;
        if (picker === null) {
            picker = build();
            document.body.appendChild(picker.backdrop);
        }
        var initialYMD = opts.initial || '';
        var d = /^\d{4}-\d{2}-\d{2}$/.test(initialYMD)
            ? new Date(initialYMD + 'T00:00:00')
            : new Date();
        picker.state.viewYear  = d.getFullYear();
        picker.state.viewMonth = d.getMonth();
        picker.state.selected  = /^\d{4}-\d{2}-\d{2}$/.test(initialYMD) ? initialYMD : null;
        picker.state.mode      = 'days';
        picker.state.onSelect  = typeof opts.onSelect === 'function' ? opts.onSelect : null;
        picker.render();
        picker.backdrop.hidden = false;
        requestAnimationFrame(function () { picker.position(triggerRef); });
        document.addEventListener('keydown', picker.handleEsc);
        window.addEventListener('resize', picker.reposition);
        window.addEventListener('scroll',  picker.reposition, true);
    }

    function close() {
        if (!picker) return;
        picker.backdrop.hidden = true;
        document.removeEventListener('keydown', picker.handleEsc);
        window.removeEventListener('resize', picker.reposition);
        window.removeEventListener('scroll',  picker.reposition, true);
        if (triggerRef && typeof triggerRef.focus === 'function') triggerRef.focus();
    }

    function build() {
        var state = { viewYear: 2026, viewMonth: 0, selected: null, mode: 'days', onSelect: null };

        var backdrop = document.createElement('div');
        backdrop.className = 'date-picker-backdrop';
        backdrop.hidden = true;
        backdrop.addEventListener('click', function (e) {
            if (e.target === backdrop) close();
        });

        var modal = document.createElement('div');
        modal.className = 'date-picker';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Select date');
        modal.addEventListener('click', function (e) { e.stopPropagation(); });
        backdrop.appendChild(modal);

        var head = document.createElement('div');
        head.className = 'date-picker__head';
        var prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'date-picker__nav';
        prevBtn.setAttribute('aria-label', 'Previous month');
        prevBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>';
        var titleBtn = document.createElement('button');
        titleBtn.type = 'button';
        titleBtn.className = 'date-picker__title';
        var nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'date-picker__nav';
        nextBtn.setAttribute('aria-label', 'Next month');
        nextBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>';
        head.appendChild(prevBtn);
        head.appendChild(titleBtn);
        head.appendChild(nextBtn);
        modal.appendChild(head);

        prevBtn.addEventListener('click', function () { shiftMonth(-1); });
        nextBtn.addEventListener('click', function () { shiftMonth(1); });
        titleBtn.addEventListener('click', function () {
            state.mode = state.mode === 'years' ? 'days' : 'years';
            render();
        });

        var weekdays = document.createElement('div');
        weekdays.className = 'date-picker__weekdays';
        WEEKDAYS.forEach(function (w) {
            var c = document.createElement('div');
            c.className = 'date-picker__weekday';
            c.textContent = w;
            weekdays.appendChild(c);
        });
        modal.appendChild(weekdays);

        var grid = document.createElement('div');
        grid.className = 'date-picker__grid';
        modal.appendChild(grid);

        var years = document.createElement('div');
        years.className = 'date-picker__years';
        years.style.display = 'none';
        modal.appendChild(years);

        var foot = document.createElement('div');
        foot.className = 'date-picker__foot';
        var clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'btn btn--ghost btn--sm';
        clearBtn.textContent = 'Clear';
        clearBtn.addEventListener('click', function () {
            if (typeof state.onSelect === 'function') state.onSelect(null);
            close();
        });
        var todayBtn = document.createElement('button');
        todayBtn.type = 'button';
        todayBtn.className = 'btn btn--outline btn--sm';
        todayBtn.textContent = 'Today';
        todayBtn.addEventListener('click', function () {
            var t = new Date();
            state.viewYear  = t.getFullYear();
            state.viewMonth = t.getMonth();
            state.mode = 'days';
            pickDay(t.getFullYear(), t.getMonth(), t.getDate());
        });
        foot.appendChild(clearBtn);
        foot.appendChild(todayBtn);
        modal.appendChild(foot);

        function shiftMonth(delta) {
            var m = state.viewMonth + delta;
            var y = state.viewYear;
            while (m < 0)  { m += 12; y -= 1; }
            while (m > 11) { m -= 12; y += 1; }
            state.viewMonth = m;
            state.viewYear  = y;
            render();
        }

        function pickDay(y, m, d) {
            var ymd = y + '-' + pad2(m + 1) + '-' + pad2(d);
            state.selected = ymd;
            if (typeof state.onSelect === 'function') state.onSelect(ymd);
            close();
        }

        function render() {
            titleBtn.textContent = MONTH_NAMES[state.viewMonth] + ' ' + state.viewYear;
            if (state.mode === 'years') {
                grid.style.display     = 'none';
                weekdays.style.display = 'none';
                years.style.display    = '';
                renderYears();
                return;
            }
            grid.style.display     = '';
            weekdays.style.display = '';
            years.style.display    = 'none';
            renderDays();
        }

        function renderDays() {
            grid.innerHTML = '';
            var first   = new Date(state.viewYear, state.viewMonth, 1);
            var leading = (first.getDay() + 6) % 7;     // Mon-first index
            var daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
            var prevDays    = new Date(state.viewYear, state.viewMonth, 0).getDate();
            var todayObj    = new Date();
            var todayYMD    = todayObj.getFullYear() + '-' + pad2(todayObj.getMonth() + 1) + '-' + pad2(todayObj.getDate());

            for (var i = leading - 1; i >= 0; i--) {
                addDayBtn(prevDays - i, true,
                    state.viewMonth === 0 ? state.viewYear - 1 : state.viewYear,
                    state.viewMonth === 0 ? 11 : state.viewMonth - 1);
            }
            for (var d = 1; d <= daysInMonth; d++) {
                var ymd = state.viewYear + '-' + pad2(state.viewMonth + 1) + '-' + pad2(d);
                addDayBtn(d, false, state.viewYear, state.viewMonth, state.selected === ymd, todayYMD === ymd);
            }
            var total = leading + daysInMonth;
            var trailing = (7 - (total % 7)) % 7;
            for (var t = 1; t <= trailing; t++) {
                addDayBtn(t, true,
                    state.viewMonth === 11 ? state.viewYear + 1 : state.viewYear,
                    state.viewMonth === 11 ? 0 : state.viewMonth + 1);
            }

            function addDayBtn(num, isOutMonth, y, m, isSel, isTd) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'date-picker__day' +
                    (isOutMonth ? ' date-picker__day--out'      : '') +
                    (isSel      ? ' date-picker__day--selected' : '') +
                    (isTd       ? ' date-picker__day--today'    : '');
                b.textContent = num;
                b.addEventListener('click', function () { pickDay(y, m, num); });
                grid.appendChild(b);
            }
        }

        function renderYears() {
            years.innerHTML = '';
            var thisYear = new Date().getFullYear();
            for (var y = thisYear - 30; y <= thisYear + 30; y++) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'date-picker__year' + (y === state.viewYear ? ' date-picker__year--selected' : '');
                b.textContent = y;
                (function (yr) {
                    b.addEventListener('click', function () {
                        state.viewYear = yr;
                        state.mode = 'days';
                        render();
                    });
                })(y);
                years.appendChild(b);
                if (y === state.viewYear) {
                    setTimeout(function () { b.scrollIntoView({ block: 'center' }); }, 0);
                }
            }
        }

        function position(triggerEl) {
            if (!triggerEl) return;
            var rect = triggerEl.getBoundingClientRect();
            var modalW = modal.offsetWidth  || 304;
            var modalH = modal.offsetHeight || 380;
            var gap = 8;
            var top  = rect.top  - modalH - gap;
            var left = rect.left;
            if (top  < 8) top  = rect.bottom + gap;
            if (left < 8) left = 8;
            if (left + modalW > window.innerWidth - 8) {
                left = window.innerWidth - modalW - 8;
            }
            if (top + modalH > window.innerHeight - 8) {
                top = window.innerHeight - modalH - 8;
            }
            modal.style.top  = top  + 'px';
            modal.style.left = left + 'px';
        }
        function reposition() { position(triggerRef); }

        function handleEsc(e) {
            if (e.key === 'Escape') {
                e.preventDefault();
                close();
            }
        }

        return {
            backdrop:   backdrop,
            state:      state,
            render:     render,
            position:   position,
            reposition: reposition,
            handleEsc:  handleEsc,
        };
    }

    global.DaemsDatePicker = { open: open, close: close };
}(window));
