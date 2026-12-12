// ================================================================
//  config.js — Configuración estática del temporizador PAES
// ================================================================

const CONFIG = {
    exams: [
        {
            id: "lectora",
            name: "Competencia Lectora",
            shortName: "Lectora",
            minutes: 150,
        },
        {
            id: "m1",
            name: "Matemática M1",
            shortName: "Mat. M1",
            minutes: 140,
        },
        {
            id: "m2",
            name: "Matemática M2",
            shortName: "Mat. M2",
            minutes: 140,
        },
        {
            id: "ciencias",
            name: "Ciencias",
            shortName: "Ciencias",
            minutes: 160,
        },
        {
            id: "historia",
            name: "Historia y Cs. Sociales",
            shortName: "Historia",
            minutes: 120,
        },
    ],
    defaultAlerts: [
        { minutes: 60, label: "1 hora restante", removable: false },
        {
            minutes: 30,
            label: "30 minutos restantes",
            removable: false,
        },
        {
            minutes: 15,
            label: "15 minutos restantes",
            removable: false,
        },
    ],
    defaultBreakMinutes: 10,
    toastDuration: 6000,
    warnThresholds: {
        warn60: 60,
        warn30: 30,
        warn15: 15,
        warn5: 5,
    },
};
