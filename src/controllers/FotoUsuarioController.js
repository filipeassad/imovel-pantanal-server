const { prisma } = require("../prisma/client");
const { PutObjectCommand } = require('@aws-sdk/client-s3');
const s3Client = require('../config/r2');
const crypto = require('crypto');

class FotoUsuarioController {

    // Como a relação com a foto de perfil é 1:1, buscamos usando o usuário
    async show(request, response) {
        try {
            const { usuario_id } = request.params;
            const foto = await prisma.fotoUsuario.findUnique({
                where: { usuario_id: Number(usuario_id) }
            });

            if (!foto) {
                return response.status(404).json({ error: "Foto não encontrada" });
            }

            return response.json(foto);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao buscar foto de perfil" });
        }
    }

    // Se já existir imagem para aquele usuário, atualiza a url, senão, cria uma nova no upsert.
    async createOrUpdate(request, response) {
        try {
            const { usuario_id } = request.params;
            const file = request.file;

            if (!file) {
                return response.status(400).json({ error: "Nenhuma imagem enviada" });
            }

            const fileExtension = file.originalname.split('.').pop() || 'jpg';
            const fileName = `usuarios/${crypto.randomUUID()}.${fileExtension}`;
            const bucketName = process.env.R2_BUCKET_NAME;

            const uploadParams = {
                Bucket: bucketName,
                Key: fileName,
                Body: file.buffer,
                ContentType: file.mimetype,
            };

            const command = new PutObjectCommand(uploadParams);
            await s3Client.send(command);

            const baseUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '');
            const publicUrl = `${baseUrl}/${fileName}`;

            const foto = await prisma.fotoUsuario.upsert({
                where: { usuario_id: Number(usuario_id) },
                update: { url: publicUrl },
                create: { usuario_id: Number(usuario_id), url: publicUrl }
            });

            return response.json(foto);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao salvar foto de perfil", details: error.message, stack: error.stack });
        }
    }

    async delete(request, response) {
        try {
            const { usuario_id } = request.params;
            await prisma.fotoUsuario.delete({
                where: { usuario_id: Number(usuario_id) }
            });
            return response.status(204).send();
        } catch (error) {
            console.error(error);
            return response.status(500).json({ error: "Erro ao deletar foto de perfil" });
        }
    }
}

module.exports = new FotoUsuarioController();
