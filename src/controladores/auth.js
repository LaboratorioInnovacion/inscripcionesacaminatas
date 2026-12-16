const { nombreCookie, opcionesCookie } = require("../config/sesion");
const usuarios = require("../servicios/usuarios");
function esApi(req) {
  return req.baseUrl === "/api/auth";
}
function mostrarRegistro(req, res) {
  res.render("auth/registro", { titulo: "Crear cuenta", error: "", email: "" });
}
async function registrar(req, res) {
  const usuario = await usuarios.registrar(req.body);
  if (esApi(req)) return res.status(201).json({ usuario });
  res
    .status(201)
    .render("auth/registrado", {
      titulo: "Cuenta creada",
      email: usuario.email,
    });
}
function manejarErrorAuth(error, req, res, next) {
  if (!error.estadoAuth) return next(error);
  if (esApi(req))
    return res.status(error.estadoAuth).json({ error: error.message });
  const email = typeof req.body?.email === "string" ? req.body.email : "";
  const esLogin = req.path === "/login";
  res
    .status(error.estadoAuth)
    .render(esLogin ? "auth/login" : "auth/registro", {
      titulo: esLogin ? "Iniciar sesión" : "Crear cuenta",
      error: error.message,
      email,
    });
}
function mostrarLogin(req, res) {
  res.render("auth/login", { titulo: "Iniciar sesión", error: "", email: "" });
}
async function ingresar(req, res, next) {
  const usuario = await usuarios.autenticar(req.body);
  req.session.regenerate((error) => {
    if (error) return next(error);
    req.session.usuario = usuario;
    req.session.save((fallo) => {
      if (fallo) return next(fallo);
      if (esApi(req)) return res.json({ usuario });
      res.redirect(303, "/inscripciones");
    });
  });
}
function verSesion(req, res) {
  if (!req.session.usuario)
    return res.status(401).json({ error: "Iniciá sesión." });
  res.json({ usuario: req.session.usuario });
}
function salir(req, res, next) {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie(nombreCookie, opcionesCookie);
    if (esApi(req)) return res.sendStatus(204);
    res.redirect(303, "/auth/login");
  });
}
module.exports = {
  mostrarRegistro,
  registrar,
  mostrarLogin,
  ingresar,
  verSesion,
  salir,
  manejarErrorAuth,
};
// const usuarios = require("../servicios/usuarios");
// function esApi(req) {
//   return req.baseUrl === "/api/auth";
// }
// function mostrarRegistro(req, res) {
//   res.render("auth/registro", { titulo: "Crear cuenta", error: "", email: "" });
// }
// async function registrar(req, res) {
//   const usuario = await usuarios.registrar(req.body);
//   if (esApi(req)) return res.status(201).json({ usuario });
//   res
//     .status(201)
//     .render("auth/registrado", {
//       titulo: "Cuenta creada",
//       email: usuario.email,
//     });
// }
// function manejarErrorAuth(error, req, res, next) {
//   if (!error.estadoAuth) return next(error);
//   if (esApi(req))
//     return res.status(error.estadoAuth).json({ error: error.message });
//   const email = typeof req.body?.email === "string" ? req.body.email : "";
//   const esLogin = req.path === "/login";
//   res
//     .status(error.estadoAuth)
//     .render(esLogin ? "auth/login" : "auth/registro", {
//       titulo: esLogin ? "Iniciar sesión" : "Crear cuenta",
//       error: error.message,
//       email,
//     });
// }
// function mostrarLogin(req, res) {
//   res.render("auth/login", { titulo: "Iniciar sesión", error: "", email: "" });
// }
// async function ingresar(req, res, next) {
//   const usuario = await usuarios.autenticar(req.body);
//   req.session.regenerate((error) => {
//     if (error) return next(error);
//     req.session.usuario = usuario;
//     req.session.save((fallo) => {
//       if (fallo) return next(fallo);
//       if (esApi(req)) return res.json({ usuario });
//       res.redirect(303, "/inscripciones");
//     });
//   });
// }
// function verSesion(req, res) {
//   if (!req.session.usuario)
//     return res.status(401).json({ error: "Iniciá sesión." });
//   res.json({ usuario: req.session.usuario });
// }
// module.exports = {
//   mostrarRegistro,
//   registrar,
//   mostrarLogin,
//   ingresar,
//   verSesion,
//   manejarErrorAuth,
// };
// const usuarios = require("../servicios/usuarios");
// function esApi(req) {
//   return req.baseUrl === "/api/auth";
// }
// function mostrarRegistro(req, res) {
//   res.render("auth/registro", { titulo: "Crear cuenta", error: "", email: "" });
// }
// async function registrar(req, res) {
//   const usuario = await usuarios.registrar(req.body);
//   if (esApi(req)) return res.status(201).json({ usuario });
//   res
//     .status(201)
//     .render("auth/registrado", {
//       titulo: "Cuenta creada",
//       email: usuario.email,
//     });
// }
// function manejarErrorAuth(error, req, res, next) {
//   if (!error.estadoAuth) return next(error);
//   if (esApi(req))
//     return res.status(error.estadoAuth).json({ error: error.message });
//   const email = typeof req.body?.email === "string" ? req.body.email : "";
//   const esLogin = req.path === "/login";
//   res
//     .status(error.estadoAuth)
//     .render(esLogin ? "auth/login" : "auth/registro", {
//       titulo: esLogin ? "Iniciar sesión" : "Crear cuenta",
//       error: error.message,
//       email,
//     });
// }
// function mostrarLogin(req, res) {
//   res.render("auth/login", { titulo: "Iniciar sesión", error: "", email: "" });
// }
// async function ingresar(req, res, next) {
//   const usuario = await usuarios.autenticar(req.body);
//   // Regeneramos la sesión para evitar fijación de sesión y
//   //  asignamos el usuario autenticado.
//   req.session.regenerate((error) => {
//     if (error) return next(error);
//     // Guardamos el usuario en la sesión y respondemos
//     // según el tipo de solicitud.
//     req.session.usuario = usuario;
//     // Guardamos la sesión y respondemos según el tipo de solicitud.
//     req.session.save((fallo) => {
//       if (fallo) return next(fallo);
//       if (esApi(req)) return res.json({ usuario });
//       res.redirect(303, "/inscripciones");
//     });
//   });
// }
// module.exports = {
//   mostrarRegistro,
//   registrar,
//   mostrarLogin,
//   ingresar,
//   manejarErrorAuth,
// };
// // const usuarios = require("../servicios/usuarios");

