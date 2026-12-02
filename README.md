# ⚙️ Imóveis Pantanal — API (Backend)

API REST de uma plataforma de anúncios imobiliários focada na região do Pantanal (fazendas, chácaras, ranchos, casas e terrenos). Ela concentra as regras de negócio de **imóveis**, **usuários/corretores**, **favoritos** e **upload de fotos** em object storage, e atende o frontend da plataforma **Imóveis Pantanal**.

> Projeto de portfólio. O objetivo foi construir um backend completo, do modelo de dados ao armazenamento de arquivos em nuvem, com as decisões que aparecem em um produto real.

---

## 📑 Sumário

- [Tecnologias](#-tecnologias)
- [Funcionalidades](#-funcionalidades)
- [Arquitetura e estrutura do projeto](#-arquitetura-e-estrutura-do-projeto)
- [Modelo de dados](#-modelo-de-dados)
- [Endpoints](#-endpoints)
- [Como executar](#-como-executar)
- [Pontos de aprendizado](#-pontos-de-aprendizado)
- [Próximos passos](#-próximos-passos)

---

## 🚀 Tecnologias

| Camada | Tecnologia | Uso no projeto |
|---|---|---|
| Runtime / Framework | **Node.js** + **Express 5** | Servidor HTTP, roteamento modular e middlewares |
| Banco de dados | **PostgreSQL 15** (via **Docker Compose**) | Persistência relacional |
| ORM | **Prisma 6** | Schema declarativo, migrations versionadas e consultas tipadas |
| Autenticação | **JWT** (`jsonwebtoken`) + **bcrypt** | Login stateless com token de 1 dia e hash de senhas |
| Upload | **Multer** (memory storage) | Recebe `multipart/form-data` e valida tipo/tamanho dos arquivos |
| Armazenamento | **Cloudflare R2** via **AWS SDK v3 (S3)** | Guarda as imagens de imóveis e de perfil |
| Documentação | **Swagger** (`swagger-jsdoc` + `swagger-ui-express`) | Documentação OpenAPI gerada a partir de comentários JSDoc nas rotas |
| Dev tools | **Nodemon**, **dotenv**, **Insomnia** | Hot reload, variáveis de ambiente e coleção de requisições |

---

## 🌟 Funcionalidades

- **Autenticação e perfis**: cadastro, login com retorno de token JWT e três papéis de usuário (`ADMIN`, `CORRETOR`, `CLIENTE`). Um middleware protege as rotas privadas.
- **CRUD de imóveis**: o imóvel é vinculado automaticamente ao corretor autenticado (o `id` vem do token, não do corpo da requisição).
- **Busca com filtros e paginação**: filtros por cidade, bairro, tipo, finalidade (venda/aluguel), faixa de preço, faixa de área, quartos, suítes, vagas e piscina, com ordenação por preço ou data. A listagem e a contagem total rodam juntas em uma `$transaction`.
- **Painel do corretor**: rota `/imoveis/meus` com os anúncios do corretor logado, incluindo a contagem de favoritos de cada um.
- **Contador de visualizações**: cada acesso ao detalhe de um imóvel incrementa `visualizacoes` de forma atômica (`increment`).
- **Favoritos**: rota de *toggle* (favorita/desfavorita) e listagem dos favoritos do usuário. Uma chave única composta (`usuario_id + imovel_id`) impede duplicatas.
- **Galeria de fotos**: upload de até 15 imagens por requisição, enviadas ao R2 em paralelo, com definição de foto principal e reordenação em lote dentro de uma transação.
- **Foto de perfil**: relação 1:1 com o usuário, com upload, troca e remoção.
- **Endereço do imóvel**: relação 1:1, criada ou atualizada pela mesma rota (upsert).
- **Documentação interativa**: Swagger UI disponível em `/docs`.

---

## 🏗️ Arquitetura e estrutura do projeto

A API segue uma arquitetura em camadas, inspirada em MVC, separando **rotas → middlewares → controllers → acesso a dados (Prisma)**:

```
Requisição HTTP
     │
     ▼
 server.js ──► CORS, JSON parser, Swagger (/docs)
     │
     ▼
 src/routes/index.js ──► agrupa os routers sob /api
     │
     ▼
 Middlewares ──► verificarToken (JWT) · upload (Multer)
     │
     ▼
 Controllers ──► regras de negócio
     │                    │
     ▼                    ▼
 Prisma Client      Cloudflare R2 (S3 API)
     │
     ▼
 PostgreSQL
```

```
imoveis-pantanal-server/
├── server.js                    # Ponto de entrada: middlewares globais, Swagger, rotas e 404
├── docker-compose.yml           # PostgreSQL 15 em container (porta 5443 no host)
├── .env.example                 # Modelo das variáveis de ambiente
├── database_diagram.md          # Documentação das tabelas e relacionamentos
├── insomnia-imoveis-pantanal.json  # Coleção de requisições para o Insomnia
├── test-upload.js               # Script para testar a conexão com o Cloudflare R2
│
├── prisma/
│   ├── schema.prisma            # Modelos, enums e relacionamentos
│   └── migrations/              # Histórico versionado das migrations
│
└── src/
    ├── config/
    │   ├── r2.js                # Cliente S3 apontando para o Cloudflare R2
    │   └── swagger.js           # Definição OpenAPI + esquema de segurança Bearer
    ├── prisma/
    │   └── client.js            # Instância única (singleton) do PrismaClient
    ├── middlewares/
    │   ├── verificarToken.js    # Valida o JWT e injeta { id, papel } em request.usuario
    │   └── upload.js            # Multer em memória, só imagens, limite de 5 MB
    ├── routes/
    │   ├── index.js             # Router raiz com rotas aninhadas
    │   ├── usuario.routes.js
    │   ├── corretor.routes.js
    │   ├── imovel.routes.js
    │   ├── endereco.routes.js
    │   ├── foto-imovel.routes.js
    │   ├── foto-usuario.routes.js
    │   └── favoritos.routes.js
    └── controllers/
        ├── UsuarioController.js
        ├── ImovelController.js
        ├── EnderecoController.js
        ├── FotoImovelController.js
        ├── FotoUsuarioController.js
        └── FavoritoController.js
```

**Decisões de design:**

- **Rotas aninhadas** (`/imoveis/:imovel_id/fotos`, `/imoveis/:imovel_id/endereco`, `/usuarios/:usuario_id/foto`) deixam explícito que esses recursos pertencem a outro e não existem sozinhos.
- **Upload em memória, sem disco**: o Multer guarda o arquivo como `Buffer`, que vai direto para o R2. O servidor fica *stateless* e pode ser escalado ou hospedado em ambientes com sistema de arquivos efêmero.
- **Cloudflare R2 com a API do S3**: o mesmo SDK funciona com AWS S3, então trocar de provedor exige só mudar a configuração. O R2 também não cobra tráfego de saída, o que importa em um site cheio de imagens.
- **Singleton do Prisma Client**: uma única instância compartilhada evita abrir conexões demais com o banco.

---

## 🗃️ Modelo de dados

```
Usuario 1───1 FotoUsuario
   │
   ├──1───N Imovel (como corretor) 1───1 Endereco
   │           │
   │           ├──1───N FotoImovel
   │           │
   └──1───N Favorito N───1 Imovel
```

- **Enums** garantem a integridade dos domínios: `PapelUsuario`, `TipoImovel`, `FinalidadeImovel` e `StatusImovel`.
- **`Decimal(12,2)`** para preço e áreas, evitando erros de arredondamento de ponto flutuante.
- **`onDelete: Cascade`** em fotos, endereço e favoritos: apagar um imóvel ou usuário remove os dados dependentes.
- **`@@unique([usuario_id, imovel_id])`** em `Favorito` garante, no próprio banco, que o mesmo imóvel não seja favoritado duas vezes.

Detalhes de cada tabela em [database_diagram.md](database_diagram.md).

---

## 🔌 Endpoints

Todas as rotas têm o prefixo `/api`. 🔒 = requer `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/usuarios` | Cadastro de usuário |
| `POST` | `/usuarios/login` | Login (retorna JWT) |
| `GET` | `/usuarios` · `/usuarios/:id` | Listagem / detalhe de usuários |
| `PUT` · `DELETE` 🔒 | `/usuarios/:id` | Atualiza / remove usuário |
| `GET` · `PUT` · `DELETE` | `/usuarios/:usuario_id/foto` | Foto de perfil |
| `GET` | `/corretores` · `/corretores/:id` | Corretores públicos |
| `GET` | `/imoveis` | Listagem com filtros e paginação |
| `GET` | `/imoveis/:id` | Detalhe (incrementa visualizações) |
| `GET` 🔒 | `/imoveis/meus` | Imóveis do corretor logado |
| `POST` · `PUT` · `DELETE` 🔒 | `/imoveis` · `/imoveis/:id` | CRUD de imóveis |
| `GET` · `PUT` · `DELETE` | `/imoveis/:imovel_id/endereco` | Endereço do imóvel (upsert) |
| `GET` · `POST` | `/imoveis/:imovel_id/fotos` | Galeria / upload múltiplo (`fotos`, até 15) |
| `PUT` | `/imoveis/:imovel_id/fotos/reorder` | Reordena e define a foto principal |
| `DELETE` | `/imoveis/:imovel_id/fotos/:id` | Remove uma foto |
| `GET` 🔒 | `/favoritos` | Favoritos do usuário |
| `POST` 🔒 | `/favoritos/:imovel_id/toggle` | Favorita / desfavorita |

**Exemplo de busca filtrada:**

```http
GET /api/imoveis?cidade=Corumbá&tipo=FAZENDA&finalidade=VENDA&preco_max=5000000&sort=preco_asc&page=1&limit=9
```

```json
{
  "data": [ { "id": 1, "titulo": "...", "endereco": { }, "fotos": [ ], "corretor": { }, "_count": { "favoritos": 3 } } ],
  "total": 27,
  "page": 1,
  "totalPages": 3
}
```

A documentação completa, com corpos de requisição, está no Swagger em **`/docs`**.

---

## 💻 Como executar

**Pré-requisitos:** Node.js 18+, Docker e uma conta no Cloudflare R2 (necessária só para os uploads).

1. **Instale as dependências**
   ```bash
   npm install
   ```

2. **Suba o banco de dados**
   ```bash
   docker compose up -d
   ```

3. **Configure as variáveis de ambiente**: copie `.env.example` para `.env` e preencha os valores.
   ```env
   # O docker-compose expõe o Postgres na porta 5443 do host
   DATABASE_URL="postgresql://postgres:password123@localhost:5443/imoveis_pantanal?schema=public"
   JWT_SECRET="defina-um-segredo-forte"
   PORT=3333

   R2_ACCOUNT_ID="..."
   R2_ACCESS_KEY_ID="..."
   R2_SECRET_ACCESS_KEY="..."
   R2_BUCKET_NAME="..."
   R2_PUBLIC_URL="https://seu-dominio-publico-r2.com"
   ```

4. **Aplique as migrations**
   ```bash
   npx prisma migrate dev
   ```

5. **Inicie o servidor**
   ```bash
   npm run dev
   ```

A API sobe em `http://localhost:3333` e o Swagger em `http://localhost:3333/docs`.

> 💡 Para testar a conexão com o R2 sem passar pela API, rode `node test-upload.js`.
> 💡 Importe `insomnia-imoveis-pantanal.json` no Insomnia para ter todas as requisições prontas.

---

## 🧠 Pontos de aprendizado

- **Modelagem relacional com Prisma**: relações 1:1, 1:N e N:N (favoritos como tabela de junção explícita), enums, chaves únicas compostas, exclusão em cascata e o uso de `Decimal` para valores monetários.
- **Migrations versionadas**: o banco evolui por migrations (ex.: a tabela de favoritos entrou depois do schema inicial), e não por alterações manuais.
- **Autenticação stateless com JWT**: middleware que valida o token e injeta o usuário na requisição. Os dados sensíveis (como o `corretor_id`) saem do token, e não do corpo enviado pelo cliente.
- **Segurança de senhas**: hash com bcrypt (salt rounds = 10), sem guardar senha em texto puro.
- **Upload para object storage**: o fluxo `multipart → Buffer em memória → PutObjectCommand → URL pública`, a geração de nomes únicos com `crypto.randomUUID()` para evitar colisões e o uso de `Promise.all` para enviar vários arquivos em paralelo.
- **Transações**: `prisma.$transaction` para reordenar a galeria de forma atômica (todas as fotos atualizam ou nenhuma) e para buscar a página e o total juntos.
- **Consultas dinâmicas**: montar o `where` do Prisma aos poucos, a partir dos query params, com filtros por faixa (`gte`/`lte`), `OR` e filtros em relações (`endereco.cidade`).
- **Design de API REST**: rotas aninhadas para recursos dependentes, status HTTP adequados (`201`, `204`, `400`, `401`, `404`) e um fallback 404 global.
- **Documentação como código**: o Swagger é gerado dos comentários JSDoc nas próprias rotas, o que mantém a documentação perto da implementação.
- **Ambiente reproduzível**: Docker Compose para o banco (inclusive mudando a porta do host para não conflitar com um Postgres local) e configuração via `.env`.
- **CORS**: configurar origens, métodos e headers permitidos para o frontend consumir a API.

---

## 🔭 Próximos passos

Melhorias mapeadas para a evolução do projeto:

- [ ] **Autorização por dono do recurso**: hoje qualquer usuário autenticado pode editar ou excluir imóveis e fotos. Falta verificar se `imovel.corretor_id === request.usuario.id` (ou se o papel é `ADMIN`).
- [ ] **Proteger as rotas de fotos e endereço** com o middleware `verificarToken`.
- [ ] **Validação de entrada** com Zod ou Joi, em vez de repassar `request.body` direto para o Prisma.
- [ ] **Testes automatizados** (Jest + Supertest) para controllers e rotas.
- [ ] **Remover as imagens do R2** quando a foto ou o imóvel forem excluídos.
- [ ] **Restringir o CORS** ao domínio do frontend em produção.
- [ ] **Tratamento de erros centralizado** em um middleware de erro.
- [ ] **Remover as declarações de rotas duplicadas** e o fallback do `JWT_SECRET` no código.

---

_Projeto desenvolvido para fins de portfólio — Imóveis Pantanal._
