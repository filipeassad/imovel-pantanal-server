const swaggerJSDoc = require('swagger-jsdoc');

const swaggerDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'API Imóveis Pantanal',
        version: '1.0.0',
        description: 'Documentação da API para o sistema Imóveis Pantanal.',
    },
    servers: [
        {
            url: 'http://localhost:3333/api',
            description: 'Servidor de Desenvolvimento',
        },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            },
        },
    },
};

const options = {
    swaggerDefinition,
    // Caminhos para os arquivos onde você comentará suas rotas na sintaxe JSDoc
    apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
