require('dotenv').config();
const { PutObjectCommand } = require('@aws-sdk/client-s3');
const s3Client = require('./src/config/r2');
const crypto = require('crypto');

async function testUpload() {
    try {
        const bucketName = process.env.R2_BUCKET_NAME;
        const uploadParams = {
            Bucket: bucketName,
            Key: `teste-${crypto.randomUUID()}-test.txt`,
            Body: Buffer.from('Teste de upload'),
            ContentType: 'text/plain',
        };
        const command = new PutObjectCommand(uploadParams);
        await s3Client.send(command);
        console.log("Upload bem sucedido!");
    } catch (e) {
        console.error("ERRO AO UPAR:", e);
    }
}
testUpload();
