const express = require("express");
const usuarioRoutes = require("./usuario.routes");
const fotoUsuarioRoutes = require("./foto-usuario.routes");
const corretorRoutes = require("./corretor.routes");

const imovelRoutes = require("./imovel.routes");
const enderecoRoutes = require("./endereco.routes");
const fotoImovelRoutes = require("./foto-imovel.routes");
const favoritosRoutes = require("./favoritos.routes");

const routes = require("express").Router();

routes.use("/usuarios", usuarioRoutes);
routes.use("/usuarios/:usuario_id/foto", fotoUsuarioRoutes); // Nested route para a foto do usuario
routes.use("/corretores", corretorRoutes);

routes.use("/imoveis", imovelRoutes);
routes.use("/imoveis/:imovel_id/endereco", enderecoRoutes); // Nested route para o endereço
routes.use("/imoveis/:imovel_id/fotos", fotoImovelRoutes);   // Nested route para a galeria do anuncio

routes.use("/favoritos", favoritosRoutes);

module.exports = routes;
