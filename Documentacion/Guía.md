## Introducción
La presente documentación corresponde al desarrollo de una plataforma de analítica web que estudia el comportamiento de los visitantes de un sitio para ayudar a quien lo administra a tomar mejores decisiones.
El sistema está dirigido a pequeñas y medianas empresas que tienen un sitio web pero no cuentan con conocimientos técnicos ni de marketing digital para interpretar herramientas de métricas tradicionales. Por eso, en lugar de limitarse a mostrar números, el sistema los analiza y los traduce a recomendaciones en lenguaje simple, priorizadas según su importancia e indicando qué hacer en cada caso.
Para lograrlo, el sistema recolecta los datos de navegación mediante un script que se instala en el sitio del cliente, los procesa y analiza en etapas sucesivas y presenta los resultados en una plataforma web, donde el administrador del sitio puede consultar el diagnóstico y el detalle de los datos que lo sustentan.
La documentacion tiene una doble funcionalidad : 
- Describir el funcionamiento del sistema, sus requerimientos y las decisiones que guiaron su construcción.
- Infomar de todas aquellas variables, configuraciones, endpoints y otros objetos de interes presentes en el sistema.
## Requerimientos
### Funcionales

|ID|Requerimiento|Origen|
|---|---|---|
|RF-01|El sistema debe generar un fragmento de código para que el usuario lo inserte en su sitio web.|Anteproyecto|
|RF-02|El sistema debe capturar automáticamente, y solo con el consentimiento del visitante, el comportamiento de los visitantes del sitio: navegación, clics, desplazamiento, interacción con formularios y acciones clave.|Anteproyecto|
|RF-03|El sistema debe almacenar los datos recolectados, depurarlos y mantenerlos separados por sitio.|Desarrollo|
|RF-04|El sistema debe calcular métricas de comportamiento por sitio y por usuario y conservar su historial.|Desarrollo|
|RF-05|El sistema debe identificar patrones de comportamiento y segmentar automáticamente a los visitantes.|Anteproyecto|
|RF-06|El sistema debe generar sugerencias automáticas sobre mejoras en el diseño del sitio y en las estrategias de publicidad, comparando el período actual con el anterior y priorizándolas según su importancia.|Anteproyecto|
|RF-07|El sistema debe redactar las sugerencias en lenguaje natural no técnico, y poder mejorar su redacción mediante inteligencia artificial sin perder el texto original.|Anteproyecto|
|RF-08|El sistema debe ejecutar de forma automática y periódica la recolección, el procesamiento, el análisis y la generación de recomendaciones, sin intervención del usuario.|Desarrollo|
|RF-09|El sistema debe ofrecer una interfaz (dashboard) que presente el diagnóstico y las sugerencias en lenguaje no técnico.|Anteproyecto|
|RF-10|El sistema debe ofrecer una interfaz avanzada que permita acceder a la información de base de las sugerencias: indicadores con su variación y los datos que sustentan cada recomendación.|Anteproyecto|
|RF-11|El sistema debe permitir registrar una cuenta, iniciar y cerrar sesión y cambiar la contraseña, y restringir el acceso de cada usuario a los datos de su propio sitio.|Desarrollo|
|RF-12|El sistema debe guiar la instalación mediante un asistente que entregue el código personalizado y verifique que el sitio ya está enviando datos antes de darla por terminada.|Desarrollo|
|RF-13|El sistema debe permitir al usuario reiniciar la instalación de su sitio, lo que elimina los datos recolectados hasta el momento.|Desarrollo|

### No funcionales

|ID|Categoría|Requerimiento|Origen|
|---|---|---|---|
|RNF-01|Usabilidad|La curva de aprendizaje debe ser mínima: un usuario sin conocimientos técnicos ni de marketing debe poder entender la información brindada.|Anteproyecto|
|RNF-02|Rendimiento|El script de seguimiento no debe afectar el tiempo de carga del sitio del cliente.|Anteproyecto|
|RNF-03|Privacidad|El sistema debe cumplir con la normativa de protección de datos vigente (Ley 25.326). No se debe registrar actividad sin el consentimiento del visitante ni almacenar datos personales identificables.|Anteproyecto|
|RNF-04|Seguridad|Las contraseñas deben almacenarse cifradas y el acceso a los datos debe controlarse mediante sesiones de duración limitada. Los datos de un sitio no deben mezclarse con los de otro.|Desarrollo|
|RNF-05|Confiabilidad|El sistema debe tolerar fallas parciales: el error en una etapa o en una técnica de análisis no debe impedir que el resto continúe, y los datos recolectados deben conservarse sin alterar hasta ser procesados.|Desarrollo|
|RNF-06|Mantenibilidad|El sistema debe estar organizado en módulos independientes, de modo que cada uno pueda probarse y evaluarse por separado.|Anteproyecto|
|RNF-07|Trazabilidad|Cada sugerencia debe poder justificarse con los datos que la originan, priorizando técnicas explicables.|Desarrollo|
|RNF-08|Portabilidad|Cada componente debe poder ejecutarse en un contenedor, con su configuración definida por variables de entorno.|Desarrollo|
|RNF-09|Compatibilidad|El script debe funcionar en los navegadores modernos. La interfaz debe adaptarse a distintos tamaños de pantalla.|Desarrollo|
|RNF-10|Alcance|El sistema no modifica por sí mismo el código del sitio del cliente ni compra anuncios: solo ofrece sugerencias. Tampoco incluye soporte de marketing humano ni genera piezas creativas (imágenes o videos) para las campañas.|Anteproyecto|

