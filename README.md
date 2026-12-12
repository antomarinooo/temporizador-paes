# Temporizador PAES

Temporizador para **simular ensayos de la PAES** en sala: cuenta regresiva
grande y legible, avisos de tiempo restante, descanso previo, inicio
programado y una guía para llenar la hoja de respuestas.

> Funciona 100 % en el navegador, sin instalar nada y sin enviar datos a ningún servidor.

**Demo:** `https://TU-USUARIO.github.io/temporizador-paes/` *(ver [Publicar en GitHub Pages](#publicar-en-github-pages))*

---

## Contenido

- [Características](#características)
- [Uso rápido](#uso-rápido)
- [Atajos de teclado](#atajos-de-teclado)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Personalización](#personalización)
- [Publicar en GitHub Pages](#publicar-en-github-pages)
- [Notas técnicas](#notas-técnicas)
- [Licencia](#licencia)

## Características

- **Pruebas preconfiguradas:** Competencia Lectora (2 h 30), Matemática M1 (2 h 20), Matemática M2 (2 h 20), Ciencias (2 h 40) e Historia y Cs. Sociales (2 h). También admite una duración personalizada.
- **Horario:** hora de inicio y término estimado. Si la hora de inicio es futura, el ensayo espera y parte solo.
- **Avisos de tiempo restante:** por defecto a 60, 30 y 15 minutos. Se pueden activar, desactivar, añadir o quitar, incluso con el ensayo en curso. Cada uno marca una muesca en la barra de avance.
- **Aviso para pasar a la hoja de respuestas:** configurable en segundos, con mensaje grande y marca «Hoja» en la barra.
- **Descanso previo** opcional antes del tiempo principal.
- **Cambio de color según el tiempo restante** para ver el estado desde lejos.
- **Pausar, reiniciar y finalizar**, con confirmación.
- **Guía de la hoja de respuestas:** ejemplo ilustrado de cómo escribir y pintar el RUT y cómo rellenar los óvalos.
- **Sonidos** (Web Audio API) y **notificaciones del navegador**.
- **Pantalla siempre encendida** durante el ensayo (Wake Lock, si el navegador lo permite) y **pantalla completa**.
- **Modo de prueba rápida** a velocidad ×60 para probar la configuración.
- Diseño **responsive**.

## Uso rápido

### Opción A: sin instalar nada

Descarga el repositorio y abre `index.html` con doble clic.

### Opción B: servidor local

```bash
git clone https://github.com/TU-USUARIO/temporizador-paes.git
cd temporizador-paes
npm start                 # http://localhost:5173
# o bien:
python3 -m http.server 8000
```

### Pasos

1. Elige la prueba (o una duración personalizada).
2. Ajusta la hora de inicio, los avisos y el descanso si lo necesitas.
3. Presiona **Iniciar temporizador** y, si quieres, **Pantalla completa**.

## Atajos de teclado

| Tecla | Acción |
|---|---|
| `Espacio` | Pausar / reanudar (en la pantalla del temporizador) |
| `F` | Pantalla completa |
| `Esc` | Cierra el diálogo de confirmación |

## Estructura del proyecto

```
temporizador-paes/
├── index.html            # Pantallas y carga de scripts
├── css/
│   └── styles.css        # Estilos y paleta
├── js/
│   ├── config.js         # Pruebas, duraciones y avisos por defecto
│   ├── state.js          # Estado de la aplicación
│   ├── sound.js          # Sonidos (Web Audio)
│   ├── notifications.js  # Avisos en pantalla y notificaciones
│   ├── timer.js          # Motor del temporizador
│   ├── ui.js             # Manipulación del DOM
│   ├── guia.js           # Guía de la hoja de respuestas
│   └── app.js            # Eventos y diálogo de confirmación
├── docs/
│   └── ARQUITECTURA.md
├── .github/workflows/deploy-pages.yml
├── LICENSE
├── package.json
└── README.md
```

Más detalle en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Personalización

- **Cambiar o añadir pruebas:** edita `CONFIG.exams` en `js/config.js`:

  ```js
  { id: "lectora", name: "Competencia Lectora", shortName: "Lectora", minutes: 150 }
  ```

- **Avisos por defecto:** `CONFIG.defaultAlerts` en `js/config.js`.
- **Colores:** variables CSS en `:root` de `css/styles.css`.
- **Textos de la guía de la hoja de respuestas:** `js/guia.js`.

## Publicar en GitHub Pages

1. Crea un repositorio público y sube el contenido de esta carpeta a la rama `main`.
2. En **Settings → Pages**, elige **GitHub Actions** como fuente.
3. Cada `push` a `main` desplegará el sitio con `.github/workflows/deploy-pages.yml`.

Alternativa sin Actions: *Deploy from a branch* → `main` → `/ (root)`.

## Notas técnicas

- JavaScript y CSS puros, sin dependencias ni paso de build.
- La tipografía [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) se carga desde Google Fonts; sin conexión se usa la fuente del sistema.
- El tiempo se calcula con la hora real transcurrida, así que no se desfasa si la pestaña se ralentiza.
- Las notificaciones y el bloqueo de pantalla dependen del soporte y los permisos del navegador.

## Licencia

[MIT](LICENSE) © 2026 [TU NOMBRE]
