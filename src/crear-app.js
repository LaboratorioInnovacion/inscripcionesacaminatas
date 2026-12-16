const { crearServicioClima } = require("./servicios/clima");
const { crearControladorClima } = require("./controladores/clima");

const helmet = require("helmet");
const { protegerFormularios } = require("./middleware/csrf");
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const path = require("node:path");
const {
  crearIdentificadorSolicitud,
  medirDuracion,
} = require("./middleware/solicitudes");
const { crearManejadorErrores } = require("./middleware/errores");
const {
  crearControladorInscripciones,
} = require("./controladores/inscripciones");
const { crearRouterInscripciones } = require("./rutas/inscripciones");
const { crearRouterInscripcionesApi } = require("./rutas/inscripciones-api");
const { crearRouterAuth, crearRouterAuthApi } = require("./rutas/auth");
const { crearSesion, compartirUsuario } = require("./config/sesion");
function crearApp({ servicioInscripciones, formatoRegistro }) {
  const app = express();
  const clima = crearControladorClima(crearServicioClima());

  // const clima = crearServicioClima();

  app.locals.usuario = null;
  app.locals.csrfToken = "";
  const controlador = crearControladorInscripciones(servicioInscripciones);
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));
  app.set("layout", "layouts/main");
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "upgrade-insecure-requests":
            process.env.NODE_ENV === "production" ? [] : null,
        },
      },
      strictTransportSecurity: process.env.NODE_ENV === "production",
    }),
  );
  app.use(morgan(formatoRegistro));
  app.use(crearIdentificadorSolicitud());
  app.use(medirDuracion);
  app.use(expressLayouts);
  app.use(express.static(path.join(__dirname, "..", "public")));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(crearSesion());
  app.use(compartirUsuario);
  app.use(protegerFormularios);
  app.use("/auth", crearRouterAuth());
  app.use("/api/auth", crearRouterAuthApi());
  app.get("/", (req, res) => {
    res.render("inicio", { titulo: "Caminatas del valle" });
  });
  app.get("/estado", controlador.estado);
  app.get("/clima", clima.mostrar);
  app.get("/api/clima", clima.responderApi);

  // app.get("/clima", async (req, res) => {
  //   const resultado = await clima.consultarClima();
  //   res.status(resultado.estado).render("clima", {
  //     titulo: "Clima de la ciudad",
  //     clima: resultado.datos,
  //     error: resultado.error,
  //   });
  // });
  // app.get("/api/clima", async (req, res) => {
  //   const resultado = await clima.consultarClima();
  //   if (resultado.error) {
  //     return res.status(resultado.estado).json({ error: resultado.error });
  //   }
  //   res.status(resultado.estado).json(resultado.datos);
  // });

  app.use("/api/inscripciones", crearRouterInscripcionesApi(controlador));
  app.use("/inscripciones", crearRouterInscripciones(controlador));
  app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "Ruta no encontrada." });
    }
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      mensaje: "La dirección solicitada no existe.",
    });
  });
  app.use(
    crearManejadorErrores({
      vistaFormulario: "inscripciones/nueva",
      tituloFormulario: "Nueva inscripción",
    }),
  );
  return app;
}
module.exports = { crearApp };

// const { protegerFormularios } = require("./middleware/csrf");
// const express = require("express");
// const expressLayouts = require("express-ejs-layouts");
// const morgan = require("morgan");
// const path = require("node:path");
// const {
//   crearIdentificadorSolicitud,
//   medirDuracion,
// } = require("./middleware/solicitudes");
// // Centraliza el tratamiento de errores de las rutas y operaciones.
// const { crearManejadorErrores } = require("./middleware/errores");
// const {
//   crearControladorInscripciones,
// } = require("./controladores/inscripciones");
// const { crearRouterInscripciones } = require("./rutas/inscripciones");
// // Define los endpoints JSON para consultar y modificar inscripciones desde clientes API.
// const { crearRouterInscripcionesApi } = require("./rutas/inscripciones-api");
// const { crearRouterAuth, crearRouterAuthApi } = require("./rutas/auth");
// const { crearSesion,compartirUsuario } = require("./config/sesion");

