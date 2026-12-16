const { exigirSesion } = require("../middleware/autenticacion");
const express = require("express");
const {
 prepararAreaCaminatas,
 validarInscripcion,
} = require("../middleware/inscripciones");
function crearRouterInscripciones(controlador) {
 const router = express.Router();
 router.get("/:id/autor", exigirSesion, controlador.mostrarAutor);
 router.use(prepararAreaCaminatas);
 router.get("/", controlador.listar);
 router.get("/nueva", exigirSesion, controlador.mostrarFormulario);
 router.get("/:id/editar", exigirSesion, controlador.mostrarEdicion);
 router.post("/:id/editar", exigirSesion, controlador.guardarEdicion);
 router.post("/", exigirSesion, validarInscripcion, controlador.crear);
 router.get("/:id/estado", exigirSesion, controlador.mostrarCambioParcial);
 router.post("/:id/estado", exigirSesion, controlador.guardarCambioParcial);
 router.get("/:id/eliminar", exigirSesion, controlador.mostrarEliminacion);
 router.post("/:id/eliminar", exigirSesion, controlador.eliminarWeb);
 return router;
}
module.exports = { crearRouterInscripciones };
// const { exigirSesion } = require("../middleware/autenticacion");
// const express = require("express");
// const {
//  prepararAreaCaminatas,
//  validarInscripcion,
// } = require("../middleware/inscripciones");
// function crearRouterInscripciones(controlador) {
//  const router = express.Router();
//  router.use(prepararAreaCaminatas);
//  router.get("/", controlador.listar);
//  router.get("/nueva", exigirSesion, controlador.mostrarFormulario);
//  router.get("/:id/editar", exigirSesion, controlador.mostrarEdicion);
//  router.post("/:id/editar", exigirSesion, controlador.guardarEdicion);
//  router.post("/", exigirSesion, validarInscripcion, controlador.crear);
//  router.get("/:id/estado", exigirSesion, controlador.mostrarCambioParcial);
//  router.post("/:id/estado", exigirSesion, controlador.guardarCambioParcial);
//  router.get("/:id/eliminar", exigirSesion, controlador.mostrarEliminacion);
//  router.post("/:id/eliminar", exigirSesion, controlador.eliminarWeb);
//  return router;
// }

/////////////////////////////////////////////////
// module.exports = { crearRouterInscripciones };
// const express = require("express");
// const {
//   prepararAreaCaminatas,
//   validarInscripcion,
// } = require("../middleware/inscripciones");
// // RUTAS FRONTEND renderiza vistas EJS
// function crearRouterInscripciones(controlador) {
//   const router = express.Router();
//   router.use(prepararAreaCaminatas);
//   router.get("/", controlador.listar);
//   router.get("/nueva", controlador.mostrarFormulario);
//   router.post("/", validarInscripcion, controlador.crear);
//   //rutas nuevas
//   //localhost:3000/inscripciones/:id/editar
//   router.get("/:id/editar", controlador.mostrarEdicion);
//   router.post("/:id/editar", controlador.guardarEdicion);
//   //rutas estado
//   router.get("/:id/estado", controlador.mostrarCambioParcial);
//   router.post("/:id/estado", controlador.guardarCambioParcial);
//   //rutas eliminar
//   router.get("/:id/eliminar", controlador.mostrarEliminacion);
//   router.post("/:id/eliminar", controlador.eliminarWeb);
//   return router;
// }

// module.exports = { crearRouterInscripciones };
