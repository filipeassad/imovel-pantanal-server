const { prisma } = require("../prisma/client");

class FavoritoController {
    // Lista todos os favoritos do usuário autenticado logado
    async index(request, response) {
        try {
            const usuario_id = request.usuario.id;

            const favoritos = await prisma.favorito.findMany({
                where: { usuario_id },
                include: {
                    imovel: {
                        include: {
                            fotos: true,
                            endereco: true
                        }
                    }
                },
                orderBy: { created_at: 'desc' }
            });

            return response.json(favoritos);
        } catch (error) {
            console.error("Erro ao listar favoritos:", error);
            return response.status(500).json({ error: "Erro ao buscar imóveis favoritos." });
        }
    }

    // Favorita ou desfavorita um imóvel (Toggle)
    async toggle(request, response) {
        try {
            const usuario_id = request.usuario.id;
            const { imovel_id } = request.params;

            const idImovelNum = parseInt(imovel_id);
            if (isNaN(idImovelNum)) {
                return response.status(400).json({ error: "ID do imóvel inválido." });
            }

            // Verifica se o imóvel existe
            const imovelExists = await prisma.imovel.findUnique({
                where: { id: idImovelNum }
            });

            if (!imovelExists) {
                return response.status(404).json({ error: "Imóvel não encontrado." });
            }

            // Busca se a relação já existe
            const favoritoExistente = await prisma.favorito.findUnique({
                where: {
                    usuario_id_imovel_id: {
                        usuario_id,
                        imovel_id: idImovelNum
                    }
                }
            });

            if (favoritoExistente) {
                // Se existe, deleta (Desfavorita)
                await prisma.favorito.delete({
                    where: { id: favoritoExistente.id }
                });
                return response.json({ message: "Imóvel removido dos favoritos.", favoritado: false });
            } else {
                // Se não existe, cria (Favorita)
                const novoFavorito = await prisma.favorito.create({
                    data: {
                        usuario_id,
                        imovel_id: idImovelNum
                    }
                });
                return response.status(201).json({ message: "Imóvel adicionado aos favoritos.", favoritado: true, favorito: novoFavorito });
            }
        } catch (error) {
            console.error("Erro no toggle de favoritos:", error);
            return response.status(500).json({ error: "Erro ao processar favorito." });
        }
    }
}

module.exports = new FavoritoController();
