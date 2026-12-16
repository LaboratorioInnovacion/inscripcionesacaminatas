const { URLSearchParams } = require("node:url");
const { leerCriterios } = require("../servicios/criterios-inscripciones");
function crearControladorInscripciones(servicio) {
  async function mostrarAutor(req, res) {
    const autor = await servicio.obtenerAutor(
      req.params.id,
      req.session.usuario.id,
    );
    res.render("inscripciones/autor", { titulo: "Cuenta creadora", autor });
  }
  async function autorApi(req, res) {
    const autor = await servicio.obtenerAutor(
      req.params.id,
      req.session.usuario.id,
    );
    res.json({ autor });
  }
  async function listar(req, res) {
    const criterios = leerCriterios(req.query);
    const resultado = await servicio.buscar(criterios);
    function enlacePagina(pagina) {
      const parametros = new URLSearchParams({
        q: criterios.q,
        recorrido: criterios.recorrido,
        orden: criterios.orden,
        limite: String(criterios.limite),
        pagina: String(pagina),
      });
      return `/inscripciones?${parametros.toString()}`;
    }
    res.render("inscripciones/lista", {
      titulo: "Inscripciones",
      inscripciones: resultado.datos,
      criterios,
      resultado,
      enlacePagina,
    });
  }
  async function consultarApi(req, res) {
    const criterios = leerCriterios(req.query);
    const resultado = await servicio.buscar(criterios);
    res.json(resultado);
  }
  function mostrarFormulario(req, res) {
    res.render("inscripciones/nueva", {
      titulo: "Nueva inscripción",
      error: null,
      valores: {},
    });
  }
  async function crear(req, res) {
    await servicio.crear(req.inscripcionValidada, req.session.usuario.id);
    res.redirect("/inscripciones");
  }

  async function estado(req, res) {
    const cantidad = await servicio.contar();
    res.json({
      servicio: "activo",
      inscripciones: cantidad,
      solicitudId: res.locals.solicitudId,
    });
  }
  async function mostrarEdicion(req, res) {
    await servicio.comprobarPropiedad(req.params.id, req.session.usuario.id);
    const inscripcion = await servicio.obtenerPorId(req.params.id);
    if (!inscripcion) {
      return res.status(404).render("no-encontrado", {
        titulo: "Inscripción no encontrada",
        mensaje: "No existe la inscripción que querés editar.",
      });
    }
    res.render("inscripciones/editar", {
      titulo: "Editar inscripción",
      error: null,
      id: inscripcion.id,
      valores: inscripcion,
    });
  }

  // async function mostrarEdicion(req, res) {
  //   const inscripcion = await servicio.obtenerPorId(req.params.id);
  //   if (!inscripcion) {
  //     return res.status(404).render("no-encontrado", {
  //       titulo: "Inscripción no encontrada",
  //       mensaje: "No existe la inscripción que querés editar.",
  //     });
  //   }
  //   res.render("inscripciones/editar", {
  //     titulo: "Editar inscripción",
  //     error: null,
  //     id: inscripcion.id,
  //     valores: inscripcion,
  //   });
  // }

  // async function guardarEdicion(req, res) {
  //   const inscripcion = await servicio.obtenerPorId(req.params.id);
  //   if (!inscripcion) {
  //     return res.status(404).render("no-encontrado", {
  //       titulo: "Inscripción no encontrada",
  //       mensaje: "No se encontró la inscripción. No se guardaron cambios.",
  //     });
  //   }
  //   const datos = req.body ?? {};
  //   const valores = {
  //     participante:
  //       typeof datos.participante === "string" ? datos.participante : "",
  //     recorrido: typeof datos.recorrido === "string" ? datos.recorrido : "",
  //     fecha: typeof datos.fecha === "string" ? datos.fecha : "",
  //     lugares: typeof datos.lugares === "string" ? datos.lugares : "",
  //     estado: typeof datos.estado === "string" ? datos.estado : "",
  //   };
  //   const permitidos = [
  //     "participante",
  //     "recorrido",
  //     "fecha",
  //     "lugares",
  //     "estado",
  //   ];
  //   let hayCamposExtra = false;
  //   for (const campo of Object.keys(datos)) {
  //     if (!permitidos.includes(campo)) hayCamposExtra = true;
  //   }
  //   const lugares =
  //     valores.lugares.trim() === "" ? NaN : Number(valores.lugares);
  //   const recorrido = valores.recorrido.trim();
  //   const recorridoValido =
  //     recorrido === "Sendero del arroyo" || recorrido === "Mirador del bosque";
  //   const estadoValido =
  //     valores.estado === "pendiente" || valores.estado === "confirmada";
  //   if (
  //     hayCamposExtra ||
  //     !valores.participante.trim() ||
  //     !valores.fecha.trim() ||
  //     !recorridoValido ||
  //     !Number.isInteger(lugares) ||
  //     lugares < 1 ||
  //     lugares > 5 ||
  //     !estadoValido
  //   ) {
  //     return res.status(400).render("inscripciones/editar", {
  //       titulo: "Editar inscripción",
  //       error:
  //         "Completá los textos, un recorrido válido, lugares de 1 a 5 y el estado.",
  //       id: inscripcion.id,
  //       valores,
  //     });
  //   }
  //   res.locals.formularioEdicion = { id: inscripcion.id, valores };
  //   const reemplazo = {
  //     participante: valores.participante.trim(),
  //     recorrido,
  //     fecha: valores.fecha.trim(),
  //     lugares,
  //     estado: valores.estado,
  //   };
  //   const actualizada = await servicio.reemplazar(inscripcion.id, reemplazo);
  //   if (!actualizada) {
  //     return res.status(404).render("no-encontrado", {
  //       titulo: "Inscripción no encontrada",
  //       mensaje: "No se encontró la inscripción. No se guardaron cambios.",
  //     });
  //   }
  //   res.redirect(303, "/inscripciones");
  // }
  async function guardarEdicion(req, res) {
    await servicio.comprobarPropiedad(req.params.id, req.session.usuario.id);
    const inscripcion = await servicio.obtenerPorId(req.params.id);
    if (!inscripcion) {
      return res.status(404).render("no-encontrado", {
        titulo: "Inscripción no encontrada",
        mensaje: "No se encontró la inscripción. No se guardaron cambios.",
      });
    }
    const datos = req.body ?? {};
    const valores = {
      participante:
        typeof datos.participante === "string" ? datos.participante : "",
      recorrido: typeof datos.recorrido === "string" ? datos.recorrido : "",
      fecha: typeof datos.fecha === "string" ? datos.fecha : "",
      lugares: typeof datos.lugares === "string" ? datos.lugares : "",
      estado: typeof datos.estado === "string" ? datos.estado : "",
    };
    const permitidos = [
      "participante",
      "recorrido",
      "fecha",
      "lugares",
      "estado",
    ];
    let hayCamposExtra = false;
    for (const campo of Object.keys(datos)) {
      if (!permitidos.includes(campo)) hayCamposExtra = true;
    }
    const lugares =
      valores.lugares.trim() === "" ? NaN : Number(valores.lugares);
    const recorrido = valores.recorrido.trim();
    const recorridoValido =
      recorrido === "Sendero del arroyo" || recorrido === "Mirador del bosque";
    const estadoValido =
      valores.estado === "pendiente" || valores.estado === "confirmada";
    if (
      hayCamposExtra ||
      !valores.participante.trim() ||
      !valores.fecha.trim() ||
      !recorridoValido ||
      !Number.isInteger(lugares) ||
      lugares < 1 ||
      lugares > 5 ||
      !estadoValido
    ) {
      return res.status(400).render("inscripciones/editar", {
        titulo: "Editar inscripción",
        error:
          "Completá los textos, un recorrido válido, lugares de 1 a 5 y el estado.",
        id: inscripcion.id,
        valores,
      });
    }
    res.locals.formularioEdicion = { id: inscripcion.id, valores };
    const reemplazo = {
      participante: valores.participante.trim(),
      recorrido,
      fecha: valores.fecha.trim(),
      lugares,
      estado: valores.estado,
    };
    const actualizada = await servicio.reemplazar(
      inscripcion.id,
      reemplazo,
      req.session.usuario.id,
    );
    if (!actualizada) {
      return res.status(404).render("no-encontrado", {
        titulo: "Inscripción no encontrada",
        mensaje: "No se encontró la inscripción. No se guardaron cambios.",
      });
    }
    res.redirect(303, "/inscripciones");
  }

  async function mostrarCambioParcial(req, res) {
    await servicio.comprobarPropiedad(req.params.id, req.session.usuario.id);
    const inscripcion = await servicio.obtenerPorId(req.params.id);
    if (!inscripcion) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    res.render("inscripciones/estado", {
      titulo: "Cambiar estado",
      error: null,
      id: inscripcion.id,
      valores: { estado: String(inscripcion.estado) },
    });
  }
  // async function guardarCambioParcial(req, res) {
  //   const inscripcion = await servicio.obtenerPorId(req.params.id);
  //   if (!inscripcion) {
  //     return res.status(404).render("no-encontrado", {
  //       titulo: "Recurso no encontrado",
  //       mensaje: "No existe el registro solicitado. No se guardaron cambios.",
  //     });
  //   }
  //   const datos = req.body ?? {};
  //   const valores = {
  //     estado: typeof datos.estado === "string" ? datos.estado : "",
  //   };
  //   const campoValido =
  //     valores.estado === "pendiente" || valores.estado === "confirmada";
  //   if (Object.keys(datos).length !== 1 || !campoValido) {
  //     return res.status(400).render("inscripciones/estado", {
  //       titulo: "Cambiar estado",
  //       error: "Enviá únicamente estado con una de las opciones indicadas.",
  //       id: inscripcion.id,
  //       valores,
  //     });
  //   }
  //   res.locals.formularioParcial = { id: inscripcion.id, valores };
  //   const cambios = { estado: valores.estado };
  //   const actualizada = await servicio.actualizar(inscripcion.id, cambios);
  //   if (!actualizada) {
  //     return res.status(404).render("no-encontrado", {
  //       titulo: "Recurso no encontrado",
  //       mensaje: "No existe el registro solicitado. No se guardaron cambios.",
  //     });
  //   }
  //   res.redirect(303, "/inscripciones");
  // }
  async function guardarCambioParcial(req, res) {
    await servicio.comprobarPropiedad(req.params.id, req.session.usuario.id);
    const inscripcion = await servicio.obtenerPorId(req.params.id);
    if (!inscripcion) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    const datos = req.body ?? {};
    const valores = {
      estado: typeof datos.estado === "string" ? datos.estado : "",
    };
    const campoValido =
      valores.estado === "pendiente" || valores.estado === "confirmada";
    if (Object.keys(datos).length !== 1 || !campoValido) {
      return res.status(400).render("inscripciones/estado", {
        titulo: "Cambiar estado",
        error: "Enviá únicamente estado con una de las opciones indicadas.",
        id: inscripcion.id,
        valores,
      });
    }
    res.locals.formularioParcial = { id: inscripcion.id, valores };
    const cambios = { estado: valores.estado };
    const actualizada = await servicio.actualizar(
      inscripcion.id,
      cambios,
      req.session.usuario.id,
    );
    if (!actualizada) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    res.redirect(303, "/inscripciones");
  }
  async function mostrarEliminacion(req, res) {
    await servicio.comprobarPropiedad(req.params.id, req.session.usuario.id);
    const inscripcion = await servicio.obtenerPorId(req.params.id);
    if (!inscripcion) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    res.render("inscripciones/eliminar", {
      titulo: "Confirmar eliminación",
      error: null,
      inscripcion,
    });
  }
  // async function mostrarEliminacion(req, res) {
  //   const inscripcion = await servicio.obtenerPorId(req.params.id);
  //   if (!inscripcion) {
  //     return res.status(404).render("no-encontrado", {
  //       titulo: "Recurso no encontrado",
  //       mensaje: "No existe el registro solicitado. No se guardaron cambios.",
  //     });
  //   }
  //   res.render("inscripciones/eliminar", {
  //     titulo: "Confirmar eliminación",
  //     error: null,
  //     inscripcion,
  //   });
  // }
  // async function eliminarWeb(req, res) {
  //   const inscripcion = await servicio.obtenerPorId(req.params.id);
  //   if (!inscripcion) {
  //     return res.status(404).render("no-encontrado", {
  //       titulo: "Recurso no encontrado",
  //       mensaje: "No existe el registro solicitado. No se guardaron cambios.",
  //     });
  //   }
  //   const datos = req.body ?? {};
  //   if (Object.keys(datos).length !== 1 || datos.confirmar !== "si") {
  //     return res.status(400).render("inscripciones/eliminar", {
  //       titulo: "Confirmar eliminación",
  //       error: "La eliminación requiere confirmar desde este formulario.",
  //       inscripcion,
  //     });
  //   }
  //   const eliminado = await servicio.eliminar(inscripcion.id);
  //   if (!eliminado) {
  //     return res.status(404).render("no-encontrado", {
  //       titulo: "Recurso no encontrado",
  //       mensaje: "No existe el registro solicitado. No se guardaron cambios.",
  //     });
  //   }
  //   res.redirect(303, "/inscripciones");
  // }
  async function eliminarWeb(req, res) {
    await servicio.comprobarPropiedad(req.params.id, req.session.usuario.id);
    const inscripcion = await servicio.obtenerPorId(req.params.id);
    if (!inscripcion) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    const datos = req.body ?? {};
    if (Object.keys(datos).length !== 1 || datos.confirmar !== "si") {
      return res.status(400).render("inscripciones/eliminar", {
        titulo: "Confirmar eliminación",
        error: "La eliminación requiere confirmar desde este formulario.",
        inscripcion,
      });
    }
    const eliminado = await servicio.eliminar(
      inscripcion.id,
      req.session.usuario.id,
    );
    if (!eliminado) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    res.redirect(303, "/inscripciones");
  }

  async function listarApi(req, res) {
    const permitidos = ["recorrido", "orden", "pagina", "limite"];
    for (const campo of Object.keys(req.query)) {
      if (!permitidos.includes(campo)) {
        return res.status(400).json({ error: "Parámetro no permitido." });
      }
    }
    const recorrido = req.query.recorrido;
    if (recorrido !== undefined) {
      if (typeof recorrido !== "string" || recorrido.trim() === "") {
        return res
          .status(400)
          .json({ error: "El recorrido debe tener contenido." });
      }
    }
    let orden = "participante";
    if (req.query.orden !== undefined) {
      orden = req.query.orden;
      if (
        orden !== "participante" &&
        orden !== "lugares-asc" &&
        orden !== "lugares-desc"
      ) {
        return res.status(400).json({ error: "Orden no permitido." });
      }
    }
    let pagina = 1;
    if (req.query.pagina !== undefined) {
      if (typeof req.query.pagina !== "string") {
        return res
          .status(400)
          .json({ error: "Enviá un solo valor de pagina." });
      }
      pagina = Number(req.query.pagina);
      if (!Number.isInteger(pagina) || pagina < 1 || pagina > 1000) {
        return res
          .status(400)
          .json({ error: "Página fuera del rango permitido." });
      }
    }
    let limite = 2;
    if (req.query.limite !== undefined) {
      if (typeof req.query.limite !== "string") {
        return res
          .status(400)
          .json({ error: "Enviá un solo valor de limite." });
      }
      limite = Number(req.query.limite);
      if (!Number.isInteger(limite) || limite < 1 || limite > 20) {
        return res
          .status(400)
          .json({ error: "Límite fuera del rango permitido." });
      }
    }
    const resultado = await servicio.consultar(
      recorrido,
      orden,
      pagina,
      limite,
    );
    res.json(resultado);
  }
  async function obtenerApi(req, res) {
    const inscripcion = await servicio.obtenerPorId(req.params.id);
    if (!inscripcion) {
      return res.status(404).json({ error: "Inscripción no encontrada." });
    }
    res.json(inscripcion);
  }
  async function crearApi(req, res) {
    const inscripcion = await servicio.crear(
      req.inscripcionValidada,
      req.session.usuario.id,
    );
    res
      .location(`/api/inscripciones/${inscripcion.id}`)
      .status(201)
      .json(inscripcion);
  }
  // async function reemplazarApi(req, res) {
  //   const recurso = await servicio.reemplazar(
  //     req.params.id,
  //     req.cambiosValidos,
  //   );
  //   if (!recurso)
  //     return res.status(404).json({ error: "Recurso no encontrado." });
  //   res.json(recurso);
  // }
  async function reemplazarApi(req, res) {
    const recurso = await servicio.reemplazar(
      req.params.id,
      req.cambiosValidos,
      req.session.usuario.id,
    );
    if (!recurso)
      return res.status(404).json({ error: "Recurso no encontrado." });
    res.json(recurso);
  }

  async function actualizarApi(req, res) {
    const recurso = await servicio.actualizar(
      req.params.id,
      req.cambiosValidos,
      req.session.usuario.id,
    );
    if (!recurso)
      return res.status(404).json({ error: "Recurso no encontrado." });
    res.json(recurso);
  }
  // async function eliminarApi(req, res) {
  //   const eliminado = await servicio.eliminar(req.params.id);
  //   if (!eliminado)
  //     return res.status(404).json({ error: "Recurso no encontrado." });
  //   res.status(204).end();
  // }
  async function eliminarApi(req, res) {
    const eliminado = await servicio.eliminar(
      req.params.id,
      req.session.usuario.id,
    );
    if (!eliminado)
      return res.status(404).json({ error: "Recurso no encontrado." });
    res.status(204).end();
  }

  return {
    mostrarAutor,
    autorApi,
    listar,
    consultarApi,
    mostrarFormulario,
    crear,
    estado,
    mostrarEdicion,
    guardarEdicion,
    mostrarCambioParcial,
    guardarCambioParcial,
    mostrarEliminacion,
    eliminarWeb,
    listarApi,
    obtenerApi,
    crearApi,
    reemplazarApi,
    actualizarApi,
    eliminarApi,
  };
}
module.exports = { crearControladorInscripciones };
// const { leerCriterios } = require("../servicios/criterios-inscripciones");
// function crearControladorInscripciones(servicio) {
//   async function listar(req, res) {
//     const criterios = leerCriterios(req.query);
//     const inscripciones = await servicio.buscar(criterios);
//     res.render("inscripciones/lista", {
//       titulo: "Inscripciones",
//       inscripciones,
//       criterios,
//     });
//   }
//   async function consultarApi(req, res) {
//     const criterios = leerCriterios(req.query);
//     const resultado = await servicio.buscar(criterios);
//     res.json(resultado);
//   }
//   function mostrarFormulario(req, res) {
//     res.render("inscripciones/nueva", {
//       titulo: "Nueva inscripción",
//       error: null,
//       valores: {},
//     });
//   }
//   async function crear(req, res) {
//     await servicio.crear(req.inscripcionValidada);
//     res.redirect("/inscripciones");
//   }
//   async function estado(req, res) {
//     const cantidad = await servicio.contar();
//     res.json({
//       servicio: "activo",
//       inscripciones: cantidad,
//       solicitudId: res.locals.solicitudId,
//     });
//   }
//   async function mostrarEdicion(req, res) {
//     const inscripcion = await servicio.obtenerPorId(req.params.id);
//     if (!inscripcion) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Inscripción no encontrada",
//         mensaje: "No existe la inscripción que querés editar.",
//       });
//     }
//     res.render("inscripciones/editar", {
//       titulo: "Editar inscripción",
//       error: null,
//       id: inscripcion.id,
//       valores: inscripcion,
//     });
//   }
//   async function guardarEdicion(req, res) {
//     const inscripcion = await servicio.obtenerPorId(req.params.id);
//     if (!inscripcion) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Inscripción no encontrada",
//         mensaje: "No se encontró la inscripción. No se guardaron cambios.",
//       });
//     }
//     const datos = req.body ?? {};
//     const valores = {
//       participante:
//         typeof datos.participante === "string" ? datos.participante : "",
//       recorrido: typeof datos.recorrido === "string" ? datos.recorrido : "",
//       fecha: typeof datos.fecha === "string" ? datos.fecha : "",
//       lugares: typeof datos.lugares === "string" ? datos.lugares : "",
//       estado: typeof datos.estado === "string" ? datos.estado : "",
//     };
//     const permitidos = [
//       "participante",
//       "recorrido",
//       "fecha",
//       "lugares",
//       "estado",
//     ];
//     let hayCamposExtra = false;
//     for (const campo of Object.keys(datos)) {
//       if (!permitidos.includes(campo)) hayCamposExtra = true;
//     }
//     const lugares =
//       valores.lugares.trim() === "" ? NaN : Number(valores.lugares);
//     const recorrido = valores.recorrido.trim();
//     const recorridoValido =
//       recorrido === "Sendero del arroyo" || recorrido === "Mirador del bosque";
//     const estadoValido =
//       valores.estado === "pendiente" || valores.estado === "confirmada";
//     if (
//       hayCamposExtra ||
//       !valores.participante.trim() ||
//       !valores.fecha.trim() ||
//       !recorridoValido ||
//       !Number.isInteger(lugares) ||
//       lugares < 1 ||
//       lugares > 5 ||
//       !estadoValido
//     ) {
//       return res.status(400).render("inscripciones/editar", {
//         titulo: "Editar inscripción",
//         error:
//           "Completá los textos, un recorrido válido, lugares de 1 a 5 y el estado.",
//         id: inscripcion.id,
//         valores,
//       });
//     }
//     res.locals.formularioEdicion = { id: inscripcion.id, valores };
//     const reemplazo = {
//       participante: valores.participante.trim(),
//       recorrido,
//       fecha: valores.fecha.trim(),
//       lugares,
//       estado: valores.estado,
//     };
//     const actualizada = await servicio.reemplazar(inscripcion.id, reemplazo);
//     if (!actualizada) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Inscripción no encontrada",
//         mensaje: "No se encontró la inscripción. No se guardaron cambios.",
//       });
//     }
//     res.redirect(303, "/inscripciones");
//   }
//   async function mostrarCambioParcial(req, res) {
//     const inscripcion = await servicio.obtenerPorId(req.params.id);
//     if (!inscripcion) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Recurso no encontrado",
//         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
//       });
//     }
//     res.render("inscripciones/estado", {
//       titulo: "Cambiar estado",
//       error: null,
//       id: inscripcion.id,
//       valores: { estado: String(inscripcion.estado) },
//     });
//   }
//   async function guardarCambioParcial(req, res) {
//     const inscripcion = await servicio.obtenerPorId(req.params.id);
//     if (!inscripcion) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Recurso no encontrado",
//         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
//       });
//     }
//     const datos = req.body ?? {};
//     const valores = {
//       estado: typeof datos.estado === "string" ? datos.estado : "",
//     };
//     const campoValido =
//       valores.estado === "pendiente" || valores.estado === "confirmada";
//     if (Object.keys(datos).length !== 1 || !campoValido) {
//       return res.status(400).render("inscripciones/estado", {
//         titulo: "Cambiar estado",
//         error: "Enviá únicamente estado con una de las opciones indicadas.",
//         id: inscripcion.id,
//         valores,
//       });
//     }
//     res.locals.formularioParcial = { id: inscripcion.id, valores };
//     const cambios = { estado: valores.estado };
//     const actualizada = await servicio.actualizar(inscripcion.id, cambios);
//     if (!actualizada) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Recurso no encontrado",
//         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
//       });
//     }
//     res.redirect(303, "/inscripciones");
//   }
//   async function mostrarEliminacion(req, res) {
//     const inscripcion = await servicio.obtenerPorId(req.params.id);
//     if (!inscripcion) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Recurso no encontrado",
//         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
//       });
//     }
//     res.render("inscripciones/eliminar", {
//       titulo: "Confirmar eliminación",
//       error: null,
//       inscripcion,
//     });
//   }
//   async function eliminarWeb(req, res) {
//     const inscripcion = await servicio.obtenerPorId(req.params.id);
//     if (!inscripcion) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Recurso no encontrado",
//         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
//       });
//     }
//     const datos = req.body ?? {};
//     if (Object.keys(datos).length !== 1 || datos.confirmar !== "si") {
//       return res.status(400).render("inscripciones/eliminar", {
//         titulo: "Confirmar eliminación",
//         error: "La eliminación requiere confirmar desde este formulario.",
//         inscripcion,
//       });
//     }
//     const eliminado = await servicio.eliminar(inscripcion.id);
//     if (!eliminado) {
//       return res.status(404).render("no-encontrado", {
//         titulo: "Recurso no encontrado",
//         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
//       });
//     }
//     res.redirect(303, "/inscripciones");
//   }
//   async function listarApi(req, res) {
//     const permitidos = ["recorrido", "orden", "pagina", "limite"];
//     for (const campo of Object.keys(req.query)) {
//       if (!permitidos.includes(campo)) {
//         return res.status(400).json({ error: "Parámetro no permitido." });
//       }
//     }
//     const recorrido = req.query.recorrido;
//     if (recorrido !== undefined) {
//       if (typeof recorrido !== "string" || recorrido.trim() === "") {
//         return res
//           .status(400)
//           .json({ error: "El recorrido debe tener contenido." });
//       }
//     }
//     let orden = "participante";
//     if (req.query.orden !== undefined) {
//       orden = req.query.orden;
//       if (
//         orden !== "participante" &&
//         orden !== "lugares-asc" &&
//         orden !== "lugares-desc"
//       ) {
//         return res.status(400).json({ error: "Orden no permitido." });
//       }
//     }
//     let pagina = 1;
//     if (req.query.pagina !== undefined) {
//       if (typeof req.query.pagina !== "string") {
//         return res
//           .status(400)
//           .json({ error: "Enviá un solo valor de pagina." });
//       }
//       pagina = Number(req.query.pagina);
//       if (!Number.isInteger(pagina) || pagina < 1 || pagina > 1000) {
//         return res
//           .status(400)
//           .json({ error: "Página fuera del rango permitido." });
//       }
//     }
//     let limite = 2;
//     if (req.query.limite !== undefined) {
//       if (typeof req.query.limite !== "string") {
//         return res
//           .status(400)
//           .json({ error: "Enviá un solo valor de limite." });
//       }
//       limite = Number(req.query.limite);
//       if (!Number.isInteger(limite) || limite < 1 || limite > 20) {
//         return res
//           .status(400)
//           .json({ error: "Límite fuera del rango permitido." });
//       }
//     }
//     const resultado = await servicio.consultar(
//       recorrido,
//       orden,
//       pagina,
//       limite,
//     );
//     res.json(resultado);
//   }
//   async function obtenerApi(req, res) {
//     const inscripcion = await servicio.obtenerPorId(req.params.id);
//     if (!inscripcion) {
//       return res.status(404).json({ error: "Inscripción no encontrada." });
//     }
//     res.json(inscripcion);
//   }
//   async function crearApi(req, res) {
//     const inscripcion = await servicio.crear(req.inscripcionValidada);
//     res
//       .location(`/api/inscripciones/${inscripcion.id}`)
//       .status(201)
//       .json(inscripcion);
//   }
//   async function reemplazarApi(req, res) {
//     const recurso = await servicio.reemplazar(
//       req.params.id,
//       req.cambiosValidos,
//     );
//     if (!recurso)
//       return res.status(404).json({ error: "Recurso no encontrado." });
//     res.json(recurso);
//   }
//   async function actualizarApi(req, res) {
//     const recurso = await servicio.actualizar(
//       req.params.id,
//       req.cambiosValidos,
//     );
//     if (!recurso)
//       return res.status(404).json({ error: "Recurso no encontrado." });
//     res.json(recurso);
//   }
//   async function eliminarApi(req, res) {
//     const eliminado = await servicio.eliminar(req.params.id);
//     if (!eliminado)
//       return res.status(404).json({ error: "Recurso no encontrado." });
//     res.status(204).end();
//   }
//   return {
//     listar,
//     consultarApi,
//     mostrarFormulario,
//     crear,
//     estado,
//     mostrarEdicion,
//     guardarEdicion,
//     mostrarCambioParcial,
//     guardarCambioParcial,
//     mostrarEliminacion,
//     eliminarWeb,
//     listarApi,
//     obtenerApi,
//     crearApi,
//     reemplazarApi,
//     actualizarApi,
//     eliminarApi,
//   };
// }
// module.exports = { crearControladorInscripciones };
// // const { leerCriterios } = require("../servicios/criterios-inscripciones");

