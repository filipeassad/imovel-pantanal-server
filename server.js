require('dotenv').config();
const express = require("express");
const cors = require("cors");
const routes = require("./src/routes");

const app = express();

// Middlewares globais
app.use(cors({
    origin: '*', // Tente com '*' primeiro para testar se é esse o problema. Depois mude para 'http://SEU_IP:8082'
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json()); // Permite o express ler JSONs no body das requisições

// Configuração do Swagger para gerar a documentação em /docs
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/config/swagger');
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas da aplicação
app.use("/api", routes);

// Rota raiz (Health check rápido)
app.get("/", (req, res) => {
    res.json({ message: "API Imóveis Pantanal On-line!" });
});

// Tratativa de rotas não encontradas
app.use((req, res) => {
    res.status(404).json({ error: "Rota não encontrada" });
});

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`🔗 http://localhost:${PORT}`);
});
