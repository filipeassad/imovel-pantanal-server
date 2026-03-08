const express = require("express");

// Importamos a classe controller recém criada e nosso Middleware
const UsuarioController = require("../controllers/UsuarioController");
const verificarToken = require("../middlewares/verificarToken");

const usuarioRoutes = express.Router();

/**
 * @swagger
 * tags:
 *   name: Usuários
 *   description: Gereciamento de contas, corretores e clientes
 */

/**
 * @swagger
 * /usuarios:
 *   get:
 *     summary: Retorna a lista de usuários/corretores
 *     tags: [Usuários]
 *     responses:
 *       200:
 *         description: Uma lista de usuários.
 */
usuarioRoutes.get("/", UsuarioController.index);

/**
 * @swagger
 * /usuarios/{id}:
 *   get:
 *     summary: Retorna as informações de um usuário pelo ID
 *     tags: [Usuários]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dados do usuário
 *       404:
 *         description: Usuário não encontrado
 */
usuarioRoutes.get("/:id", UsuarioController.show);

/**
 * @swagger
 * /usuarios:
 *   post:
 *     summary: Cadastra um novo usuário
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *               email:
 *                 type: string
 *               senha:
 *                 type: string
 *               whatsapp:
 *                 type: string
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso
 */
usuarioRoutes.post("/", UsuarioController.create);

/**
 * @swagger
 * /usuarios/login:
 *   post:
 *     summary: Realiza o login na API recebendo o JWT
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               senha:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login bem-sucedido (Retorna o JWT)
 *       401:
 *         description: Credenciais incorretas
 */
usuarioRoutes.post("/login", UsuarioController.login);

// Rotas protegidas (Apenas quem enviar o Token pode acessar. Ex: Editar seu próprio perfil ou deletar conta)
// Note que inserimos o `verificarToken` no meio da requisição
usuarioRoutes.put("/:id", verificarToken, UsuarioController.update);
usuarioRoutes.delete("/:id", verificarToken, UsuarioController.delete);

module.exports = usuarioRoutes;

