const multer = require('multer');

// Usar armazenamento em memória para podermos enviar o buffer diretamente para o Cloudflare R2
const storage = multer.memoryStorage();

// Filtro de arquivos (opcional, para aceitar apenas imagens)
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Apenas arquivos de imagem são permitidos!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // Limite de 5MB
    },
});

module.exports = upload;
