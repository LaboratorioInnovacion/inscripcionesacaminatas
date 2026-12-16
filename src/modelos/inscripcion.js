const mongoose = require("mongoose");
const inscripcionSchema = new mongoose.Schema(
  {
    propietario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
      immutable: true,
    },
    participante: { type: String, required: true, trim: true },
    recorrido: {
      type: String,
      required: true,
      enum: ["Sendero del arroyo", "Mirador del bosque"],
    },
    fecha: { type: String, required: true, trim: true },
    lugares: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "La cantidad de lugares debe ser entera.",
      },
    },
    estado: {
      type: String,
      enum: ["pendiente", "confirmada"],
      default: "pendiente",
    },
  },
  { collection: "inscripciones" },
);
const Inscripcion = mongoose.model("Inscripcion", inscripcionSchema);
module.exports = { Inscripcion };
// const mongoose = require("mongoose");

// const inscripcionSchema = new mongoose.Schema(
//   {
//     participante: { type: String, required: true, trim: true },
//     recorrido: {
//       type: String,
//       required: true,
//       enum: ["Sendero del arroyo", "Mirador del bosque"],
//     },
//     fecha: { type: String, required: true, trim: true },
//     lugares: {
//       type: Number,
//       required: true,
//       min: 1,
//       max: 5,
//       validate: {
//         validator: Number.isInteger,
//         message: "La cantidad de lugares debe ser entera.",
//       },
//     },
//     estado: {
//       type: String,
//       enum: ["pendiente", "confirmada"],
//       default: "pendiente",
//     },
//   },
//   { collection: "inscripciones" },
// );
// // Define el modelo de Inscripcion basado en el esquema inscripcionSchema
// const Inscripcion = mongoose.model("Inscripcion", inscripcionSchema);

// module.exports = { Inscripcion };
