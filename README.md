# ⚙️ Imóveis Pantanal - API (Backend)

Serviço de backend desenvolvido em Node.js com arquitetura baseada em Express e Prisma. Esta API centraliza as regras de negócio de imóveis, usuários/corretores e uploads de fotos para a plataforma **Imóveis Pantanal**.

## 🚀 Tecnologias Utilizadas

- **Node.js** e **Express** para roteamento unificado e ágil.
- **Prisma ORM** como ferramenta moderna de banco de dados (esquema unificado para migrações e consultas typadas).
- **JWT (JSON Web Token)** e **Bcrypt** para a camada de segurança e criptografia funcional de senhas.
- **Multer** e **AWS SDK (S3)** voltados ao armazenamento em nuvem de alto desempenho para as imagens (Cloudflare R2 / AWS).
- **Swagger:** `swagger-jsdoc` e `swagger-ui-express` formam a base da documentação automática da API.

## 🌟 Principais Funcionalidades

- **Gestão de Usuários / Autenticação:** Criação de conta, login seguro (retornando Token JWT) e middlewares para travar rotas protegidas.
- **Gestão de Imóveis (CRUD completo):** Registro protegido de imóveis interligado automaticamente com o `id` do Corretor logado, protegendo acessos transversais.
- **Sistema de Favoritos:** Relacionamento robusto e rotas específicas (Toggle e Index) que definem quem favoritou o quê dentro banco de dados.
- **Upload Múltiplo de Imagens:** API preparada para receber lotes de imagens do painel frontend e enviá-las para os processamentos em Object Storage de nuvem.
- **Testes com Insomnia / Documentação Rest:** API totalmente documentada para leitura e uso externo no path `/api-docs`.

## 💻 Como Executar o Servidor

1. Instale as dependências:
```bash
npm install
```

2. Configure suas variáveis de ambiente duplicando o `.env.example` e renomeando-o para `.env`. Configure a string do BD nela.

3. Reflita a estrutura do banco através do Prisma:
```bash
npx prisma generate
npx prisma db push
```

4. Execute o servidor de desenvolvimento:
```bash
npm run dev
```

A API estará respondendo em sua porta configurada (ex: `http://localhost:3000`). Acesse `http://localhost:3000/api-docs` se desejar testar os serviços pelo Swagger.

---
_Projeto desenvolvido para Imóveis Pantanal._
