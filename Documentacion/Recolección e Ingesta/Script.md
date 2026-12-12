Código JavaScript sin dependencias que el cliente agrega al final del `<body>` de su sitio:

```html
<script src="tracker.js" data-site-id="ID_DEL_SITIO"></script>
```

- **Consentimiento:** no registra nada hasta que el visitante acepta el banner. La respuesta se guarda en `localStorage` y, si rechaza, no se vuelve a preguntar.
- **Identificadores:** `sessionId` (dura lo que la pestaña, en `sessionStorage`) y `userId` (persistente, en `localStorage`).
- **Eventos:** `pageview`, `click`, `objetivo` (elemento con `data-goal`), `hover` (más de 500 ms sobre un objetivo), `scroll` (profundidad máxima en %), `form_submit` y `form_field`.
- **Envío:** cada 30 segundos si hay eventos, y al ocultar la pestaña mediante `sendBeacon`. Si el envío falla, los eventos se conservan para el siguiente ciclo.
- **Datos de contexto:** tipo de dispositivo, página de origen (`referrer`) y ubicación, solo si el visitante la autoriza.
- **Objetivos:** se marcan en el sitio con `data-goal` (`compra`, `suscripcion`, `contacto`, `agregar_carrito`).

