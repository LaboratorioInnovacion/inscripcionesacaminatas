const mongoose = require("mongoose");
const { Inscripcion } = require("../modelos/inscripcion");
function representarInscripcion(documento) {
  return {
    id: documento._id.toString(),
    propietario: documento.propietario?.toString() ?? null,
    participante: documento.participante,
    recorrido: documento.recorrido,
    fecha: documento.fecha,
    lugares: documento.lugares,
    estado: documento.estado,
  };
}
function escaparTexto(texto) {
  const especiales = "\\^$.*+?()[]{}|";
  let literal = "";
  for (const caracter of texto) {
    if (especiales.includes(caracter)) literal += "\\";
    literal += caracter;
  }
  return literal;
}
function comprobarId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    const error = new Error("Identificador inválido");
    error.codigo = "ID_INVALIDO";
    throw error;
  }
}
function crearServicioInscripcionesMongo() {
  async function comprobarPropiedad(id, usuarioId) {
    comprobarId(id);
    if (!mongoose.isObjectIdOrHexString(usuarioId)) {
      const error = new Error("Iniciá sesión para continuar.");
      error.estadoPermiso = 401;
      throw error;
    }
    const documento = await Inscripcion.findById(id).lean();
    if (!documento) {
      const error = new Error("El registro no existe.");
      error.estadoPermiso = 404;
      throw error;
    }
    if (documento.propietario?.toString() !== usuarioId) {
      const error = new Error(
        "Solo la cuenta creadora puede realizar esta acción.",
      );
      error.estadoPermiso = 403;
      throw error;
    }
    return documento;
  }
  async function obtenerAutor(id, usuarioId) {
    await comprobarPropiedad(id, usuarioId);
    const documento = await Inscripcion.findOne({
      _id: id,
      propietario: usuarioId,
    })
      .populate("propietario", "email")
      .lean();
    if (!documento?.propietario) return null;
    return {
      id: documento.propietario._id.toString(),
      email: documento.propietario.email,
    };
  }
  async function listar() {
    const documentos = await Inscripcion.find({}).lean();
    return documentos.map(representarInscripcion);
  }
  async function contar() {
    return await Inscripcion.countDocuments({});
  }
  async function obtenerPorId(id) {
    comprobarId(id);
    const documento = await Inscripcion.findById(id).lean();
    return documento ? representarInscripcion(documento) : null;
  }
  async function crear(datos, usuarioId) {
    const documento = await Inscripcion.create({
      propietario: usuarioId,
      participante: datos.participante,
      recorrido: datos.recorrido,
      fecha: datos.fecha,
      lugares: datos.lugares,
    });
    return representarInscripcion(documento);
  }
  // async function reemplazar(id, datos) {
  //   comprobarId(id);
  //   const reemplazo = {
  //     participante: datos.participante,
  //     recorrido: datos.recorrido,
  //     fecha: datos.fecha,
  //     lugares: datos.lugares,
  //     estado: datos.estado,
  //   };
  //   const documento = await Inscripcion.findOneAndReplace(
  //     { _id: id },
  //     reemplazo,
  //     { runValidators: true, returnDocument: "after", upsert: false },
  //   );
  //   return documento ? representarInscripcion(documento) : null;
  // }
  async function reemplazar(id, datos, usuarioId) {
    await comprobarPropiedad(id, usuarioId);
    const reemplazo = {
      propietario: usuarioId,
      participante: datos.participante,
      recorrido: datos.recorrido,
      fecha: datos.fecha,
      lugares: datos.lugares,
      estado: datos.estado,
    };
    const documento = await Inscripcion.findOneAndReplace(
      { _id: id, propietario: usuarioId },
      reemplazo,
      { runValidators: true, returnDocument: "after", upsert: false },
    );
    return documento ? representarInscripcion(documento) : null;
  }
  async function actualizar(id, datos, usuarioId) {
    await comprobarPropiedad(id, usuarioId);
    const cambios = {};
    for (const campo of ["lugares", "estado"]) {
      if (Object.hasOwn(datos, campo)) cambios[campo] = datos[campo];
    }
    if (Object.keys(cambios).length === 0) {
      const error = new Error("Actualización vacía");
      error.codigo = "ENTRADA_INVALIDA";
      throw error;
    }
    const documento = await Inscripcion.findOneAndUpdate(
      { _id: id, propietario: usuarioId },
      { $set: cambios },
      { runValidators: true, returnDocument: "after", upsert: false },
    );
    return documento ? representarInscripcion(documento) : null;
  }

  // async function eliminar(id) {
  //   comprobarId(id);
  //   const resultado = await Inscripcion.deleteOne({ _id: id });
  //   return resultado.deletedCount === 1;
  // }
  async function eliminar(id, usuarioId) {
    await comprobarPropiedad(id, usuarioId);
    const resultado = await Inscripcion.deleteOne({
      _id: id,
      propietario: usuarioId,
    });
    return resultado.deletedCount === 1;
  }

  async function buscar(criterios) {
    const filtro = {};
    //
    if (criterios.q !== "") {
      filtro.participante = {
        $regex: escaparTexto(criterios.q),
        $options: "i",
      };
    }
    if (criterios.recorrido !== "") {
      filtro.recorrido = criterios.recorrido;
    }
    let ordenMongo = { participante: 1, _id: 1 };
    if (criterios.orden === "lugares-asc") {
      ordenMongo = { lugares: 1, _id: 1 };
    }
    if (criterios.orden === "lugares-desc") {
      ordenMongo = { lugares: -1, _id: 1 };
    }
    const total = await Inscripcion.countDocuments(filtro);
    // lo que hace salto es saltar los primeros (pagina - 1) * limite documentos, para mostrar la pagina que corresponde
    const salto = (criterios.pagina - 1) * criterios.limite;
    // sort(ordenMongo) ordena los documentos según el criterio de ordenamiento que se haya definido,
    // ya sea por participante, lugares-asc o lugares-desc
    const documentos = await Inscripcion.find(filtro)
      .sort(ordenMongo)
      //skip(salto) salta los primeros (pagina - 1) * limite documentos, para mostrar la pagina que corresponde
      .skip(salto)
      //limit(criterios.limite) limita la cantidad de documentos que se van a mostrar en la página actual
      .limit(criterios.limite)
      .lean();
    return {
      datos: documentos.map(representarInscripcion),
      pagina: criterios.pagina,
      limite: criterios.limite,
      total,
      //math.ceil(total / criterios.limite) calcula la cantidad de páginas que se van a mostrar según la
      //cantidad total de documentos y el límite de documentos por página
      paginas: Math.ceil(total / criterios.limite),
    };
  }
  async function consultar(
    recorrido,
    orden = "participante",
    pagina = 1,
    limite = 2,
  ) {
    const filtro = {};
    if (recorrido !== undefined) {
      filtro.recorrido = recorrido.trim();
    }
    let ordenMongo = { participante: 1, _id: 1 };
    if (orden === "lugares-asc") {
      ordenMongo = { lugares: 1, _id: 1 };
    }
    if (orden === "lugares-desc") {
      ordenMongo = { lugares: -1, _id: 1 };
    }
    const salto = (pagina - 1) * limite;
    const total = await Inscripcion.countDocuments(filtro);
    //
    const documentos = await Inscripcion.find(filtro)
      .select("participante recorrido fecha lugares estado")
      // Ordena los documentos según el criterio de ordenamiento que se haya definido
      .sort(ordenMongo)
      .skip(salto)
      .limit(limite)
      .lean();
    return {
      datos: documentos.map(representarInscripcion),
      pagina,
      limite,
      total,
      // math.ceil(total / limite) calcula la cantidad de páginas que se van a mostrar según la
      // cantidad total de documentos y el límite de documentos por página
      paginas: Math.ceil(total / limite),
    };
  }
  return {
    obtenerAutor,
    comprobarPropiedad,
    listar,
    contar,
    obtenerPorId,
    crear,
    reemplazar,
    actualizar,
    eliminar,
    consultar,
    buscar,
  };
}
module.exports = { crearServicioInscripcionesMongo };
// const mongoose = require("mongoose");
// const { Inscripcion } = require("../modelos/inscripcion");

