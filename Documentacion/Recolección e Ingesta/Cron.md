Proceso periódico (Node.js + node-cron, en su propio contenedor) que reparte el contenido de `raw_batches`.

- **Entrada:** lotes con `procesado: false`.
- **Salida:** documentos en `sesiones`, `eventos` y `formularios`, según el tipo de dato.
- **Marca:** una vez repartido, el lote queda marcado como procesado. Se conserva unos días y luego lo elimina el preprocesamiento.
- **Frecuencia:** cada 5 minutos (parámetro ajustable).
- **Sin validación:** acomoda los datos sin juzgarlos; los inválidos se descartan en el preprocesamiento.