## Estructura general

### Visión general

El sistema está organizado como una **cadena de módulos**. Cada módulo lee de MongoDB lo que dejó el anterior y escribe su propio resultado para el siguiente. Los módulos no se llaman entre sí: se comunican únicamente a través de la base de datos. Gracias a esto, cada uno pudo desarrollarse, probarse y ejecutarse por separado.

![[diagrama_funcionamiento.png]]
_Figura 1. Flujo de datos del sistema, desde el visitante hasta el administrador._

### Despliegue 
![[Diagrama_deployment.png]]
*Figura 2. Diagrama de despliegue del sistema.*

|Nodo|Componentes|Tecnología|
|---|---|---|
|Navegador del visitante|`tracker.js`|JavaScript|
|Servidor del sitio del cliente|Sitio web con el script instalado|–|
|Servidor del sistema|API de ingesta, procesos programados (reparto, preprocesamiento, procesamiento, análisis, recomendaciones), plataforma-api, plataforma-web|Node.js, Python, nginx, Docker|
|Contenedor de base de datos|MongoDB con las colecciones del sistema|MongoDB|
|Servicios externos|Nominatim (traducción de ubicaciones), API de Anthropic (mejora de textos)|HTTPS|
|Navegador del administrador|Interfaz de la plataforma|React|

## Módulos

Cada módulo se documenta en su propio documento. Los enlaces llevan a esa documentación.
### Recolección e ingesta

Es la puerta de entrada de los datos. Un script (`tracker.js`) que el cliente instala en su sitio registra el comportamiento de los visitantes (páginas vistas, clics, scroll, formularios y objetivos), una vez que aceptan el banner de cookies, y lo envía en lotes a una API. La API guarda cada lote sin transformarlo y un proceso programado (cron) lo reparte en sesiones, eventos y formularios.

- **Entrada:** actividad del visitante en el navegador.
- **Salida:** colecciones `raw_batches`, `sesiones`, `eventos` y `formularios`.
- **Tecnología:** JavaScript, Node.js + Express.

[[Recolección e Ingesta]]
### 2. Procesamiento

Transforma los datos crudos en información útil. Se compone de tres etapas:

- **Preprocesamiento:** limpia los datos y completa lo que el navegador no informa (fin y duración de las sesiones, orden de las rutas, ubicación) y mantiene un registro por usuario.
- **Procesamiento:** calcula las métricas de cada sitio y de cada usuario (visitas, rebote, conversión, duración, formularios, entre otras) y conserva un historial.
- **Análisis:** busca patrones que las métricas simples no muestran: recorridos frecuentes, grupos de usuarios, acciones que aparecen juntas y factores que influyen en la conversión.

- **Entrada:** `sesiones`, `eventos` y `formularios`.
- **Salida:** `usuarios`, `metricas_resumen`, `metricas_historial` y las colecciones `analisis_*`.
- **Tecnología:** Node.js, Python.

Documentación del módulo de procesamiento
### 3. Recomendaciones

Convierte las métricas y los análisis en acciones concretas para el cliente. Aplica un catálogo de reglas, compara el período actual con el anterior, pondera cada resultado y lo clasifica según su prioridad. Luego reescribe los textos con un modelo de lenguaje para que resulten claros para una persona sin conocimientos técnicos, conservando las cifras y el sentido.

- **Entrada:** `metricas_resumen` y los resultados del análisis.
- **Salida:** documentos en `recomendaciones`, con su evidencia y su texto mejorado.
- **Tecnología:** Node.js, API de Anthropic.

Documentación del módulo de recomendaciones

### 4. Interfaces

Es lo que ve el cliente. Incluye el registro y el inicio de sesión, el asistente de instalación, el diagnóstico del sitio, el análisis detallado y los ajustes. Se compone de una API que maneja las cuentas y entrega los datos, y de la aplicación web que los muestra.

- **Entrada:** `recomendaciones`, `metricas_resumen` y `sitios`.
- **Salida:** las pantallas que consulta el administrador.
- **Tecnología:** Node.js + Express, React.

Documentación del módulo de interfaces
### 5. Base de datos

Es el punto de unión entre los módulos: todos leen y escriben en ella y ninguno se llama directamente. Define las colecciones del sistema y cómo se relacionan entre sí a través del identificador de cada sitio.

- **Colecciones principales:** `sitios`, `raw_batches`, `sesiones`, `eventos`, `formularios`, `usuarios`, `metricas_resumen`, `metricas_historial`, `analisis_*` y `recomendaciones`.
- **Tecnología:** MongoDB.

Documentación del módulo de base de datos