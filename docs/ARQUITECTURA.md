# Arquitectura

Aplicación 100 % cliente en HTML, CSS y JavaScript puro (sin frameworks ni
paso de build). No guarda ni envía datos: todo ocurre en el navegador.

## Estructura

```
temporizador-paes/
├── index.html            # Estructura de las 4 pantallas y carga de scripts
├── css/
│   └── styles.css        # Estilos y variables de color (:root)
├── js/
│   ├── config.js         # Pruebas, duraciones, avisos por defecto, umbrales de color
│   ├── state.js          # Objeto State: configuración y fase actual
│   ├── sound.js          # Pitidos con Web Audio API
│   ├── notifications.js  # Toasts en pantalla y notificaciones del navegador
│   ├── timer.js          # Motor: espera, descanso, ensayo, pausa, reinicio
│   ├── ui.js             # Manipulación del DOM (pantallas, cuenta regresiva, barra)
│   ├── guia.js           # Guía ilustrada para llenar la hoja de respuestas (RUT)
│   └── app.js            # Diálogo de confirmación y listeners de eventos
├── docs/ARQUITECTURA.md
├── .github/workflows/deploy-pages.yml
└── README.md, LICENSE, package.json, .gitignore, .nojekyll
```

## Orden de carga

Los scripts son clásicos (no módulos) y comparten el ámbito global, por eso
`index.html` los carga en este orden:

`config → state → sound → notifications → timer → ui → guia → app`

Esto permite abrir `index.html` con doble clic (`file://`) sin servidor.

## Pantallas

| ID | Fase (`State.phase`) | Descripción |
|---|---|---|
| `screen-setup` | `idle` | Configuración: prueba, horario, avisos, descanso |
| `screen-break` | `wait` / `break` | Cuenta atrás del inicio programado o del descanso previo |
| `screen-timer` | `running` / `paused` | Cuenta regresiva principal |
| `screen-done` | `done` | Tiempo agotado |

## Flujo

1. **Setup:** se elige la prueba (o duración personalizada), hora de inicio, avisos y descanso.
2. **Inicio:** si la hora de inicio es futura (más de 30 s) → fase `wait`; si hay descanso → `break`; luego `running`.
3. **Ensayo:** un `setInterval` de 250 ms descuenta el tiempo real transcurrido (no cuenta ticks), por lo que no se desfasa si la pestaña se ralentiza.
4. **Avisos:** al cruzar cada umbral suena un pitido, aparece un aviso grande y se envía una notificación del navegador.
5. **Fin:** suena una melodía, se libera el bloqueo de pantalla y se muestra la pantalla final.

## Personalización

- **Pruebas y duraciones:** editar `CONFIG.exams` en `js/config.js`.
- **Avisos por defecto:** `CONFIG.defaultAlerts`.
- **Umbrales de color (azul/ámbar/rojo):** `CONFIG.warnThresholds`.
- **Paleta:** variables CSS en `:root` de `css/styles.css`.
