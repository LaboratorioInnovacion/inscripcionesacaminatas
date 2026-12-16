function validarCambioInscripcion(req, res, next) {
  const cuerpo = req.body;
  const rechazar = () =>
    res.status(400).json({ error: "Revisá los campos de la actualización." });
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return rechazar();
  }
  const esPut = req.method === "PUT";
  const completos = ["participante", "recorrido", "fecha", "lugares", "estado"];
  const permitidos = esPut ? completos : ["lugares", "estado"];
  const claves = Object.keys(cuerpo);
  if (
    claves.length === 0 ||
    claves.some((clave) => !permitidos.includes(clave)) ||
    (esPut && completos.some((campo) => !Object.hasOwn(cuerpo, campo)))
  )
    return rechazar();
  const datos = {};
  for (const campo of claves) {
    const valor = cuerpo[campo];
    if (campo === "lugares") {
      const tipoValido =
        typeof valor === "number" ||
        (typeof valor === "string" && valor.trim() !== "");
      const numero = tipoValido ? Number(valor) : NaN;
      if (
        !Number.isFinite(numero) ||
        numero < 1 ||
        numero > 5 ||
        !Number.isInteger(numero)
      )
        return rechazar();
      datos[campo] = numero;
    } else {
      if (typeof valor !== "string" || !valor.trim()) return rechazar();
      datos[campo] = valor.trim();
    }
  }
  if (
    Object.hasOwn(datos, "recorrido") &&
    !["Sendero del arroyo", "Mirador del bosque"].includes(datos.recorrido)
  )
    return rechazar();
  if (
    Object.hasOwn(datos, "estado") &&
    !["pendiente", "confirmada"].includes(datos.estado)
  )
    return rechazar();
  req.cambiosValidos = datos;
  next();
}
module.exports = { validarCambioInscripcion };
