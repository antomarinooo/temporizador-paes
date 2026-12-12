// ================================================================
//  notifications.js — Toast UI + Notificaciones
// ================================================================

const Notifications = (() => {
    async function requestPermission() {
        if (!("Notification" in window)) return;
        if (Notification.permission === "default") {
            await Notification.requestPermission();
        }
    }
    function sendBrowserNotification(title, body) {
        if (!("Notification" in window)) return;
        if (Notification.permission !== "granted") return;
        try {
            new Notification(title, {
                body,
                tag: "paes-timer",
                renotify: true,
            });
        } catch (e) {}
    }
    function showToast(message, type = "default", duration = CONFIG.toastDuration) {
        const container =
            document.getElementById("toast-container");
        if (!container) return;
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        const msg = document.createElement("span");
        msg.className = "toast-msg";
        msg.textContent = message;
        const close = document.createElement("button");
        close.className = "toast-close";
        close.innerHTML = "×";
        close.onclick = () => removeToast(toast);
        toast.appendChild(msg);
        toast.appendChild(close);
        container.appendChild(toast);
        setTimeout(() => removeToast(toast), duration);
    }
    function removeToast(el) {
        if (!el.parentNode) return;
        el.style.opacity = "0";
        el.style.transform = "translateY(6px)";
        el.style.transition = "180ms ease";
        setTimeout(() => el.remove(), 200);
    }
    return {
        requestPermission,
        alertMinutes(minutes, label) {
            const isUrgent = minutes <= 15;
            showToast(label, isUrgent ? "danger" : "warn");
            sendBrowserNotification(
                `PAES — ${label}`,
                `${label} para finalizar.`,
            );
        },
        sheetAlert(seconds) {
            const t =
                seconds >= 60 && seconds % 60 === 0
                    ? `${seconds / 60} min`
                    : `${seconds} seg`;
            const msg = `Quedan ${t}: ¡pasen a llenar la hoja de respuestas!`;
            showToast(msg, "danger", 20000);
            sendBrowserNotification("PAES — Hoja de respuestas", msg);
        },
        start(examName) {
            showToast(`Iniciando: ${examName}`, "default");
        },
        done(examName) {
            showToast(`¡Tiempo agotado! ${examName}`, "done");
            sendBrowserNotification(
                "PAES — ¡Tiempo!",
                `La sesión de ${examName} ha concluido.`,
            );
        },
        breakStart(minutes) {
            showToast(`Descanso: ${minutes} minutos`, "default");
        },
        paused() {
            showToast("Temporizador pausado", "default");
        },
    };
})();
