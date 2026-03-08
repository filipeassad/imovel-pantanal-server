const express = require("express");
const EnderecoController = require("../controllers/EnderecoController");
const verificarToken = require("../middlewares/verificarToken");

// O mergeParams garante que possamos acessar o :imovel_id de rotas pai (Ex: /imoveis/:imovel_id/endereco)
const enderecoRoutes = express.Router({ mergeParams: true });

/**
 * @swagger
 * tags:
 *   name: Endereços
 *   description: Gerenciamento da localização dos imóveis
 */

/**
 * @swagger
 * /imoveis/{imovel_id}/endereco:
 *   get:
 *     summary: Busca o endereço de um imóvel
 *     tags: [Endereços]
 *     parameters:
 *       - in: path
 *         name: imovel_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Retorna os dados de endereço.
 *       404:
 *         description: Imóvel não possui endereço cadastrado.
 */
enderecoRoutes.get("/", EnderecoController.show);

// Operações protegidas
enderecoRoutes.use(verificarToken);

/**
 * @swagger
 * /imoveis/{imovel_id}/endereco:
 *   put:
 *     summary: Cadastra ou atualiza o endereço físico do imóvel
 *     tags: [Endereços]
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
 *               logradouro:
 *                 type: string
 *               numero:
 *                 type: string
 *               bairro:
 *                 type: string
 *               cidade:
 *                 type: string
 *     responses:
 *       200:
 *         description: Endereço registrado/atualizado.
 */
enderecoRoutes.put("/", EnderecoController.createOrUpdate);

/**
 * @swagger
 * /imoveis/{imovel_id}/endereco:
 *   delete:
 *     summary: Remove o endereço do imóvel
 *     tags: [Endereços]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: imovel_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Deletado com sucesso.
 */
enderecoRoutes.delete("/", EnderecoController.delete);

// Consulta aberta
enderecoRoutes.get("/", EnderecoController.show);

// Operações protegidas
enderecoRoutes.use(verificarToken);
enderecoRoutes.put("/", EnderecoController.createOrUpdate);
enderecoRoutes.delete("/", EnderecoController.delete);

module.exports = enderecoRoutes;