// // function crearControladorInscripciones(servicio) {
// //   async function listar(req, res) {
// //     const inscripciones = await servicio.listar();
// //     res.render("inscripciones/lista", {
// //       titulo: "Inscripciones",
// //       inscripciones,
// //     });
// //   }
// //   async function consultarApi(req, res) {
// //     const criterios = leerCriterios(req.query);
// //     const resultado = await servicio.buscar(criterios);
// //     res.json(resultado);
// //   }

// //   function mostrarFormulario(req, res) {
// //     res.render("inscripciones/nueva", {
// //       titulo: "Nueva inscripción",
// //       error: null,
// //       valores: {},
// //     });
// //   }

// //   async function crear(req, res) {
// //     await servicio.crear(req.inscripcionValidada);
// //     res.redirect("/inscripciones");
// //   }

// //   async function estado(req, res) {
// //     const cantidad = await servicio.contar();
// //     res.json({
// //       servicio: "activo",
// //       inscripciones: cantidad,
// //       solicitudId: res.locals.solicitudId,
// //     });
// //   }

// //   async function listarApi(req, res) {
// //     const permitidos = ["recorrido", "orden", "pagina", "limite"];
// //     for (const campo of Object.keys(req.query)) {
// //       if (!permitidos.includes(campo)) {
// //         return res.status(400).json({ error: "Parámetro no permitido." });
// //       }
// //     }
// //     const recorrido = req.query.recorrido;
// //     if (recorrido !== undefined) {
// //       if (typeof recorrido !== "string" || recorrido.trim() === "") {
// //         return res
// //           .status(400)
// //           .json({ error: "El recorrido debe tener contenido." });
// //       }
// //     }
// //     let orden = "participante";
// //     if (req.query.orden !== undefined) {
// //       orden = req.query.orden;
// //       if (
// //         orden !== "participante" &&
// //         orden !== "lugares-asc" &&
// //         orden !== "lugares-desc"
// //       ) {
// //         return res.status(400).json({ error: "Orden no permitido." });
// //       }
// //     }
// //     let pagina = 1;
// //     if (req.query.pagina !== undefined) {
// //       if (typeof req.query.pagina !== "string") {
// //         return res
// //           .status(400)
// //           .json({ error: "Enviá un solo valor de pagina." });
// //       }
// //       pagina = Number(req.query.pagina);
// //       if (!Number.isInteger(pagina) || pagina < 1 || pagina > 1000) {
// //         return res
// //           .status(400)
// //           .json({ error: "Página fuera del rango permitido." });
// //       }
// //     }
// //     let limite = 2;
// //     if (req.query.limite !== undefined) {
// //       if (typeof req.query.limite !== "string") {
// //         return res
// //           .status(400)
// //           .json({ error: "Enviá un solo valor de limite." });
// //       }
// //       limite = Number(req.query.limite);
// //       if (!Number.isInteger(limite) || limite < 1 || limite > 20) {
// //         return res
// //           .status(400)
// //           .json({ error: "Límite fuera del rango permitido." });
// //       }
// //     }
// //     const resultado = await servicio.consultar(
// //       recorrido,
// //       orden,
// //       pagina,
// //       limite,
// //     );
// //     res.json(resultado);
// //   }

