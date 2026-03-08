const { PrismaClient } = require("@prisma/client");

// Cria e exporta a instância do Prisma
// Isso evita que múltiplas conexões com o banco fiquem abertas e crashem a aplicação
const prisma = new PrismaClient();

module.exports = { prisma };
