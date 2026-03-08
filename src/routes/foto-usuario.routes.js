const express = require("express");
const FotoUsuarioController = require("../controllers/FotoUsuarioController");
const verificarToken = require("../middlewares/verificarToken");
const upload = require("../middlewares/upload");

const fotoUsuarioRoutes = express.Router({ mergeParams: true });

/**
 * @swagger
 * tags:
 *   name: Fotos de Usuário
 *   description: Upload e gerenciamento de avatares/fotos de perfil
 */

/**
 * @swagger
 * /usuarios/{usuario_id}/foto:
 *   get:
 *     summary: Retorna a foto atual do usuário
 *     tags: [Fotos de Usuário]
 *     parameters:
 *       - in: path
 *         name: usuario_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Link da foto de perfil.
 *       404:
 *         description: O usuário ainda não tem foto.
 */
fotoUsuarioRoutes.get("/", FotoUsuarioController.show);

fotoUsuarioRoutes.use(verificarToken);

/**
 * @swagger
 * /usuarios/{usuario_id}/foto:
 *   put:
 *     summary: Adiciona ou atualiza a foto de perfil do usuário
 *     tags: [Fotos de Usuário]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: usuario_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               foto:
 *                 type: string
 *                 format: binary
 *                 description: Arquivo da imagem
 *     responses:
 *       200:
 *         description: Foto atualizada/salva.
 */
fotoUsuarioRoutes.put("/", upload.single('foto'), FotoUsuarioController.createOrUpdate);

/**
 * @swagger
 * /usuarios/{usuario_id}/foto:
 *   delete:
 *     summary: Exclui a imagem de perfil do usuário
 *     tags: [Fotos de Usuário]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: usuario_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Foto deletada.
 */
fotoUsuarioRoutes.delete("/", FotoUsuarioController.delete);

fotoUsuarioRoutes.get("/", FotoUsuarioController.show);

fotoUsuarioRoutes.use(verificarToken);
fotoUsuarioRoutes.put("/", upload.single('foto'), FotoUsuarioController.createOrUpdate);
fotoUsuarioRoutes.delete("/", FotoUsuarioController.delete);

module.exports = fotoUsuarioRoutes;