// //   async function obtenerApi(req, res) {
// //     const inscripcion = await servicio.obtenerPorId(req.params.id);
// //     if (!inscripcion) {
// //       return res.status(404).json({ error: "Inscripción no encontrada." });
// //     }
// //     res.json(inscripcion);
// //   }

// //   async function crearApi(req, res) {
// //     const inscripcion = await servicio.crear(req.inscripcionValidada);
// //     res
// //       .location(`/api/inscripciones/${inscripcion.id}`)
// //       .status(201)
// //       .json(inscripcion);
// //   }

// //   async function reemplazarApi(req, res) {
// //     const recurso = await servicio.reemplazar(
// //       req.params.id,
// //       req.cambiosValidos,
// //     );
// //     if (!recurso)
// //       return res.status(404).json({ error: "Recurso no encontrado." });
// //     res.json(recurso);
// //   }

// //   async function actualizarApi(req, res) {
// //     const recurso = await servicio.actualizar(
// //       req.params.id,
// //       req.cambiosValidos,
// //     );
// //     if (!recurso)
// //       return res.status(404).json({ error: "Recurso no encontrado." });
// //     res.json(recurso);
// //   }

// //   async function eliminarApi(req, res) {
// //     const eliminado = await servicio.eliminar(req.params.id);
// //     if (!eliminado)
// //       return res.status(404).json({ error: "Recurso no encontrado." });
// //     res.status(204).end();
// //   }
// //   ///////////////////////////////nuevos
// //   // Muestra el formulario con los datos actuales de una inscripción.
// //   async function mostrarEdicion(req, res) {
// //     // Busca la inscripción usando el ID que viene en la dirección URL.
// //     const inscripcion = await servicio.obtenerPorId(req.params.id);
// //     // Si el ID no corresponde a una inscripción existente, muestra un 404.
// //     if (!inscripcion) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Inscripción no encontrada",
// //         mensaje: "No existe la inscripción que querés editar.",
// //       });
// //     }
// //     // Si existe, renderiza el formulario de edición(editar.ejs) y lo completa con sus datos.
// //     res.render("inscripciones/editar", {
// //       titulo: "Editar inscripción",
// //       error: null,
// //       id: inscripcion.id,
// //       valores: inscripcion,
// //     });
// //   }