// function representarInscripcion(documento) {
//   return {
//     id: documento._id.toString(),
//     participante: documento.participante,
//     recorrido: documento.recorrido,
//     fecha: documento.fecha,
//     lugares: documento.lugares,
//     estado: documento.estado,
//   };
// }
// function escaparTexto(texto) {
//   const especiales = "\\^$.*+?()[]{}|";
//   let literal = "";
//   for (const caracter of texto) {
//     if (especiales.includes(caracter)) literal += "\\";
//     literal += caracter;
//   }
//   return literal;
// }

// function comprobarId(id) {
//   if (!mongoose.isObjectIdOrHexString(id)) {
//     const error = new Error("Identificador inválido");
//     error.codigo = "ID_INVALIDO";
//     throw error;
//   }
// }
// function crearServicioInscripcionesMongo() {
//   async function listar() {
//     const documentos = await Inscripcion.find({}).lean();
//     return documentos.map(representarInscripcion);
//   }

//   async function contar() {
//     return await Inscripcion.countDocuments({});
//   }

//   async function obtenerPorId(id) {
//     comprobarId(id);
//     const documento = await Inscripcion.findById(id).lean();
//     return documento ? representarInscripcion(documento) : null;
//   }

//   async function crear(datos) {
//     const documento = await Inscripcion.create({
//       participante: datos.participante,
//       recorrido: datos.recorrido,
//       fecha: datos.fecha,
//       lugares: datos.lugares,
//     });
//     return representarInscripcion(documento);
//   }

//   async function reemplazar(id, datos) {
//     comprobarId(id);
//     const reemplazo = {
//       participante: datos.participante,
//       recorrido: datos.recorrido,
//       fecha: datos.fecha,
//       lugares: datos.lugares,
//       estado: datos.estado,
//     };
//     const documento = await Inscripcion.findOneAndReplace(
//       { _id: id },
//       reemplazo,
//       { runValidators: true, returnDocument: "after", upsert: false },
//     );
//     return documento ? representarInscripcion(documento) : null;
//   }

