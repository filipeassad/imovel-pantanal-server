const express = require("express");
const FavoritoController = require("../controllers/FavoritoController");
const verificarToken = require("../middlewares/verificarToken");

const router = express.Router();

// Aplica o middleware de autenticação a todas as rotas deste arquivo
router.use(verificarToken);

// Rota para listar os favoritos do usuário
router.get("/", FavoritoController.index);

// Rota para favoritar/desfavoritar (toggle)
router.post("/:imovel_id/toggle", FavoritoController.toggle);

module.exports = router;
