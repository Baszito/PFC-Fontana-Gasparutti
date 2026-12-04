// Datos de EJEMPLO (los mismos del diseño). Lucas: acá se reemplaza por lo que devuelva la API.
// prioridad: "alta" | "media" | "baja"  (el color sale de la prioridad)

export const RECOMENDACIONES = [
  {
    id: 1,
    prioridad: "alta",
    titulo: "El tráfico del sitio cayó 32% respecto del período anterior.",
    queHacer: "Revisar campañas y publicaciones recientes y recuperar los canales que dejaron de traer visitas.",
    datos: [
      ["Visitas período actual", "8.490"],
      ["Visitas período anterior", "12.485"],
      ["Variación", "−32%"],
    ],
    tituloCorto: "El tráfico del sitio cayó 32%",
  },
  {
    id: 2,
    prioridad: "alta",
    titulo: "Un grupo grande de visitantes (41%) se va casi enseguida.",
    tituloCorto: "Muchos visitantes se van enseguida",
    datos: [
      ["Sesiones totales", "12.480"],
      ["Sesiones de menos de 10 s", "5.117"],
      ["Proporción", "41%"],
    ],
  },
  {
    id: 3,
    prioridad: "alta",
    titulo: "Un recorrido muy común termina en /carrito, la página donde más visitas se van: Inicio → Productos → Carrito.",
    tituloCorto: "Se pierden visitas en /carrito",
    datos: [
      ["Recorrido", "Inicio → Productos → Carrito"],
      ["Sesiones con el recorrido", "1.870"],
      ["Salen en /carrito", "63%"],
    ],
  },
  {
    id: 4,
    prioridad: "media",
    titulo: "Para llegar a /contacto los visitantes necesitan al menos 4 pasos.",
    tituloCorto: "/contacto está a 4 pasos",
    datos: [
      ["Página", "/contacto"],
      ["Pasos desde Inicio", "4"],
      ["Promedio del sitio", "2"],
    ],
  },
  {
    id: 5,
    prioridad: "media",
    titulo: "La mayoría de las visitas (68%) llega desde un celular.",
    tituloCorto: "La mayoría navega desde el celular",
    datos: [
      ["Sesiones móviles", "8.486"],
      ["Proporción", "68%"],
    ],
  },
  {
    id: 6,
    prioridad: "media",
    titulo: "Gran parte de tus visitantes (74%) viene de un solo origen: Instagram.",
    tituloCorto: "Dependes de un solo origen: Instagram",
    datos: [
      ["Origen", "Instagram"],
      ["Visitas", "9.235"],
      ["Proporción", "74%"],
    ],
  },
  {
    id: 7,
    prioridad: "media",
    titulo: "Hay un grupo que explora mucho pero no compra (22%).",
    tituloCorto: "Hay un grupo que explora pero no compra",
    datos: [
      ["Usuarios del grupo", "1.800"],
      ["Proporción", "22%"],
      ["Páginas por sesión", "> 8"],
      ["Compras", "0"],
    ],
  },
  {
    id: 8,
    prioridad: "baja",
    titulo: "La mayoría de las visitas (62%) entra por una sola página: /inicio.",
    tituloCorto: "Casi todos entran por /inicio",
    datos: [
      ["Página de entrada", "/inicio"],
      ["Sesiones", "7.738"],
      ["Proporción", "62%"],
    ],
  },
  {
    id: 9,
    prioridad: "baja",
    titulo: "Quienes visitan Zapatillas suelen visitar también Medias (confianza 64%).",
    tituloCorto: "Zapatillas y Medias se visitan juntas",
    datos: [
      ["Antecedente", "Zapatillas"],
      ["Consecuente", "Medias"],
      ["Confianza", "64%"],
    ],
  },
  {
    id: 10,
    prioridad: "baja",
    titulo: "Un recorrido frecuente termina en compra: Inicio → Ofertas → Carrito → Pago.",
    tituloCorto: "Un recorrido frecuente termina en compra",
    datos: [
      ["Recorrido", "Inicio → Ofertas → Carrito → Pago"],
      ["Sesiones", "940"],
      ["Resultado", "Compra"],
    ],
  },
];

// tendencia: "sube" | "baja" (sentido de la flecha); bueno: true = verde, false = rojo
export const INDICADORES = [
  { nombre: "Total de visitas", valor: "12.480", variacion: "8%", tendencia: "sube", bueno: true },
  { nombre: "Total de usuarios", valor: "8.215", variacion: "5%", tendencia: "sube", bueno: true },
  { nombre: "Usuarios nuevos", valor: "3.940", variacion: "12%", tendencia: "baja", bueno: false },
  { nombre: "Usuarios recurrentes", valor: "4.275", variacion: "17%", tendencia: "sube", bueno: true },
  { nombre: "Páginas vistas", valor: "41.730", variacion: "3%", tendencia: "sube", bueno: true },
  { nombre: "Duración promedio de sesión", valor: "2 min 14 s", variacion: "6%", tendencia: "baja", bueno: false },
  { nombre: "Tasa de rebote", valor: "47%", variacion: "2%", tendencia: "sube", bueno: false },
];
