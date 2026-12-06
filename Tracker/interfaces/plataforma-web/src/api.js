// POST con JSON a la API. Siempre devuelve { ok: true, data } o { ok: false, error }.
export async function post(ruta, cuerpo) {
  let res;
  try {
    res = await fetch(ruta, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
  } catch {
    return { ok: false, error: "No se pudo conectar con el servidor" };
  }
  const data = await res.json().catch(() => ({}));
  return res.ok ? { ok: true, data } : { ok: false, error: data.error || "Ocurrió un error" };
}
