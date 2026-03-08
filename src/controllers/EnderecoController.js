const { prisma } = require("../prisma/client");

class EnderecoController {

    // Como a relação é 1:1, a busca geralmente é com base no Imóvel
    async show(request, response) {
        try {
            const { imovel_id } = request.params;
            const endereco = await prisma.endereco.findUnique({
                where: { imovel_id: Number(imovel_id) }
            });

            if (!endereco) {
                return response.status(404).json({ error: "Endereço não encontrado" });
            }

            return response.json(endereco);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao buscar endereço" });
        }
    }

    // Upsert = cria se não existe, atualiza se existente. Funciona perfeitamente para 1:1
    async createOrUpdate(request, response) {
        try {
            const { imovel_id } = request.params;
            const { logradouro, numero, complemento, bairro, cidade } = request.body;

            const endereco = await prisma.endereco.upsert({
                where: { imovel_id: Number(imovel_id) },
                update: { logradouro, numero, complemento, bairro, cidade },
                create: { imovel_id: Number(imovel_id), logradouro, numero, complemento, bairro, cidade }
            });

            return response.json(endereco);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao salvar endereço" });
        }
    }

    async delete(request, response) {
        try {
            const { imovel_id } = request.params;
            await prisma.endereco.delete({
                where: { imovel_id: Number(imovel_id) }
            });
            return response.status(204).send();
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao deletar endereço" });
        }
    }
}

module.exports = new EnderecoController();
