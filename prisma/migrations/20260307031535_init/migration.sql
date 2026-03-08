-- CreateEnum
CREATE TYPE "PapelUsuario" AS ENUM ('ADMIN', 'CORRETOR', 'CLIENTE');

-- CreateEnum
CREATE TYPE "TipoImovel" AS ENUM ('FAZENDA', 'CASA', 'TERRENO', 'APTO', 'RANCHO', 'CHACARA', 'OUTRO');

-- CreateEnum
CREATE TYPE "FinalidadeImovel" AS ENUM ('VENDA', 'ALUGUEL');

-- CreateEnum
CREATE TYPE "StatusImovel" AS ENUM ('DISPONIVEL', 'VENDIDO', 'INATIVO');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT,
    "whatsapp" TEXT,
    "papel" "PapelUsuario" NOT NULL DEFAULT 'CLIENTE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fotos_usuarios" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fotos_usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "imoveis" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "tipo" "TipoImovel" NOT NULL,
    "finalidade" "FinalidadeImovel" NOT NULL,
    "preco" DECIMAL(12,2) NOT NULL,
    "area_total" DECIMAL(10,2),
    "area_util" DECIMAL(10,2),
    "quartos" INTEGER NOT NULL DEFAULT 0,
    "suites" INTEGER NOT NULL DEFAULT 0,
    "banheiros" INTEGER NOT NULL DEFAULT 0,
    "vagas_garagem_coberta" INTEGER NOT NULL DEFAULT 0,
    "vagas_garagem_descoberta" INTEGER NOT NULL DEFAULT 0,
    "status" "StatusImovel" NOT NULL DEFAULT 'DISPONIVEL',
    "aceita_financiamento" BOOLEAN NOT NULL DEFAULT false,
    "muro" BOOLEAN NOT NULL DEFAULT false,
    "churrasqueira" BOOLEAN NOT NULL DEFAULT false,
    "piscina" BOOLEAN NOT NULL DEFAULT false,
    "asfaltado" BOOLEAN NOT NULL DEFAULT false,
    "portao_eletronico" BOOLEAN NOT NULL DEFAULT false,
    "visualizacoes" INTEGER NOT NULL DEFAULT 0,
    "corretor_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "imoveis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enderecos" (
    "id" SERIAL NOT NULL,
    "imovel_id" INTEGER NOT NULL,
    "logradouro" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "complemento" TEXT,
    "bairro" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enderecos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fotos_imoveis" (
    "id" SERIAL NOT NULL,
    "imovel_id" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "principal" BOOLEAN NOT NULL DEFAULT false,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fotos_imoveis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "fotos_usuarios_usuario_id_key" ON "fotos_usuarios"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "enderecos_imovel_id_key" ON "enderecos"("imovel_id");

-- AddForeignKey
ALTER TABLE "fotos_usuarios" ADD CONSTRAINT "fotos_usuarios_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "imoveis" ADD CONSTRAINT "imoveis_corretor_id_fkey" FOREIGN KEY ("corretor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enderecos" ADD CONSTRAINT "enderecos_imovel_id_fkey" FOREIGN KEY ("imovel_id") REFERENCES "imoveis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fotos_imoveis" ADD CONSTRAINT "fotos_imoveis_imovel_id_fkey" FOREIGN KEY ("imovel_id") REFERENCES "imoveis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