// //   // Recibe, valida y guarda los cambios enviados desde el formulario.
// //   async function guardarEdicion(req, res) {
// //     // Vuelve a buscar el registro para confirmar que todavía existe.
// //     const inscripcion = await servicio.obtenerPorId(req.params.id);
// //     // Si ya no existe, informa el error y no intenta guardar los cambios.
// //     if (!inscripcion) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Inscripción no encontrada",
// //         mensaje: "No se encontró la inscripción. No se guardaron cambios.",
// //       });
// //     }

// //     // Toma los datos enviados; si el cuerpo de la solicitud no existe, usa un objeto vacío.
// //     const datos = req.body ?? {};
// //     // Prepara los valores del formulario y acepta solo valores de texto.
// //     // Esto evita procesar directamente valores con un tipo inesperado.
// //     const valores = {
// //       participante:
// //         typeof datos.participante === "string" ? datos.participante : "",
// //       recorrido: typeof datos.recorrido === "string" ? datos.recorrido : "",
// //       fecha: typeof datos.fecha === "string" ? datos.fecha : "",
// //       lugares: typeof datos.lugares === "string" ? datos.lugares : "",
// //       estado: typeof datos.estado === "string" ? datos.estado : "",
// //     };
// //     // Define los únicos nombres de campos que el formulario puede enviar.
// //     const permitidos = [
// //       "participante",
// //       "recorrido",
// //       "fecha",
// //       "lugares",
// //       "estado",
// //     ];
// //     // Revisa si llegaron propiedades que no pertenecen al formulario.
// //     let hayCamposExtra = false;
// //     for (const campo of Object.keys(datos)) {
// //       // Si un nombre no está permitido, marca la solicitud como inválida.
// //       if (!permitidos.includes(campo)) hayCamposExtra = true;
// //     }
// //     // Convierte "lugares" a número; si está vacío, lo convierte en NaN para que falle la validación.
// //     const lugares =
// //       valores.lugares.trim() === "" ? NaN : Number(valores.lugares);
// //     // Quita espacios al comienzo y al final del nombre del recorrido.
// //     const recorrido = valores.recorrido.trim();
// //     // Comprueba que el recorrido sea uno de los dos disponibles.
// //     const recorridoValido =
// //       recorrido === "Sendero del arroyo" || recorrido === "Mirador del bosque";
// //     // Comprueba que el estado pertenezca a las opciones permitidas.
// //     const estadoValido =
// //       valores.estado === "pendiente" || valores.estado === "confirmada";

