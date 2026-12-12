Este módulo se encarga de recolectar el comportamiento de los visitantes de un sitio y de almacenarlo en la base de datos, sin interpretarlo.
Para realizar dichas tareas, se diseño la siguiente estructura modular : 
![[Diagrama_recolecicon.png]]

A nivel general, el modulo cuenta con las siguientes partes : 

[[Script]]: Es el único componente que se instala en el sitio del cliente. Detecta los eventos del visitante (páginas vistas, clics, scroll, formularios y objetivos) y los datos de la sesión y del usuario, y los envía a la API en lotes.
[[Api]]: Recibe los lotes del script, comprueba que provengan de un sitio registrado y los guarda tal como llegaron en la colección `raw_batches`, marcados como pendientes.
[[Cron]]: Proceso periódico que toma los lotes pendientes de `raw_batches` y distribuye su contenido en las colecciones `sesiones`, `eventos` y `formularios`, según el tipo de dato.

## Flujo de datos

1. El visitante entra al sitio y acepta (o rechaza) el banner de cookies. Si rechaza, el script no registra nada.
2. El script acumula los eventos en memoria y los envía cada 30 segundos y cada vez que el visitante oculta o abandona la pestaña.
3. La API valida el origen del lote y lo guarda en `raw_batches` con `procesado: false`.
4. El cron de reparto toma los lotes pendientes, los separa en sesiones, eventos y formularios y los marca como procesados.
5. Los lotes ya procesados se conservan unos días como respaldo y luego se eliminan en el preprocesamiento.

## Formato del lote

Cada envío del script es un documento JSON con los datos de la sesión y la lista de eventos que ocurrieron desde el envío anterior:

|Campo|Descripción|
|---|---|
|`siteId`|Identificador del sitio (atributo `data-site-id` del script)|
|`sessionId`|Identificador de la sesión (se renueva al cerrar la pestaña)|
|`userId`|Identificador persistente del visitante en ese navegador|
|`tiempo_envio`|Momento del envío|
|`inicio_sesion`|Momento en que comenzó la sesión|
|`is_mobile`|Si se navega desde un dispositivo móvil|
|`referrer`|Página de origen (`directa` si no hay)|
|`demografica`|Latitud y longitud, si el visitante dio permiso (vacío si no)|
|`eventos`|Lista de eventos del lote|

Los tipos de evento que registra el script son `pageview`, `click`, `objetivo` (clic sobre un elemento marcado con `data-goal`), `hover` (más de 500 ms sobre un objetivo), `scroll` (profundidad máxima alcanzada), `form_submit` y `form_field`.

## Decisiones de diseño

- **Guardar primero, interpretar después.** La API no transforma nada: guarda el lote crudo. Así, si un paso posterior falla o cambia, los datos originales no se pierden y pueden volver a repartirse.
- **Validación en un solo lugar.** Ni el script, ni la API, ni el reparto validan el contenido de los datos. Esa responsabilidad se concentra en el preprocesamiento, porque MongoDB no impone un esquema fijo.
- **Consentimiento antes que datos.** El script no registra nada hasta que el visitante acepta el banner, en cumplimiento de la Ley 25.326 de protección de datos personales. El rechazo queda guardado y no se vuelve a preguntar.
- **Autorización por origen.** La API solo acepta lotes cuyo origen (`Origin`) coincide con la URL registrada del sitio, para que nadie envíe datos haciéndose pasar por otro cliente.
- **Envío con `sendBeacon`.** Al cerrar o cambiar de pestaña, `fetch` puede cancelarse. `sendBeacon` garantiza que el último lote salga igualmente.
- **Desacople por base de datos.** El script, la API y el reparto no se llaman entre sí: se comunican a través de `raw_batches` y la marca `procesado`. Cada uno puede detenerse o ejecutarse a su propio ritmo.

## Limitaciones conocidas

- El `userId` se guarda en el navegador, por lo que no identifica a la misma persona en distintos dispositivos o navegadores.
- La ubicación solo llega si el visitante concede el permiso del navegador.
- Si el envío falla, el script conserva los eventos y los reintenta en el siguiente ciclo; pero si el visitante cierra la pestaña antes de que se logre enviar, esos eventos se pierden.

## Tecnologías

|Componente|Tecnología|
|---|---|
|Script de trackeo|JavaScript (sin dependencias)|
|API de ingesta|Node.js + Express, driver oficial de MongoDB, en Docker|
|Cron de reparto|Node.js + node-cron, en Docker|
|Almacenamiento|MongoDB (ver [[Base de datos]])|