// function crearApp({ servicioInscripciones, formatoRegistro }) {
//   const app = express();
//   app.locals.usuario = null;
//   const controlador = crearControladorInscripciones(servicioInscripciones);
//   app.set("view engine", "ejs");
//   app.set("views", path.join(__dirname, "..", "views"));
//   app.set("layout", "layouts/main");
//   app.use(morgan(formatoRegistro));
//   app.use(crearIdentificadorSolicitud());
//   app.use(medirDuracion);
//   app.use(expressLayouts);
//   app.use(express.static(path.join(__dirname, "..", "public")));
//   app.use(express.urlencoded({ extended: false }));
//   app.use(express.json());
//   app.use(crearSesion());
//   app.use(compartirUsuario);
//   app.use(protegerFormularios);

//   // Rutas de autenticación de usuarios.
//   app.use("/auth", crearRouterAuth());
//   app.use("/api/auth", crearRouterAuthApi());

//   app.get("/", (req, res) => {
//     res.render("inicio", { titulo: "Caminatas del valle" });
//   });
//   app.get("/estado", controlador.estado);
//   // API backend: operaciones CRUD de inscripciones con respuestas JSON.
//   app.use("/api/inscripciones", crearRouterInscripcionesApi(controlador));
//   // Frontend: rutas que muestran y procesan los formularios de inscripciones.
//   app.use("/inscripciones", crearRouterInscripciones(controlador));
//   app.use((req, res) => {
//     // Las rutas inexistentes de la API reciben JSON; las demás muestran una página HTML.
//     if (req.path.startsWith("/api/")) {
//       return res.status(404).json({ error: "Ruta no encontrada." });
//     }
//     res.status(404).render("no-encontrado", {
//       titulo: "Página no encontrada",
//       mensaje: "La dirección solicitada no existe.",
//     });
//   });
//   // Va después de las rutas para recibir los errores que estas transmitan a Express.
//   app.use(
//     crearManejadorErrores({
//       vistaFormulario: "inscripciones/nueva",
//       tituloFormulario: "Nueva inscripción",
//     }),
//   );
//   return app;
// }
// module.exports = { crearApp };

// // const express = require("express");
// // const expressLayouts = require("express-ejs-layouts");
// // const morgan = require("morgan");
// // const path = require("node:path");
// // const { crearControladorInscripciones } = require("./controladores/inscripciones");
// // const { crearRouterInscripciones } = require("./rutas/inscripciones");
// // const {
// //   crearIdentificadorSolicitud,
// //   medirDuracion,
// // } = require("./middleware/solicitudes");
// // //creaapp recibe un objeto con dos propiedades: servicioInscripciones y formatoRegistro.
// // //servicioInscripciones es un objeto que proporciona métodos para gestionar inscripciones a caminatas.
// // //formatoRegistro es una cadena que indica el formato de registro que se utilizará para
// // //el middleware de registro morgan.
// // function crearApp({ servicioInscripciones, formatoRegistro }) {
// //   const app = express();
// //   const controlador = crearControladorInscripciones(servicioInscripciones);

// //   app.set("view engine", "ejs");
// //   app.set("views", path.join(__dirname, "..", "views"));
// //   app.set("layout", "layouts/main");

// //   app.use(morgan(formatoRegistro));
// //   app.use(crearIdentificadorSolicitud());
// //   app.use(medirDuracion);
// //   app.use(expressLayouts);
// //   app.use(express.static(path.join(__dirname, "..", "public")));
// //   app.use(express.urlencoded({ extended: false }));
// //   app.use(express.json());

// //   app.get("/", (req, res) => {
// //     res.render("inicio", { titulo: "Caminatas del valle" });
// //   });

// //   app.get("/estado", controlador.estado);
// //   app.use("/inscripciones", crearRouterInscripciones(controlador));

// //   app.use((req, res) => {
// //     res.status(404).render("no-encontrado", {
// //       titulo: "Página no encontrada",
// //       mensaje: "No existe una página para esa dirección.",
// //     });
// //   });

// //   return app;
// // }

// // module.exports = { crearApp };