// //     // Rechaza la solicitud si encuentra campos extra o algún dato inválido.
// //     if (
// //       hayCamposExtra ||
// //       !valores.participante.trim() ||
// //       !valores.fecha.trim() ||
// //       !recorridoValido ||
// //       !Number.isInteger(lugares) ||
// //       lugares < 1 ||
// //       lugares > 5 ||
// //       !estadoValido
// //     ) {
// //       // Devuelve un 400 y vuelve a mostrar el formulario con los valores ingresados.
// //       return res.status(400).render("inscripciones/editar", {
// //         titulo: "Editar inscripción",
// //         error:
// //           "Completá los textos, un recorrido válido, lugares de 1 a 5 y el estado.",
// //         id: inscripcion.id,
// //         valores,
// //       });
// //     }

// //     // Construye el objeto definitivo que se guardará.
// //     // Recorta espacios en los textos y conserva "lugares" como número.
// //     const reemplazo = {
// //       participante: valores.participante.trim(),
// //       recorrido,
// //       fecha: valores.fecha.trim(),
// //       lugares,
// //       estado: valores.estado,
// //     };
// //     console.log("Reemplazo:", reemplazo);
// //     // Reemplaza todos los datos de la inscripción con los valores ya validados.
// //     const actualizada = await servicio.reemplazar(inscripcion.id, reemplazo);
// //     // Si el servicio no pudo reemplazarla (por ejemplo, porque dejó de existir), muestra 404.
// //     if (!actualizada) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Inscripción no encontrada",
// //         mensaje: "No se encontró la inscripción. No se guardaron cambios.",
// //       });
// //     }
// //     // Si se guardó correctamente, redirige a la lista con el código HTTP 303.
// //     res.redirect(303, "/inscripciones");
// //   }
// //   //UNIDAD12
// //   async function mostrarCambioParcial(req, res) {
// //     const inscripcion = await servicio.obtenerPorId(req.params.id);
// //     if (!inscripcion) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Recurso no encontrado",
// //         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
// //       });
// //     }
// //     res.render("inscripciones/estado", {
// //       titulo: "Cambiar estado",
// //       error: null,
// //       id: inscripcion.id,
// //       valores: { estado: String(inscripcion.estado) },
// //     });
// //   }
// //   // cambioestadoformulario
// //   async function guardarCambioParcial(req, res) {
// //     const inscripcion = await servicio.obtenerPorId(req.params.id);
// //     if (!inscripcion) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Recurso no encontrado",
// //         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
// //       });
// //     }
// //     const datos = req.body ?? {};
// //     console.log("datos", datos);
// //     const valores = {
// //       estado: typeof datos.estado === "string" ? datos.estado : "",
// //     };
// //     const campoValido =
// //       valores.estado === "pendiente" || valores.estado === "confirmada";
// //     if (Object.keys(datos).length !== 1 || !campoValido) {
// //       return res.status(400).render("inscripciones/estado", {
// //         titulo: "Cambiar estado",
// //         error: "Enviá únicamente estado con una de las opciones indicadas.",
// //         id: inscripcion.id,
// //         valores,
// //       });
// //     }
// //     res.locals.formularioParcial = { id: inscripcion.id, valores };
// //     const cambios = { estado: valores.estado };
// //     const actualizada = await servicio.actualizar(inscripcion.id, cambios);
// //     if (!actualizada) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Recurso no encontrado",
// //         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
// //       });
// //     }
// //     res.redirect(303, "/inscripciones");
// //   }
// //   //mostrar formulario eliminar.ejs
// //   async function mostrarEliminacion(req, res) {
// //     const inscripcion = await servicio.obtenerPorId(req.params.id);
// //     if (!inscripcion) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Recurso no encontrado",
// //         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
// //       });
// //     }
// //     res.render("inscripciones/eliminar", {
// //       titulo: "Confirmar eliminación",
// //       error: null,
// //       inscripcion,
// //     });
// //   }
// //   //eliminar formulario
// //   async function eliminarWeb(req, res) {
// //     const inscripcion = await servicio.obtenerPorId(req.params.id);
// //     if (!inscripcion) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Recurso no encontrado",
// //         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
// //       });
// //     }
// //     const datos = req.body ?? {};
// //     console.log("datos", datos);
// //     if (Object.keys(datos).length !== 1 || datos.confirmar !== "si") {
// //       return res.status(400).render("inscripciones/eliminar", {
// //         titulo: "Confirmar eliminación",
// //         error: "La eliminación requiere confirmar desde este formulario.",
// //         inscripcion,
// //       });
// //     }
// //     const eliminado = await servicio.eliminar(inscripcion.id);
// //     if (!eliminado) {
// //       return res.status(404).render("no-encontrado", {
// //         titulo: "Recurso no encontrado",
// //         mensaje: "No existe el registro solicitado. No se guardaron cambios.",
// //       });
// //     }
// //     res.redirect(303, "/inscripciones");
// //   }

// //   return {
// //     eliminarWeb,
// //     mostrarEliminacion,
// //     guardarCambioParcial,
// //     mostrarCambioParcial,
// //     listar,
// //     mostrarFormulario,
// //     crear,
// //     estado,
// //     listarApi,
// //     obtenerApi,
// //     crearApi,
// //     reemplazarApi,
// //     actualizarApi,
// //     eliminarApi,
// //     mostrarEdicion,
// //     guardarEdicion,
// //     consultarApi,
// //   };
// // }
// // module.exports = { crearControladorInscripciones };
