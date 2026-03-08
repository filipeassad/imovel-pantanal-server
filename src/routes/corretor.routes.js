const express = require("express");
const UsuarioController = require("../controllers/UsuarioController");

const corretorRoutes = express.Router();

corretorRoutes.get("/", UsuarioController.getAllCorretores);
corretorRoutes.get("/:id", UsuarioController.getCorretorById);

module.exports = corretorRoutes;
