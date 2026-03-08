# Estrutura do Banco de Dados - Imóveis Pantanal

Como o VS Code não suporta o gráfico nativamente, aqui está a estrutura completa e correta das nossas tabelas em um formato fácil de ler e consultar durante o desenvolvimento do projeto.

---

### Tabela: `Usuario`
*(Armazena Corretores, Administradores e Clientes)*

| Coluna | Tipo | Descrição |
|---|---|---|
| **id** | `int` | Primary Key (Chave Primária, Auto-incremento) |
| **nome** | `string` | Nome completo do usuário |
| **email** | `string` | Email para login/contato (Único) |
| **senha_hash** | `string` | Senha criptografada (Pode ser nulo para clientes) |
| **whatsapp** | `string` | Número do WhatsApp de contato |
| **papel** | `string` | Enum: `ADMIN`, `CORRETOR` ou `CLIENTE` |
| **created_at** | `datetime`| Data de cadastro |
| **updated_at** | `datetime`| Data da última alteração |

---

### Tabela: `FotoUsuario`
*(Foto de perfil)*

| Coluna | Tipo | Descrição |
|---|---|---|
| **id** | `int` | Primary Key |
| **usuario_id** | `int` | Foreign Key (Aponta para Usuario - Relacionamento 1:1) |
| **url** | `string` | Link ou caminho do arquivo da foto |
| **created_at** | `datetime`| Data de upload |

---

### Tabela: `Imovel`
*(A entidade principal do sistema)*

| Coluna | Tipo | Descrição |
|---|---|---|
| **id** | `int` | Primary Key |
| **titulo** | `string` | Título curto do anúncio |
| **descricao** | `text` | Texto longo descritivo |
| **tipo** | `string` | Enum ou String: `FAZENDA`, `CASA`, `TERRENO`, `APTO`... |
| **finalidade** | `string` | Enum: `VENDA` ou `ALUGUEL` |
| **preco** | `decimal` | Valor do imóvel |
| **area_total** | `decimal` | Em m² ou hectares |
| **area_util** | `decimal` | Em m² ou hectares |
| **quartos** | `int` | Quantidade de quartos |
| **suites** | `int` | Quantidade de suítes |
| **banheiros** | `int` | Quantidade de banheiros |
| **vagas_garagem_coberta**| `int` | Quantidade de vagas cobertas |
| **vagas_garagem_descoberta**| `int` | Quantidade de vagas descobertas |
| **status** | `string` | Enum: `DISPONIVEL`, `VENDIDO`, `INATIVO` |
| **corretor_id** | `int` | Foreign Key (Aponta para Usuario. Qual corretor é o responsável) |
| **aceita_financiamento** | `boolean` | Se aceita financiamento (true/false) |
| **muro** | `boolean` | Tem muro? (true/false) |
| **churrasqueira** | `boolean` | Tem churrasqueira? (true/false) |
| **piscina** | `boolean` | Tem piscina? (true/false) |
| **asfaltado** | `boolean` | Rua asfaltada? (true/false) |
| **portao_eletronico** | `boolean` | Tem portão eletrônico? (true/false) |
| **visualizacoes** | `int` | Contador de visitas ao anúncio |
| **created_at** | `datetime`| Data de criação do anúncio |

---

### Tabela: `Endereco`
*(Relacionamento 1:1 com o Imóvel)*

| Coluna | Tipo | Descrição |
|---|---|---|
| **id** | `int` | Primary Key |
| **imovel_id** | `int` | Foreign Key (Aponta para Imovel) |
| **logradouro** | `string` | Nome da rua/avenida |
| **numero** | `string` | Número ou "S/N" |
| **complemento** | `string` | Bloco, Apartamento, etc. |
| **bairro** | `string` | Bairro ou Região |
| **cidade** | `string` | Cidade |
| **created_at** | `datetime`| Data de cadastro |

---

### Tabela: `FotoImovel`
*(A galeria de fotos de cada anúncio. Relacionamento 1:N com Imóvel)*

| Coluna | Tipo | Descrição |
|---|---|---|
| **id** | `int` | Primary Key |
| **imovel_id** | `int` | Foreign Key (Aponta para Imovel) |
| **url** | `string` | Link ou caminho da imagem |
| **principal** | `boolean` | `true` (verdadeiro) se esta for a foto de capa que aparece na listagem |
| **ordem** | `int` | Número para ordenar o carrossel (1, 2, 3...) |
| **created_at** | `datetime`| Data de upload |