//   async function actualizar(id, datos) {
//     comprobarId(id);
//     const cambios = {};
//     for (const campo of ["lugares", "estado"]) {
//       if (Object.hasOwn(datos, campo)) cambios[campo] = datos[campo];
//     }
//     if (Object.keys(cambios).length === 0) {
//       const error = new Error("Actualización vacía");
//       error.codigo = "ENTRADA_INVALIDA";
//       throw error;
//     }

//     const documento = await Inscripcion.findOneAndUpdate(
//       { _id: id },
//       { $set: cambios },
//       { runValidators: true, returnDocument: "after", upsert: false },
//     );
//     return documento ? representarInscripcion(documento) : null;
//   }

//   async function eliminar(id) {
//     comprobarId(id);
//     const resultado = await Inscripcion.deleteOne({ _id: id });
//     return resultado.deletedCount === 1;
//   }

//   async function buscar(criterios) {
//     const filtro = {};
//     if (criterios.q !== "") {
//       filtro.participante = {
//         $regex: escaparTexto(criterios.q),
//         $options: "i",
//       };
//     }
//     if (criterios.recorrido !== "") {
//       filtro.recorrido = criterios.recorrido;
//     }
//     let ordenMongo = { participante: 1, _id: 1 };
//     if (criterios.orden === "lugares-asc") {
//       ordenMongo = { lugares: 1, _id: 1 };
//     }
//     if (criterios.orden === "lugares-desc") {
//       ordenMongo = { lugares: -1, _id: 1 };
//     }
//     const documentos = await Inscripcion.find(filtro).sort(ordenMongo).lean();
//     return documentos.map(representarInscripcion);
//   }
//   async function consultar(
//     recorrido,
//     orden = "participante",
//     pagina = 1,
//     limite = 2,
//   ) {
//     const filtro = {};
//     if (recorrido !== undefined) {
//       filtro.recorrido = recorrido.trim();
//     }
//     let ordenMongo = { participante: 1, _id: 1 };
//     if (orden === "lugares-asc") {
//       ordenMongo = { lugares: 1, _id: 1 };
//     }
//     if (orden === "lugares-desc") {
//       ordenMongo = { lugares: -1, _id: 1 };
//     }
//     const salto = (pagina - 1) * limite;
//     const total = await Inscripcion.countDocuments(filtro);
//     const documentos = await Inscripcion.find(filtro)
//       .select("participante recorrido fecha lugares estado")
//       .sort(ordenMongo)
//       .skip(salto)
//       .limit(limite)
//       .lean();
//     return {
//       datos: documentos.map(representarInscripcion),
//       pagina,
//       limite,
//       total,
//       paginas: Math.ceil(total / limite),
//     };
//   }

//   return {
//     listar,
//     contar,
//     obtenerPorId,
//     crear,
//     reemplazar,
//     actualizar,
//     eliminar,
//     consultar,
//     buscar,
//   };
// }
// module.exports = { crearServicioInscripcionesMongo };

// // const mongoose = require("mongoose");
// // const { Inscripcion } = require("../modelos/inscripcion");
// // function representarInscripcion(documento) {
// //   return {
// //     id: documento._id.toString(),
// //     participante: documento.participante,
// //     recorrido: documento.recorrido,
// //     fecha: documento.fecha,
// //     lugares: documento.lugares,
// //     estado: documento.estado,
// //   };
// // }

// // function crearServicioInscripcionesMongo() {

// //   async function listar(recorrido) {
// //     const filtro = {};
// //     if (recorrido !== undefined) {
// //       if (typeof recorrido !== "string" || !recorrido.trim()) {
// //         const error = new Error("Recorrido inválido");
// //         error.codigo = "FILTRO_INVALIDO";
// //         throw error;
// //       }
// //       filtro.recorrido = recorrido.trim();
// //     }
// //     const documentos = await Inscripcion.find(filtro).lean();
// //     return documentos.map(representarInscripcion);
// //   }

// //   async function contar() {
// //     return await Inscripcion.countDocuments({});
// //   }

// //   async function obtenerPorId(id) {
// //     if (!mongoose.isObjectIdOrHexString(id)) {
// //       const error = new Error("Identificador inválido");
// //       error.codigo = "ID_INVALIDO";
// //       throw error;
// //     }
// //     const documento = await Inscripcion.findById(id).lean();
// //     return documento ? representarInscripcion(documento) : null;
// //   }

// //   async function crear(datos) {
// //     const documento = await Inscripcion.create({
// //       participante: datos.participante,
// //       recorrido: datos.recorrido,
// //       fecha: datos.fecha,
// //       lugares: datos.lugares,
// //     });
// //     return representarInscripcion(documento);
// //   }
// //   return { listar, contar, obtenerPorId, crear };

// // }
// // module.exports = { crearServicioInscripcionesMongo };
