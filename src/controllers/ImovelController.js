const { prisma } = require("../prisma/client");

class ImovelController {
    // Lista todos os imóveis com paginação
    async index(request, response) {
        try {
            const page = parseInt(request.query.page) || 1;
            const limit = parseInt(request.query.limit) || 9;
            const corretorId = request.query.corretor_id ? parseInt(request.query.corretor_id) : undefined;
            const skip = (page - 1) * limit;

            const {
                cidade, bairro, tipo, preco_min, preco_max,
                area_min, area_max, quartos, suites, vagas,
                piscina, jardim, sort, finalidade
            } = request.query;

            const whereClause = {
                ...(corretorId && { corretor_id: corretorId }),
                ...(!corretorId && { status: 'DISPONIVEL' })
            };

            if (finalidade) whereClause.finalidade = finalidade;
            if (tipo) whereClause.tipo = tipo;

            if (preco_min || preco_max) {
                whereClause.preco = {};
                if (preco_min) whereClause.preco.gte = parseFloat(preco_min);
                if (preco_max) whereClause.preco.lte = parseFloat(preco_max);
            }

            if (area_min || area_max) {
                whereClause.area_total = {};
                if (area_min) whereClause.area_total.gte = parseFloat(area_min);
                if (area_max) whereClause.area_total.lte = parseFloat(area_max);
            }

            if (quartos) whereClause.quartos = { gte: parseInt(quartos) };
            if (suites) whereClause.suites = { gte: parseInt(suites) };

            if (vagas) {
                whereClause.OR = [
                    { vagas_garagem_coberta: { gte: parseInt(vagas) } },
                    { vagas_garagem_descoberta: { gte: parseInt(vagas) } }
                ];
            }

            if (piscina === 'true') whereClause.piscina = true;

            if (cidade || bairro) {
                whereClause.endereco = {};
                if (cidade) whereClause.endereco.cidade = cidade;
                if (bairro) whereClause.endereco.bairro = bairro;
            }

            let orderByClause = { created_at: 'desc' };
            if (sort === 'preco_asc') {
                orderByClause = { preco: 'asc' };
            } else if (sort === 'preco_desc') {
                orderByClause = { preco: 'desc' };
            }

            const [imoveis, count] = await prisma.$transaction([
                prisma.imovel.findMany({
                    where: whereClause,
                    skip: skip,
                    take: limit,
                    include: {
                        endereco: true,
                        fotos: true,
                        corretor: {
                            select: { id: true, nome: true, whatsapp: true, email: true, foto: true }
                        },
                        _count: {
                            select: { favoritos: true }
                        }
                    },
                    orderBy: orderByClause
                }),
                prisma.imovel.count({ where: whereClause })
            ]);

            return response.json({
                data: imoveis,
                total: count,
                page: page,
                totalPages: Math.ceil(count / limit)
            });
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao buscar imóveis" });
        }
    }

    // Lista os imóveis do corretor autenticado
    async meusImoveis(request, response) {
        try {
            // O id do corretor vem do token JWT
            const corretor_id = request.usuario ? request.usuario.id : null;

            if (!corretor_id) {
                return response.status(401).json({ error: "Usuário não autenticado." });
            }

            const imoveis = await prisma.imovel.findMany({
                where: { corretor_id: Number(corretor_id) },
                include: {
                    endereco: true,
                    fotos: true,
                    _count: {
                        select: { favoritos: true }
                    }
                },
                orderBy: { created_at: 'desc' }
            });

            return response.json({ data: imoveis });
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao buscar seus imóveis" });
        }
    }

    // Busca um imóvel específico pelo ID
    async show(request, response) {
        try {
            const { id } = request.params;
            const imovel = await prisma.imovel.findUnique({
                where: { id: Number(id) },
                include: {
                    endereco: true,
                    fotos: true,
                    corretor: {
                        select: { id: true, nome: true, whatsapp: true, email: true, foto: true }
                    },
                    _count: {
                        select: { favoritos: true }
                    }
                }
            });

            if (!imovel) {
                return response.status(404).json({ error: "Imóvel não encontrado" });
            }

            // Incrementa o contador de visualizações do imóvel ao detalhar ele!
            await prisma.imovel.update({
                where: { id: Number(id) },
                data: { visualizacoes: { increment: 1 } }
            });

            // Retorna com a visualização contabilizada localmente no response
            imovel.visualizacoes += 1;

            return response.json(imovel);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao buscar imóvel" });
        }
    }

    // Cria um novo imóvel
    async create(request, response) {
        try {
            const data = request.body;

            // O id do corretor vem do token JWT, injetado no request pelo middleware verificarToken
            const corretor_id = request.usuario ? request.usuario.id : null;

            if (!corretor_id) {
                return response.status(401).json({ error: "Usuário não autenticado." });
            }

            const imovel = await prisma.imovel.create({
                data: {
                    ...data,
                    corretor_id: Number(corretor_id)
                }
            });

            return response.status(201).json(imovel);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao criar imóvel" });
        }
    }

    // Atualiza um imóvel
    async update(request, response) {
        try {
            const { id } = request.params;
            const updateData = request.body;

            // Removemos o ID do corpo caso o cliente envie por engano
            delete updateData.id;

            const imovelAtualizado = await prisma.imovel.update({
                where: { id: Number(id) },
                data: updateData
            });

            return response.json(imovelAtualizado);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao atualizar imóvel" });
        }
    }

    // Exclui um imóvel
    async delete(request, response) {
        try {
            const { id } = request.params;

            await prisma.imovel.delete({
                where: { id: Number(id) }
            });

            return response.status(204).send(); // Vazio e código 204 = sucesso
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao deletar imóvel" });
        }
    }
}

module.exports = new ImovelController();
