// ================================================================
//  sound.js — Sonidos mediante Web Audio API
// ================================================================

const Sound = (() => {
    let ctx = null;
    function getCtx() {
        if (!ctx)
            ctx = new (
                window.AudioContext || window.webkitAudioContext
            )();
        return ctx;
    }
    function unlock() {
        try {
            const ac = getCtx();
            if (ac.state === "suspended") ac.resume();
        } catch (e) {}
    }
    function beep(freq = 880, duration = 0.3, volume = 0.3) {
        try {
            const ac = getCtx();
            if (ac.state === "suspended") ac.resume();
            const osc = ac.createOscillator();
            const gain = ac.createGain();
            osc.connect(gain);
            gain.connect(ac.destination);
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, ac.currentTime);
            gain.gain.setValueAtTime(volume, ac.currentTime);
            gain.gain.exponentialRampToValueAtTime(
                0.001,
                ac.currentTime + duration,
            );
            osc.start(ac.currentTime);
            osc.stop(ac.currentTime + duration);
        } catch (e) {
            console.warn("Sound:", e);
        }
    }
    return {
        unlock,
        alert() {
            beep(660, 0.25, 0.28);
            setTimeout(() => beep(660, 0.25, 0.28), 320);
        },
        urgentAlert() {
            beep(820, 0.18, 0.3);
            setTimeout(() => beep(820, 0.18, 0.3), 220);
            setTimeout(() => beep(820, 0.18, 0.3), 440);
        },
        done() {
            beep(523, 0.35, 0.3);
            setTimeout(() => beep(659, 0.35, 0.3), 380);
            setTimeout(() => beep(784, 0.5, 0.3), 760);
        },
        start() {
            beep(523, 0.2, 0.2);
            setTimeout(() => beep(659, 0.2, 0.2), 220);
        },
    };
})();