// // function esApi(req) {
// //   return req.baseUrl === "/api/auth";
// // }

// // function mostrarRegistro(req, res) {
// //   res.render("auth/registro", { titulo: "Crear cuenta", error: "", email: "" });
// // }

// // async function registrar(req, res) {
// //   const usuario = await usuarios.registrar(req.body);
// //   //if esApi(req) devuelve true, significa que la solicitud
// //   //  es de la API, por lo que respondemos con un JSON y un
// //   // código de estado 201 (creado). Si es false, significa que la
// //   //  solicitud es de la web, por lo que renderizamos una vista
// //   //  de confirmación.
// //   if (esApi(req)) return res.status(201).json({ usuario });
// //   res
// //     .status(201)
// //     .render("auth/registrado", {
// //       titulo: "Cuenta creada",
// //       email: usuario.email,
// //     });
// // }
// // function manejarErrorAuth(error, req, res, next) {
// //     // Si el error no tiene la propiedad estadoAuth,
// //     // significa que no es un error de autenticación
// //   if (!error.estadoAuth) return next(error);
// //   // Si es un error de autenticación, respondemos con un JSON si es una
// //   // solicitud de la API,
// //   // o renderizamos la vista de registro con el mensaje de error si es
// //   //  una solicitud web.
// //   if (esApi(req))
// //     return res.status(error.estadoAuth).json({ error: error.message });
// //   const email = typeof req.body?.email === "string" ? req.body.email : "";
// //   res.status(error.estadoAuth).render("auth/registro", {
// //     titulo: "Crear cuenta",
// //     error: error.message,
// //     email,
// //   });
// // }
// // module.exports = { mostrarRegistro, registrar, manejarErrorAuth };
