const { exigirSesion } = require("../middleware/autenticacion");
const express = require("express");
const { validarInscripcion } = require("../middleware/inscripciones");
const {
  validarCambioInscripcion,
} = require("../middleware/cambios-inscripciones");
function crearRouterInscripcionesApi(controlador) {
  const router = express.Router();
  router.get("/:id/autor", exigirSesion, controlador.autorApi);
  router.get("/", controlador.listarApi);
  router.get("/consulta", controlador.consultarApi);
  router.get("/:id", controlador.obtenerApi);
  router.post("/", exigirSesion, validarInscripcion, controlador.crearApi);
  router.put(
    "/:id",
    exigirSesion,
    validarCambioInscripcion,
    controlador.reemplazarApi,
  );
  router.patch(
    "/:id",
    exigirSesion,
    validarCambioInscripcion,
    controlador.actualizarApi,
  );
  router.delete("/:id", exigirSesion, controlador.eliminarApi);
  return router;
}
module.exports = { crearRouterInscripcionesApi };
// const { exigirSesion } = require("../middleware/autenticacion");
// const express = require("express");
// const { validarInscripcion } = require("../middleware/inscripciones");
// const {
//   validarCambioInscripcion,
// } = require("../middleware/cambios-inscripciones");
// function crearRouterInscripcionesApi(controlador) {
//   const router = express.Router();
//   router.get("/", controlador.listarApi);
//   router.get("/consulta", controlador.consultarApi);
//   router.get("/:id", controlador.obtenerApi);
//   router.post("/", exigirSesion, validarInscripcion, controlador.crearApi);
//   router.put(
//     "/:id",
//     exigirSesion,
//     validarCambioInscripcion,
//     controlador.reemplazarApi,
//   );
//   router.patch(
//     "/:id",
//     exigirSesion,
//     validarCambioInscripcion,
//     controlador.actualizarApi,
//   );
//   router.delete("/:id", exigirSesion, controlador.eliminarApi);
//   return router;
// }
// module.exports = { crearRouterInscripcionesApi };
// // const express = require("express");
// // const { validarInscripcion } = require("../middleware/inscripciones");
// // const {
// //   validarCambioInscripcion,
// // } = require("../middleware/cambios-inscripciones");
// // function crearRouterInscripcionesApi(controlador) {
// //   const router = express.Router();
// //   router.get("/", controlador.listarApi);
// //   router.get("/consulta", controlador.consultarApi);
// //   router.get("/:id", controlador.obtenerApi);
// //   router.post("/", validarInscripcion, controlador.crearApi);
// //   router.put("/:id", validarCambioInscripcion, controlador.reemplazarApi);
// //   router.patch("/:id", validarCambioInscripcion, controlador.actualizarApi);
// //   router.delete("/:id", controlador.eliminarApi);
// //   return router;
// // }
// // module.exports = { crearRouterInscripcionesApi };

// // const express = require("express");
// // const { validarInscripcion } = require("../middleware/inscripciones");
// // const {
// //   validarCambioInscripcion,
// // } = require("../middleware/cambios-inscripciones");
// // function crearRouterInscripcionesApi(controlador) {
// //   const router = express.Router();
// //   router.get("/", controlador.listarApi);
// //   router.get("/consulta", controlador.consultarApi);
// //   router.get("/:id", controlador.obtenerApi);
// //   router.post("/", validarInscripcion, controlador.crearApi);
// //   router.put("/:id", validarCambioInscripcion, controlador.reemplazarApi);
// //   router.patch("/:id", validarCambioInscripcion, controlador.actualizarApi);
// //   router.delete("/:id", controlador.eliminarApi);
// //   return router;
// // }
// // module.exports = { crearRouterInscripcionesApi };
// // // const express = require("express");
// // // const { validarInscripcion } = require("../middleware/inscripciones");
// // // const {
// // //   validarCambioInscripcion,
// // // } = require("../middleware/cambios-inscripciones");
// // // //rutas API backend /api/inscripciones
// // // function crearRouterInscripcionesApi(controlador) {
// // //   const router = express.Router();

// // //   router.get("/", controlador.listarApi);
// // //   router.get("/consulta", controlador.consultarApi);
// // //   router.get("/:id", controlador.obtenerApi);
// // //   router.post("/", validarInscripcion, controlador.crearApi);

// // //   router.put("/:id", validarCambioInscripcion, controlador.reemplazarApi);
// // //   router.patch("/:id", validarCambioInscripcion, controlador.actualizarApi);
// // //   router.delete("/:id", controlador.eliminarApi);

// // //   return router;
// // // }
// // // module.exports = { crearRouterInscripcionesApi };
// // // const express = require("express");
// // // const { validarInscripcion } = require("../middleware/inscripciones");

// // // function crearRouterInscripcionesApi(controlador) {
// // //   const router = express.Router();

// // //   //locahost:3000/api/inscripciones/
// // //   router.get("/", controlador.listarApi);
// // //   //locahost:3000/api/inscripciones/:id
// // //   router.get("/:id", controlador.obtenerApi);
// // //   //locahost:3000/api/inscripciones/
// // //   //   {
// // //   //     "participante" :"martin"
// // //   //      ...
// // //   //   }
// // //   router.post("/", validarInscripcion, controlador.crearApi);
// // //   return router;
// // // }
// // // module.exports = { crearRouterInscripcionesApi };
