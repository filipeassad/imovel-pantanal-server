const express = require("express");
const FotoImovelController = require("../controllers/FotoImovelController");
const verificarToken = require("../middlewares/verificarToken");
const upload = require("../middlewares/upload");

const fotoImovelRoutes = express.Router({ mergeParams: true });

/**
 * @swagger
 * tags:
 *   name: Fotos de Imóveis
 *   description: Catálogo de imagens e carrossel
 */

/**
 * @swagger
 * /imoveis/{imovel_id}/fotos:
 *   get:
 *     summary: Retorna a galeria de imagens de um imóvel
 *     tags: [Fotos de Imóveis]
 *     parameters:
 *       - in: path
 *         name: imovel_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Array com as fotos cadastradas.
 */
fotoImovelRoutes.get("/", FotoImovelController.index);

fotoImovelRoutes.use(verificarToken);

/**
 * @swagger
 * /imoveis/{imovel_id}/fotos:
 *   post:
 *     summary: Adiciona uma nova imagem ao carrossel do imóvel
 *     tags: [Fotos de Imóveis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: imovel_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               url:
 *                 type: string
 *               principal:
 *                 type: boolean
 *                 description: Se for true vai aparecer como foto de capa
 *               ordem:
 *                 type: integer
 *                 description: Ordem de aparição no slide
 *     responses:
 *       201:
 *         description: Nova foto vinculada ao imóvel.
 */

/**
 * @swagger
 * /imoveis/{imovel_id}/fotos/{id}:
 *   delete:
 *     summary: Exclui uma imagem específica do catálogo
 *     tags: [Fotos de Imóveis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: imovel_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Imagem desvinculada e apagada.
 */
fotoImovelRoutes.get("/", FotoImovelController.index);

fotoImovelRoutes.use(verificarToken);
fotoImovelRoutes.post("/", upload.array('fotos', 15), FotoImovelController.create);
fotoImovelRoutes.put("/reorder", FotoImovelController.updateOrder);
fotoImovelRoutes.delete("/:id", FotoImovelController.delete);

module.exports = fotoImovelRoutes;
