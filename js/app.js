// ================================================================
//  app.js — Event listeners
// ================================================================

// Diálogo de confirmación propio (confirm() está bloqueado en iframes y algunos navegadores)
function askConfirm(message, okText, onOk) {
    const modal = document.getElementById("modal");
    const ok = document.getElementById("modal-ok");
    const cancel = document.getElementById("modal-cancel");
    document.getElementById("modal-msg").textContent = message;
    ok.textContent = okText || "Aceptar";
    modal.hidden = false;
    const close = () => {
        modal.hidden = true;
        ok.onclick = cancel.onclick = modal.onclick = null;
        document.removeEventListener("keydown", onKey, true);
    };
    const onKey = (e) => {
        if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey, true);
    ok.onclick = () => {
        close();
        onOk();
    };
    cancel.onclick = close;
    modal.onclick = (e) => {
        if (e.target === modal) close();
    };
    cancel.focus();
}

document.addEventListener("DOMContentLoaded", () => {
    State.initAlerts();
    State.setExam(CONFIG.exams[0]);
                    UI.renderExamGrid();
    UI.updateSelectedDisplay();
    UI.renderAlertsList("alerts-list");
    UI.initDefaultTime();
    UI.showScreen("setup");

    document
        .getElementById("btn-use-custom")
        .addEventListener("click", () => {
            const h =
                parseInt(
                    document.getElementById("custom-hours").value,
                    10,
                ) || 0;
            const m =
                parseInt(
                    document.getElementById("custom-minutes").value,
                    10,
                ) || 0;
            if (h === 0 && m === 0) return;
            const hh = Math.min(9, Math.max(0, h));
            const mm = Math.min(59, Math.max(0, m));
            document.getElementById("custom-hours").value = hh;
            document.getElementById("custom-minutes").value = mm;
            State.setCustomMinutes(hh, mm);
            UI.renderExamGrid();
            UI.updateSelectedDisplay();
            Timer.calculateSchedule();
        });

    ["custom-hours", "custom-minutes"].forEach((id) => {
        document
            .getElementById(id)
            .addEventListener("change", () =>
                document.getElementById("btn-use-custom").click(),
            );
    });

    document
        .getElementById("setup-start-time")
        .addEventListener("input", () => {
            Timer.calculateSchedule();
        });

    document
        .getElementById("btn-add-alert")
        .addEventListener("click", () => {
            const input =
                document.getElementById("new-alert-minutes");
            const mins = parseInt(input.value, 10);
            if (!mins || mins < 1) return;
            if (State.addAlert(mins)) {
                UI.renderAlertsList("alerts-list");
                UI.renderAlertsList("live-alerts-list");
                input.value = "";
            }
        });

    document
        .getElementById("new-alert-minutes")
        .addEventListener("keydown", (e) => {
            if (e.key === "Enter")
                document.getElementById("btn-add-alert").click();
        });

    document
        .getElementById("break-enabled")
        .addEventListener("change", () => {
            State.breakEnabled =
                document.getElementById("break-enabled").checked;
            UI.syncBreakUI();
        });

    document
        .getElementById("break-minutes")
        .addEventListener("change", () => {
            State.breakMinutes =
                parseInt(
                    document.getElementById("break-minutes").value,
                    10,
                ) || CONFIG.defaultBreakMinutes;
        });

    document
        .getElementById("test-mode-toggle")
        .addEventListener("change", (e) => {
            State.testMode = e.target.checked;
        });

    const sheetOn = document.getElementById("sheet-alert-enabled");
    const sheetSec = document.getElementById("sheet-alert-seconds");
    const syncSheet = () => {
        const v = Math.min(7200, Math.max(10, parseInt(sheetSec.value, 10) || 300));
        State.sheetAlert.enabled = sheetOn.checked;
        State.sheetAlert.seconds = v;
        document.getElementById("sheet-alert-config").classList.toggle("enabled", sheetOn.checked);
        document.getElementById("sheet-alert-eq").textContent =
            v >= 60 ? `= ${Math.floor(v / 60)} min${v % 60 ? " " + (v % 60) + " seg" : ""}` : "";
    };
    sheetOn.addEventListener("change", syncSheet);
    sheetSec.addEventListener("input", syncSheet);
    sheetSec.addEventListener("change", () => {
        syncSheet();
        sheetSec.value = State.sheetAlert.seconds;
    });
    syncSheet();

    document
        .getElementById("btn-start")
        .addEventListener("click", () => {
            syncSheet();
            if (State.selectedMinutes <= 0) return;
            State.breakMinutes =
                parseInt(
                    document.getElementById("break-minutes").value,
                    10,
                ) || CONFIG.defaultBreakMinutes;
            UI.updateTimerExamName();
            Sound.unlock();
            Notifications.requestPermission();
            Timer.start();
        });

    document
        .getElementById("btn-fullscreen-setup")
        .addEventListener("click", toggleFullscreen);

    document
        .getElementById("btn-pause")
        .addEventListener("click", () => Timer.togglePause());

    document
        .getElementById("btn-reset")
        .addEventListener("click", () => {
            askConfirm(
                "¿Reiniciar el temporizador desde el inicio?",
                "Sí, reiniciar",
                () => Timer.reset(),
            );
        });

    document
        .getElementById("btn-back")
        .addEventListener("click", () => {
            askConfirm(
                "¿Finalizar el temporizador actual?",
                "Sí, finalizar",
                () => {
                    Timer.stop();
                    document
                        .getElementById("alerts-drawer")
                        .classList.remove("open");
                    UI.showScreen("setup");
                    UI.initDefaultTime();
                },
            );
        });

    document
        .getElementById("btn-alerts-toggle")
        .addEventListener("click", () =>
            document
                .getElementById("alerts-drawer")
                .classList.toggle("open"),
        );
    document
        .getElementById("btn-alerts-close")
        .addEventListener("click", () =>
            document
                .getElementById("alerts-drawer")
                .classList.remove("open"),
        );

    document
        .getElementById("btn-fullscreen")
        .addEventListener("click", toggleFullscreen);

    document
        .getElementById("btn-live-add-alert")
        .addEventListener("click", () => {
            const input = document.getElementById(
                "live-new-alert-minutes",
            );
            const mins = parseInt(input.value, 10);
            if (!mins || mins < 1) return;
            if (State.addAlert(mins)) {
                UI.renderAlertsList("alerts-list");
                UI.renderAlertsList("live-alerts-list");
                input.value = "";
            }
        });

    document
        .getElementById("live-new-alert-minutes")
        .addEventListener("keydown", (e) => {
            if (e.key === "Enter")
                document
                    .getElementById("btn-live-add-alert")
                    .click();
        });

    document
        .getElementById("btn-skip-break")
        .addEventListener("click", () => Timer.skipBreak());

    document
        .getElementById("btn-cancel-break")
        .addEventListener("click", () => {
            Timer.stop();
            UI.showScreen("setup");
            UI.initDefaultTime();
        });

    document
        .getElementById("btn-new")
        .addEventListener("click", () => {
            State.resetFiredAlerts();
            UI.showScreen("setup");
            UI.renderAlertsList("alerts-list");
            UI.initDefaultTime();
        });

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement
                .requestFullscreen()
                .catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    }

    document.querySelectorAll("button").forEach((b) =>
        b.addEventListener("click", () => b.blur()),
    );

    document.addEventListener("keydown", (e) => {
        if (!document.getElementById("modal").hidden) return;
        if (
            e.code === "Space" &&
            State.phase !== "idle" &&
            e.target.tagName !== "INPUT" &&
            e.target.tagName !== "BUTTON"
        ) {
            const active = document.querySelector(".screen.active");
            if (active && active.id === "screen-timer") {
                e.preventDefault();
                Timer.togglePause();
            }
        }
        if (e.code === "KeyF" && e.target.tagName !== "INPUT")
            toggleFullscreen();
    });
});
