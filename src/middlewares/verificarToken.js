const jwt = require("jsonwebtoken");

function verificarToken(request, response, next) {
    // Pega o token do cabeçalho de Autorização (Authorization: Bearer <token>)
    const authHeader = request.headers.authorization;

    if (!authHeader) {
        return response.status(401).json({ error: "Token não fornecido" });
    }

    // O token vem no formato "Bearer token123...", nós quebramos pelo espaço para pegar só o token
    const [, token] = authHeader.split(" ");

    try {
        // Verifica e decodifica o token usando o mesmo secret que usamos no Controller
        const decodificado = jwt.verify(
            token,
            process.env.JWT_SECRET || "segredo_super_seguro_da_api"
        );

        // Salva o id e o papel do usuario para usarmos em outras rotas caso precise (exemplo: bloquear delete pra quem nao for admin)
        request.usuario = {
            id: decodificado.id,
            papel: decodificado.papel
        };

        // Caso de sucesso, passa para frente (para o próximo middleware ou para o Controller final resolver a request)
        return next();
    } catch (error) {
        return response.status(401).json({ error: "Token inválido ou expirado" });
    }
}

module.exports = verificarToken;
