const express = require("express");
const ImovelController = require("../controllers/ImovelController");
const verificarToken = require("../middlewares/verificarToken");

const imovelRoutes = express.Router();

/**
 * @swagger
 * tags:
 *   name: Imóveis
 *   description: Gerenciamento dos anúncios de imóveis
 */

/**
 * @swagger
 * /imoveis:
 *   get:
 *     summary: Retorna a lista de todos os imóveis (Público)
 *     tags: [Imóveis]
 *     responses:
 *       200:
 *         description: Lista de imóveis retornada com sucesso.
 */
imovelRoutes.get("/", ImovelController.index);

/**
 * @swagger
 * /imoveis/{id}:
 *   get:
 *     summary: Retorna os detalhes de um imóvel específico (Público)
 *     tags: [Imóveis]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalhes do imóvel e incremento de visualização.
 *       404:
 *         description: Imóvel não encontrado.
 */
imovelRoutes.get("/:id", ImovelController.show);

// Rotas Protegidas (apenas quem estiver logado ou o próprio corretor pode alterar o anuncio)
imovelRoutes.use(verificarToken);

/**
 * @swagger
 * /imoveis:
 *   post:
 *     summary: Cadastra um novo imóvel
 *     tags: [Imóveis]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *               descricao:
 *                 type: string
 *               tipo:
 *                 type: string
 *                 example: FAZENDA
 *               finalidade:
 *                 type: string
 *                 example: VENDA
 *               preco:
 *                 type: number
 *               area_total:
 *                 type: number
 *               corretor_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Imóvel cadastrado com sucesso.
 */
imovelRoutes.post("/", ImovelController.create);

/**
 * @swagger
 * /imoveis/{id}:
 *   put:
 *     summary: Altera as informações de um imóvel existente
 *     tags: [Imóveis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               titulo:
 *                 type: string
 *               preco:
 *                 type: number
 *     responses:
 *       200:
 *         description: Imóvel atualizado com sucesso.
 */
imovelRoutes.put("/:id", ImovelController.update);

/**
 * @swagger
 * /imoveis/{id}:
 *   delete:
 *     summary: Deleta um imóvel
 *     tags: [Imóveis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Imóvel deletado com sucesso.
 */
imovelRoutes.delete("/:id", ImovelController.delete);

// Rotas abertas para o site público ler / consultar os anúncios
imovelRoutes.get("/", ImovelController.index);
imovelRoutes.get("/:id", ImovelController.show);

// Rotas Protegidas (apenas quem estiver logado ou o próprio corretor pode alterar o anuncio)
imovelRoutes.use(verificarToken);

/**
 * @swagger
 * /imoveis/meus:
 *   get:
 *     summary: Retorna a lista de imóveis do corretor autenticado
 *     tags: [Imóveis]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de imóveis do corretor.
 */
imovelRoutes.get("/meus", ImovelController.meusImoveis);

imovelRoutes.post("/", ImovelController.create);
imovelRoutes.put("/:id", ImovelController.update);
imovelRoutes.delete("/:id", ImovelController.delete);

module.exports = imovelRoutes;
