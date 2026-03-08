const { prisma } = require("../prisma/client");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

class UsuarioController {

    // Lista todos os usuários
    async index(request, response) {
        try {
            const usuarios = await prisma.usuario.findMany({
                // Podemos remover o campo senha_hash do retorno por segurança, retornando apenas informações públicas
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    whatsapp: true,
                    papel: true,
                    created_at: true,
                }
            });
            return response.json(usuarios);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao buscar usuários" });
        }
    }

    // Lista apenas usuários com papel de CORRETOR
    async getAllCorretores(request, response) {
        try {
            const corretores = await prisma.usuario.findMany({
                where: { papel: 'CORRETOR' },
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    whatsapp: true,
                    foto: { select: { url: true } },
                    _count: {
                        select: { imoveis: { where: { status: 'DISPONIVEL' } } }
                    }
                }
            });
            return response.json(corretores);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao buscar corretores" });
        }
    }

    // Busca dados detalhados de um corretor
    async getCorretorById(request, response) {
        try {
            const { id } = request.params;
            const corretor = await prisma.usuario.findFirst({
                where: {
                    id: Number(id),
                    papel: 'CORRETOR'
                },
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    whatsapp: true,
                    foto: { select: { url: true } },
                    created_at: true,
                    _count: {
                        select: { imoveis: { where: { status: 'DISPONIVEL' } } }
                    }
                }
            });

            if (!corretor) {
                return response.status(404).json({ error: "Corretor não encontrado" });
            }

            return response.json(corretor);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao buscar o corretor" });
        }
    }

    // Busca um usuário pelo ID
    async show(request, response) {
        try {
            const { id } = request.params;

            const usuario = await prisma.usuario.findUnique({
                where: { id: Number(id) },
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    whatsapp: true,
                    papel: true,
                    created_at: true,
                    foto: true,
                }
            });

            if (!usuario) {
                return response.status(404).json({ error: "Usuário não encontrado" });
            }

            return response.json(usuario);
        } catch (error) {
            return response.status(500).json({ error: "Erro ao buscar o usuário" });
        }
    }

    // Cria um novo usuário
    async create(request, response) {
        try {
            const { nome, email, senha, whatsapp, papel } = request.body;

            // Verifica se o email já existe no banco
            const emailExistente = await prisma.usuario.findUnique({
                where: { email }
            });

            if (emailExistente) {
                return response.status(400).json({ error: "Email já está em uso" });
            }

            // Criptografa a senha antes de salvar
            let senhaCriptografada = null;
            if (senha) {
                senhaCriptografada = await bcrypt.hash(senha, 10);
            }

            const usuario = await prisma.usuario.create({
                data: {
                    nome,
                    email,
                    senha_hash: senhaCriptografada,
                    whatsapp,
                    papel
                }
            });

            // Remove a senha do retorno por segurança
            usuario.senha_hash = undefined;

            return response.status(201).json(usuario);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao criar usuário" });
        }
    }

    // Faz o login do usuário retornando o JWT
    async login(request, response) {
        try {
            const { email, senha } = request.body;

            // 1. Busca o usuário pelo e-mail com a relação de foto incluída
            const usuario = await prisma.usuario.findUnique({
                where: { email },
                include: {
                    foto: true
                }
            });

            if (!usuario) {
                return response.status(401).json({ error: "E-mail ou senha incorretos" });
            }

            // 2. Verifica se a senha está correta
            if (!usuario.senha_hash) {
                return response.status(401).json({ error: "Usuário não possui senha cadastrada permissão" });
            }

            const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);

            if (!senhaCorreta) {
                return response.status(401).json({ error: "E-mail ou senha incorretos" });
            }

            // 3. Gera o Token JWT válido por 1 dia
            const token = jwt.sign(
                { id: usuario.id, papel: usuario.papel },
                process.env.JWT_SECRET || "segredo_super_seguro_da_api",
                { expiresIn: "1d" }
            );

            // Remove a senha do objeto de retorno
            usuario.senha_hash = undefined;

            // Retorna o usuário logado e o Token
            return response.json({
                usuario,
                token
            });

        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro interno ao realizar login" });
        }
    }

    // Atualiza os dados de um usuário
    async update(request, response) {
        try {
            const { id } = request.params;
            const { nome, email, whatsapp, papel } = request.body;

            // Prepara o objeto de atualização condicionalmente, preservando o que não foi passado
            const dadosAtualizados = {};
            if (nome !== undefined) dadosAtualizados.nome = nome;
            if (email !== undefined) dadosAtualizados.email = email;
            if (whatsapp !== undefined) dadosAtualizados.whatsapp = whatsapp;
            if (papel !== undefined) dadosAtualizados.papel = papel;

            const usuarioAtualizado = await prisma.usuario.update({
                where: { id: Number(id) },
                data: dadosAtualizados,
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    whatsapp: true,
                    papel: true,
                    created_at: true,
                    foto: true,
                }
            });

            return response.json(usuarioAtualizado);
        } catch (error) {
            return response.status(500).json({ error: "Erro ao atualizar usuário" });
        }
    }

    // Deleta um usuário
    async delete(request, response) {
        try {
            const { id } = request.params;

            await prisma.usuario.delete({
                where: { id: Number(id) }
            });

            return response.status(204).send(); // Retorna resposta vazia de sucesso
        } catch (error) {
            return response.status(500).json({ error: "Erro ao deletar usuário" });
        }
    }
}

module.exports = new UsuarioController();
