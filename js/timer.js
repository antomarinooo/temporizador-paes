// ================================================================
//  timer.js — Motor del temporizador
// ================================================================

const Timer = (() => {
    function pad(n) {
        return String(n).padStart(2, "0");
    }
    function formatSeconds(sec) {
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
        return `${pad(m)}:${pad(s)}`;
    }
    function formatMinutes(minutes) {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        if (h > 0 && m > 0) return `${h}h ${m}min`;
        if (h > 0) return `${h}h`;
        return `${m}min`;
    }

    function start() {
        State.resetFiredAlerts();
        _startRealtimeClock();
        _lockScreen();
        const target = _scheduledTarget();
        if (target && target - Date.now() > 30000)
            _startWait(target);
        else _afterWait();
    }

    // Hora de inicio programada (hoy), solo si está en el futuro
    function _scheduledTarget() {
        const v = document.getElementById("setup-start-time").value;
        if (!v) return null;
        const [h, m] = v.split(":").map(Number);
        const d = new Date();
        d.setHours(h, m, 0, 0);
        return d.getTime();
    }

    function _setBreakLabels(kind) {
        const b = document.getElementById("break-badge");
        const t = document.getElementById("break-hint");
        const k = document.getElementById("btn-skip-break");
        if (kind === "wait") {
            b.innerHTML = "&#9673; Inicio programado";
            const tg = new Date(State._waitTarget);
            t.textContent = `El ensayo comenzará solo a las ${pad(tg.getHours())}:${pad(tg.getMinutes())}.`;
            k.innerHTML = "Iniciar ahora &rarr;";
        } else {
            b.innerHTML = "&#9673; Descanso";
            t.textContent =
                "El ensayo comenzará automáticamente al terminar este período.";
            k.innerHTML = "Omitir e iniciar ensayo &rarr;";
        }
    }

    function _startWait(target) {
        State.phase = "wait";
        State._waitTarget = target;
        _setBreakLabels("wait");
        UI.showScreen("break");
        _clearInterval();
        _tickWait();
        State._intervalId = setInterval(_tickWait, 250);
    }

    function _tickWait() {
        const rem = Math.ceil((State._waitTarget - Date.now()) / 1000);
        UI.updateBreakDisplay(formatSeconds(Math.max(0, rem)));
        if (rem <= 0) {
            _clearInterval();
            _afterWait();
        }
    }

    function _afterWait() {
        if (State.breakEnabled && State.breakMinutes > 0)
            _startBreak();
        else _startExam();
    }

    function _setStartNow() {
        const n = new Date();
        document.getElementById("setup-start-time").value =
            `${pad(n.getHours())}:${pad(n.getMinutes())}`;
    }

    function _refreshEnd() {
        const speed = State.testMode ? 60 : 1;
        const e = new Date(
            Date.now() + (State.remainingSeconds * 1000) / speed,
        );
        const t = `${pad(e.getHours())}:${pad(e.getMinutes())}`;
        ["live-end-time", "t-prog-end"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.textContent = t;
        });
    }

    // Mantener pantalla encendida durante el ensayo
    let _wakeLock = null;
    async function _lockScreen() {
        try {
            if ("wakeLock" in navigator && !_wakeLock) {
                _wakeLock = await navigator.wakeLock.request("screen");
                _wakeLock.addEventListener("release", () => {
                    _wakeLock = null;
                });
            }
        } catch (e) {}
    }
    function _unlockScreen() {
        if (_wakeLock) {
            _wakeLock.release().catch(() => {});
            _wakeLock = null;
        }
    }
    document.addEventListener("visibilitychange", () => {
        if (
            document.visibilityState === "visible" &&
            ["wait", "break", "running", "paused"].includes(
                State.phase,
            )
        )
            _lockScreen();
    });

    function _startBreak() {
        State.phase = "break";
        _setBreakLabels("break");
        State.breakTotalSeconds = State.breakMinutes * 60;
        State.breakRemainingSeconds = State.breakTotalSeconds;
        UI.showScreen("break");
        UI.updateBreakDisplay(
            formatSeconds(State.breakRemainingSeconds),
        );
        Notifications.breakStart(State.breakMinutes);
        _clearInterval();
        State._lastTs = Date.now();
        State._intervalId = setInterval(_tickBreak, 250);
    }

    function _tickBreak() {
        const now = Date.now();
        const speed = State.testMode ? 60 : 1;
        State.breakRemainingSeconds -=
            ((now - State._lastTs) / 1000) * speed;
        State._lastTs = now;
        if (State.breakRemainingSeconds < 0)
            State.breakRemainingSeconds = 0;
        UI.updateBreakDisplay(
            formatSeconds(Math.ceil(State.breakRemainingSeconds)),
        );
        if (State.breakRemainingSeconds <= 0) {
            _clearInterval();
            _startExam();
        }
    }

    function skipBreak() {
        _clearInterval();
        if (State.phase === "wait") _afterWait();
        else _startExam();
    }

    function _startExam() {
        State.phase = "running";
        State.totalSeconds = State.selectedMinutes * 60;
        State.remainingSeconds = State.totalSeconds;

        _setStartNow();
        State._lastShown = -1;
        const _cc = document.getElementById("clock-container");
        if (_cc) _cc.classList.remove("paused");
        UI.setPauseLabel("Pausar");

        UI.showScreen("timer");
        UI.updateClockDisplay(
            formatSeconds(State.remainingSeconds),
        );
        UI.updateProgress(1);
        UI.setWarnClass(State.remainingSeconds);
        UI.renderLiveAlerts();
        UI.syncTimerDetails();
        _refreshEnd();

        const examName = State.selectedExam
            ? State.selectedExam.name
            : "Personalizado";
        Notifications.start(examName);
        Sound.start();
        _clearInterval();
        State._lastTs = Date.now();
        State._intervalId = setInterval(_tickExam, 250);
    }

    function _tickExam() {
        if (State.phase !== "running") return;

        const now = Date.now();
        const speed = State.testMode ? 60 : 1;
        State.remainingSeconds -=
            ((now - State._lastTs) / 1000) * speed;
        State._lastTs = now;
        if (State.remainingSeconds < 0) State.remainingSeconds = 0;

        const remaining = Math.ceil(State.remainingSeconds);
        if (remaining !== State._lastShown) {
            State._lastShown = remaining;
            document.title = `${formatSeconds(remaining)} · Temporizador PAES`;
            UI.updateClockDisplay(formatSeconds(remaining));
            UI.updateProgress(remaining / State.totalSeconds);
            UI.setWarnClass(remaining);
        }
        _checkAlerts(remaining);
        _checkSheetAlert(remaining);

        if (State.remainingSeconds <= 0) {
            _clearInterval();
            if (State._clockIntervalId)
                clearInterval(State._clockIntervalId);
            State.phase = "done";
            const examName = State.selectedExam
                ? State.selectedExam.name
                : "Personalizado";
            Sound.done();
            Notifications.done(examName);
            _unlockScreen();
            document.title = "Temporizador PAES";
            setTimeout(() => {
                if (State.phase === "done") UI.showScreen("done");
            }, 800);
        }
    }

    function _checkAlerts(remainingSeconds) {
        State.alerts.forEach((alert) => {
            if (alert.fired) return;
            const threshold = alert.minutes * 60;
            if (remainingSeconds > threshold) return;
            alert.fired = true;
            // Desactivado o más largo que la prueba: marcar sin avisar
            if (!alert.enabled || threshold >= State.totalSeconds) {
                UI.renderAlertTicks();
                return;
            }
            {
                UI.renderAlertTicks();
                alert.minutes <= 15
                    ? Sound.urgentAlert()
                    : Sound.alert();
                Notifications.alertMinutes(
                    alert.minutes,
                    alert.label,
                );
            }
        });
    }

    function _checkSheetAlert(remainingSeconds) {
        const sa = State.sheetAlert;
        if (!sa.enabled || sa.fired) return;
        if (remainingSeconds > sa.seconds) return;
        sa.fired = true;
        if (sa.seconds >= State.totalSeconds) return;
        UI.renderAlertTicks();
        Sound.urgentAlert();
        Notifications.sheetAlert(sa.seconds);
    }

    function togglePause() {
        const cc = document.getElementById("clock-container");
        if (State.phase === "running") {
            State.phase = "paused";
            _clearInterval();
            UI.setPauseLabel("Reanudar");
            Notifications.paused();
            if (cc) cc.classList.add("paused");
        } else if (State.phase === "paused") {
            State.phase = "running";
            State._lastTs = Date.now();
            State._intervalId = setInterval(_tickExam, 250);
            UI.setPauseLabel("Pausar");
            if (cc) cc.classList.remove("paused");
            _refreshEnd();
        }
    }

    function reset() {
        _clearInterval();
        State.phase = "running";
        State.remainingSeconds = State.totalSeconds;
        State.resetFiredAlerts();
        UI.setPauseLabel("Pausar");
        const cc = document.getElementById("clock-container");
        if (cc) cc.classList.remove("paused");
        UI.updateClockDisplay(
            formatSeconds(State.remainingSeconds),
        );
        UI.updateProgress(1);
        UI.setWarnClass(State.remainingSeconds);
        UI.renderAlertTicks();
        _setStartNow();
        UI.syncTimerDetails();
        _refreshEnd();
        State._lastShown = -1;
        State._lastTs = Date.now();
        State._intervalId = setInterval(_tickExam, 250);
    }

    function _clearInterval() {
        if (State._intervalId) {
            clearInterval(State._intervalId);
            State._intervalId = null;
        }
    }

    function _startRealtimeClock() {
        if (State._clockIntervalId)
            clearInterval(State._clockIntervalId);
        const upd = () => {
            const now = new Date();
            const el = document.getElementById("live-clock");
            if (el)
                el.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
        };
        upd();
        State._clockIntervalId = setInterval(upd, 1000);
    }

    function stop() {
        _clearInterval();
        if (State._clockIntervalId)
            clearInterval(State._clockIntervalId);
        State.phase = "idle";
        _unlockScreen();
        document.title = "Temporizador PAES";
        const cc = document.getElementById("clock-container");
        if (cc) cc.classList.remove("paused");
        UI.setPauseLabel("Pausar");
    }

    function calculateSchedule() {
        const startInput =
            document.getElementById("setup-start-time").value;
        if (!startInput) return;

        const [h, m] = startInput.split(":").map(Number);
        const duration = State.selectedMinutes;

        const endDate = new Date();
        endDate.setHours(h, m, 0, 0);
        endDate.setMinutes(endDate.getMinutes() + duration);

        const endStr = `${pad(endDate.getHours())}:${pad(endDate.getMinutes())}`;
        document.getElementById("setup-end-time").textContent =
            endStr;

        return { start: startInput, end: endStr };
    }

    return {
        start,
        skipBreak,
        togglePause,
        reset,
        stop,
        formatMinutes,
        calculateSchedule,
    };
})();
