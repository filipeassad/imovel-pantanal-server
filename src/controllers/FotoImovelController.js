const { prisma } = require("../prisma/client");
const { PutObjectCommand } = require('@aws-sdk/client-s3');
const s3Client = require('../config/r2');
const crypto = require('crypto');

class FotoImovelController {

    // Lista todas as fotos de um imóvel e devolve na ordem correnta do carrossel
    async index(request, response) {
        try {
            const { imovel_id } = request.params;
            const fotos = await prisma.fotoImovel.findMany({
                where: { imovel_id: Number(imovel_id) },
                orderBy: { ordem: 'asc' }
            });
            return response.json(fotos);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao listar fotos do imóvel" });
        }
    }

    // Adiciona múltiplas fotos para um imóvel
    async create(request, response) {
        try {
            const { imovel_id } = request.params;
            const files = request.files;

            if (!files || files.length === 0) {
                return response.status(400).json({ error: "Nenhuma imagem enviada. Verifique se o form-data enviou o nome correto." });
            }

            const bucketName = process.env.R2_BUCKET_NAME;
            const baseUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '');

            // Upload all files to R2 concurrently
            const uploadPromises = files.map(async (file, index) => {
                const fileExtension = file.originalname.split('.').pop() || 'jpg';
                const fileName = `imoveis/${imovel_id}/${crypto.randomUUID()}.${fileExtension}`;

                const uploadParams = {
                    Bucket: bucketName,
                    Key: fileName,
                    Body: file.buffer,
                    ContentType: file.mimetype,
                };

                const command = new PutObjectCommand(uploadParams);
                await s3Client.send(command);

                const publicUrl = `${baseUrl}/${fileName}`;

                return {
                    imovel_id: Number(imovel_id),
                    url: publicUrl,
                    principal: index === 0, // Set first image as principal by default if none exists, logic can be adjusted later
                    ordem: index
                };
            });

            const uploadedPhotosData = await Promise.all(uploadPromises);

            // Save to database concurrently
            const savedPhotos = await Promise.all(
                uploadedPhotosData.map(data =>
                    prisma.fotoImovel.create({ data })
                )
            );

            return response.status(201).json(savedPhotos);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao criar fotos", details: error.message });
        }
    }

    async delete(request, response) {
        try {
            const { id } = request.params;
            await prisma.fotoImovel.delete({
                where: { id: Number(id) }
            });
            return response.status(204).send();
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao deletar foto" });
        }
    }

    // Atualiza a ordem e o status de principal das fotos em lote
    async updateOrder(request, response) {
        try {
            const { imovel_id } = request.params;
            const fotosParaMudar = request.body; // Array de { id, ordem, principal }

            if (!Array.isArray(fotosParaMudar)) {
                return response.status(400).json({ error: "O corpo da requisição deve ser um array de fotos." });
            }

            // Executamos todos os updates de uma vez numa transaction pra não dar inconsistência
            await prisma.$transaction(
                fotosParaMudar.map((foto) =>
                    prisma.fotoImovel.update({
                        where: { id: Number(foto.id) },
                        data: {
                            ordem: Number(foto.ordem),
                            principal: Boolean(foto.principal)
                        }
                    })
                )
            );

            return response.json({ message: "Galeria atualizada com sucesso" });
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao atualizar a galeria do imóvel" });
        }
    }
}

module.exports = new FotoImovelController();
