// ================================================================
//  state.js — Estado global de la aplicación
// ================================================================

const State = {
    selectedExam: null,
    selectedMinutes: 150,
    alerts: [],
    breakEnabled: false,
    breakMinutes: 10,
    phase: "idle",
    totalSeconds: 0,
    remainingSeconds: 0,
    breakTotalSeconds: 0,
    breakRemainingSeconds: 0,
    testMode: false,
    sheetAlert: { enabled: false, seconds: 300, fired: false },
    _intervalId: null,
    _clockIntervalId: null,

    setExam(exam) {
        this.selectedExam = exam;
        this.selectedMinutes = exam.minutes;
    },

    setCustomMinutes(h, m) {
        this.selectedExam = null;
        this.selectedMinutes = h * 60 + m;
    },

    initAlerts() {
        this.alerts = CONFIG.defaultAlerts.map((a) => ({
            ...a,
            fired: false,
            enabled: true,
        }));
    },

    addAlert(minutes) {
        const exists = this.alerts.find(
            (a) => a.minutes === minutes,
        );
        if (exists) return false;
        const passed =
            this.phase === "running" || this.phase === "paused"
                ? this.remainingSeconds <= minutes * 60
                : false;
        this.alerts.push({
            minutes,
            label: `${minutes} minuto${minutes !== 1 ? "s" : ""} restante${minutes !== 1 ? "s" : ""}`,
            removable: true,
            fired: passed,
            enabled: true,
        });
        this.alerts.sort((a, b) => b.minutes - a.minutes);
        return true;
    },

    removeAlert(minutes) {
        this.alerts = this.alerts.filter(
            (a) => a.minutes !== minutes,
        );
    },

    toggleAlert(minutes, enabled) {
        const a = this.alerts.find((a) => a.minutes === minutes);
        if (a) a.enabled = enabled;
    },

    resetFiredAlerts() {
        this.sheetAlert.fired = false;
        this.alerts.forEach((a) => {
            a.fired = false;
        });
    },
};
