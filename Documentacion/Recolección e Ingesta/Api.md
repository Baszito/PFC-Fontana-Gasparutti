Servicio Express que expone un único endpoint, `POST /` (puerto 4000), y no transforma los datos.
Pasos de cada petición:

1. Comprueba que el lote traiga `eventos` (si no, responde **400**).
2. Busca el sitio por `siteId` en `sitios` (si no existe, **404**).
3. Verifica que exista el encabezado `Origin` (si no, **400**) y que su dominio coincida con la URL registrada del sitio (si no, **403**).
4. Guarda el lote en `raw_batches` con `procesado: false` y responde **200**.

Cualquier otro error responde **500**. La API no valida el contenido de los eventos: eso se hace en el preprocesamiento.