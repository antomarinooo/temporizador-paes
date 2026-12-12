// ================================================================
//  ui.js — Manipulación del DOM
// ================================================================

const UI = (() => {
    const screens = {
        setup: document.getElementById("screen-setup"),
        timer: document.getElementById("screen-timer"),
        break: document.getElementById("screen-break"),
        done: document.getElementById("screen-done"),
    };

    function showScreen(name) {
        Object.values(screens).forEach((s) =>
            s.classList.remove("active"),
        );
        if (screens[name]) screens[name].classList.add("active");
    }

    function renderExamGrid() {
        const grid = document.getElementById("exam-grid");
        grid.innerHTML = "";
        CONFIG.exams.forEach((exam) => {
            const btn = document.createElement("button");
            btn.className = "exam-btn";
            btn.dataset.examId = exam.id;
            btn.innerHTML = `<span class="exam-btn-name">${exam.name}</span><span class="exam-btn-duration">${Timer.formatMinutes(exam.minutes)}</span>`;
            btn.addEventListener("click", () => {
                State.setExam(exam);
                _syncCustomInputs(exam.minutes);
                renderExamGrid();
                updateSelectedDisplay();
                Timer.calculateSchedule();
            });
            if (
                State.selectedExam &&
                State.selectedExam.id === exam.id
            ) {
                btn.classList.add("active");
            }
            grid.appendChild(btn);
        });
    }

    function _syncCustomInputs(minutes) {
        document.getElementById("custom-hours").value = Math.floor(
            minutes / 60,
        );
        document.getElementById("custom-minutes").value =
            minutes % 60;
    }

    function updateSelectedDisplay() {
        document.getElementById("selected-value").textContent =
            Timer.formatMinutes(State.selectedMinutes);
        document.getElementById("selected-source").textContent =
            State.selectedExam
                ? State.selectedExam.name
                : "Personalizado";
    }

    function renderAlertsList(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = "";
        State.alerts.forEach((alert) => {
            const row = document.createElement("div");
            row.className = "alert-row";
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = alert.enabled;
            cb.addEventListener("change", () => {
                State.toggleAlert(alert.minutes, cb.checked);
                renderAlertsList("alerts-list");
                renderAlertsList("live-alerts-list");
            });
            const label = document.createElement("span");
            label.className = "alert-row-label";
            label.textContent = alert.label;
            const badge = document.createElement("span");
            badge.className = `alert-row-badge ${alert.removable ? "" : "badge-default"}`;
            badge.textContent = `${alert.minutes} min`;
            row.appendChild(cb);
            row.appendChild(label);
            row.appendChild(badge);
            if (alert.removable) {
                const rm = document.createElement("button");
                rm.className = "btn-remove-alert";
                rm.title = "Eliminar aviso";
                rm.innerHTML = "×";
                rm.addEventListener("click", () => {
                    State.removeAlert(alert.minutes);
                    renderAlertsList("alerts-list");
                    renderAlertsList("live-alerts-list");
                });
                row.appendChild(rm);
            }
            container.appendChild(row);
        });
        renderAlertTicks();
    }

    function renderLiveAlerts() {
        renderAlertsList("live-alerts-list");
        renderAlertTicks();
    }

    function renderAlertTicks() {
        const container = document.getElementById("t-alert-ticks");
        if (!container) return;
        container.innerHTML = "";
        const total = State.totalSeconds;
        if (!total) return;

        State.alerts.forEach((alert) => {
            const alertSec = alert.minutes * 60;
            if (!alert.enabled || alertSec >= total) return;

            // Posición desde la izquierda = % transcurrido cuando dispara el aviso
            const pct = ((total - alertSec) / total) * 100;

            const tick = document.createElement("div");
            tick.className =
                "t-tick" + (alert.fired ? " tick-fired" : "");
            tick.style.left = `${pct}%`;

            const label = document.createElement("div");
            label.className = "t-tick-label";
            label.textContent = `${alert.minutes}'`;
            tick.appendChild(label);

            container.appendChild(tick);
        });

        const sa = State.sheetAlert;
        if (sa.enabled && sa.seconds < total) {
            const tick = document.createElement("div");
            tick.className =
                "t-tick t-tick-sheet" + (sa.fired ? " tick-fired" : "");
            tick.style.left = `${((total - sa.seconds) / total) * 100}%`;
            const label = document.createElement("div");
            label.className = "t-tick-label";
            label.textContent = "Hoja";
            tick.appendChild(label);
            container.appendChild(tick);
        }
    }

    function updateClockDisplay(text) {
        // Actualizar elemento oculto para compatibilidad
        const hidden = document.getElementById("clock-display");
        if (hidden) hidden.textContent = text;

        // Parsear "hh:mm:ss" o "mm:ss"
        const parts = text.split(":").map(Number);
        let h = 0,
            m = 0,
            s = 0;
        if (parts.length === 3) {
            h = parts[0];
            m = parts[1];
            s = parts[2];
        } else {
            m = parts[0];
            s = parts[1];
        }

        const pad2 = (n) => String(n).padStart(2, "0");

        const hEl = document.getElementById("cnt-h");
        const mEl = document.getElementById("cnt-m");
        const sEl = document.getElementById("cnt-s");
        const hUnit = document.getElementById("cnt-h-unit");
        const mUnit = document.getElementById("cnt-m-unit");
        const hGroup = document.getElementById("cnt-h-group");

        if (hEl) hEl.textContent = h;
        if (mEl) mEl.textContent = h > 0 ? pad2(m) : m;
        if (sEl) sEl.textContent = pad2(s);
        if (hUnit) hUnit.textContent = h === 1 ? "hora" : "HORAS";
        if (mUnit)
            mUnit.textContent =
                m === 1 && h === 0 ? "minuto" : "MINUTOS";
        if (hGroup) hGroup.style.display = h > 0 ? "" : "none";
    }
    function updateBreakDisplay(text) {
        const bd = document.getElementById("break-display");
        bd.textContent = text;
        bd.classList.toggle("long", text.length > 5);
    }

    function updateProgress(ratio) {
        // ratio = remainingSeconds / totalSeconds
        // La barra muestra tiempo TRANSCURRIDO (crece de izquierda a derecha)
        const elapsed = 1 - ratio;
        const pct = Math.max(0, Math.min(100, elapsed * 100));

        const bar = document.getElementById("clock-progress-bar");
        if (bar) bar.style.width = `${pct}%`;

        const pctEl = document.getElementById("t-progress-pct");
        if (pctEl) pctEl.textContent = `${Math.round(pct)}%`;

        const total = State.totalSeconds || 0;
        const remainSec = Math.round(ratio * total);
        const elapsedSec = total - remainSec;

        const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
        const fmt = (s) => {
            const h = Math.floor(s / 3600);
            const m = Math.floor((s % 3600) / 60);
            const sec = s % 60;
            return h > 0
                ? `${pad(h)}:${pad(m)}:${pad(sec)}`
                : `${pad(m)}:${pad(sec)}`;
        };

        const elapsedEl = document.getElementById("t-elapsed-val");
        if (elapsedEl) elapsedEl.textContent = fmt(elapsedSec);

        const remainEl = document.getElementById("t-remain-val");
        if (remainEl) remainEl.textContent = fmt(remainSec);
    }

    function setWarnClass(remainingSeconds) {
        const container =
            document.getElementById("clock-container");
        if (!container) return;
        const mins = remainingSeconds / 60;
        container.classList.remove(
            "warn-60",
            "warn-30",
            "warn-15",
            "warn-5",
        );
        const { warn60, warn30, warn15, warn5 } =
            CONFIG.warnThresholds;
        if (mins <= warn5) container.classList.add("warn-5");
        else if (mins <= warn15) container.classList.add("warn-15");
        else if (mins <= warn30) container.classList.add("warn-30");
        else if (mins <= warn60) container.classList.add("warn-60");
    }

    function setPauseLabel(text) {
        const btn = document.getElementById("btn-pause");
        if (!btn) return;
        if (text === "Reanudar") {
            btn.innerHTML = "&#9654; Reanudar";
        } else {
            btn.innerHTML = "&#9646;&#9646; Pausar";
        }
    }

    function updateTimerExamName() {
        const name = State.selectedExam
            ? State.selectedExam.name
            : "Personalizado";
        const el = document.getElementById("timer-exam-name");
        if (el) el.textContent = name;
        const done = document.getElementById("done-exam-name");
        if (done) done.textContent = name;
    }

    function syncBreakUI() {
        const enabled =
            document.getElementById("break-enabled").checked;
        document
            .getElementById("break-config")
            .classList.toggle("enabled", enabled);
    }

    function syncTimerDetails() {
        const name = State.selectedExam
            ? State.selectedExam.name
            : "Personalizado";

        const nameEl = document.getElementById("timer-info-name");
        if (nameEl) nameEl.textContent = name;

        const durEl = document.getElementById(
            "timer-info-duration",
        );
        if (durEl)
            durEl.textContent = Timer.formatMinutes(
                State.selectedMinutes,
            );

        const schedule = Timer.calculateSchedule();
        if (schedule) {
            const startEl =
                document.getElementById("live-start-time");
            if (startEl) startEl.textContent = schedule.start;
            const endEl = document.getElementById("live-end-time");
            if (endEl) endEl.textContent = schedule.end;
            const progStart =
                document.getElementById("t-prog-start");
            if (progStart) progStart.textContent = schedule.start;
            const progEnd = document.getElementById("t-prog-end");
            if (progEnd) progEnd.textContent = schedule.end;
        }
    }

    function initDefaultTime() {
        const now = new Date();
        const h = String(now.getHours()).padStart(2, "0");
        const m = String(now.getMinutes()).padStart(2, "0");
        const input = document.getElementById("setup-start-time");
        if (input) {
            input.value = `${h}:${m}`;
            Timer.calculateSchedule();
        }
    }

    return {
        showScreen,
        renderExamGrid,
        updateSelectedDisplay,
        renderAlertsList,
        renderLiveAlerts,
        renderAlertTicks,
        updateClockDisplay,
        updateBreakDisplay,
        updateProgress,
        setWarnClass,
        setPauseLabel,
        updateTimerExamName,
        syncBreakUI,
        syncTimerDetails,
        initDefaultTime,
    };
})();
