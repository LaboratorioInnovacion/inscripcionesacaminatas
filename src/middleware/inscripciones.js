function prepararAreaCaminatas(req, res, next) {
  res.locals.seccion = "Caminatas guiadas";
  next();
}
function validarInscripcion(req, res, next) {
  const valores = req.body ?? {};
  const participante =
    typeof valores.participante === "string" ? valores.participante.trim() : "";
  const recorrido =
    typeof valores.recorrido === "string" ? valores.recorrido.trim() : "";
  const fecha = typeof valores.fecha === "string" ? valores.fecha.trim() : "";
  const valorLugares = valores.lugares;
  const tipoValido =
    typeof valorLugares === "number" ||
    (typeof valorLugares === "string" && valorLugares.trim() !== "");
  const lugares = tipoValido ? Number(valorLugares) : NaN;
  const recorridos = ["Sendero del arroyo", "Mirador del bosque"];
  if (
    !participante ||
    !recorridos.includes(recorrido) ||
    !fecha ||
    !Number.isInteger(lugares) ||
    lugares < 1 ||
    lugares > 5
  ) {
    if (req.baseUrl === "/api/inscripciones") {
      return res
        .status(400)
        .json({ error: "Revisá los datos de la inscripción." });
    }
    return res.status(400).render("inscripciones/nueva", {
      titulo: "Nueva inscripción",
      error: "Revisá los datos de la inscripción.",
      valores,
    });
  }
  req.inscripcionValidada = { participante, recorrido, fecha, lugares };
  next();
}
module.exports = { prepararAreaCaminatas, validarInscripcion };

// function prepararAreaCaminatas(req, res, next) {
//   res.locals.seccion = "Inscripciones a caminatas";
//   next();
// }

// function validarInscripcion(req, res, next) {
//   const valores = req.body ?? {};
//   const participante = valores.participante?.trim();
//   const recorrido = valores.recorrido?.trim();
//   const fecha = valores.fecha?.trim();
//   const lugares = Number(valores.lugares);
//   const recorridosPermitidos = ["Sendero del arroyo", "Mirador del bosque"];

//   const datosValidos =
//     participante &&
//     recorridosPermitidos.includes(recorrido) &&
//     fecha &&
//     Number.isInteger(lugares) &&
//     lugares >= 1 &&
//     lugares <= 5;

//   if (!datosValidos) {
//     return res.status(400).render("inscripciones/nueva", {
//       titulo: "Nueva inscripción",
//       error: "Revisá los campos y elegí entre 1 y 5 lugares.",
//       valores,
//     });
//   }

//   req.inscripcionValidada = { participante, recorrido, fecha, lugares };
//   next();
// }

// module.exports = { prepararAreaCaminatas, validarInscripcion };
