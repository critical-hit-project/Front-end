// Todas as chamadas passam pelo nginx (mesma origem, sem CORS)
const API = {
    jogo: "/api/jogo",
    usuario: "/api/usuario",
    loja: "/api/loja",
};

// Faz o fetch e lança um erro com a mensagem da API, se houver
async function requisitar(url, opcoes = {}) {
    const resposta = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...opcoes,
    });

    if (!resposta.ok) {
        let mensagem = "Erro " + resposta.status;
        try {
            const corpo = await resposta.json();
            if (corpo.mensagem) mensagem = corpo.mensagem;
        } catch (e) {
            // corpo vazio ou não é JSON
        }
        throw new Error(mensagem);
    }

    if (resposta.status === 204) return null;
    return resposta.json();
}

function login(email, senha) {
    return requisitar(`${API.usuario}/usuarios/login`, {
        method: "POST",
        body: JSON.stringify({ email, senha }),
    });
}

function buscarUsuario(id) {
    return requisitar(`${API.usuario}/usuarios/${id}`);
}

function buscarJogosAdquiridos(id) {
    return requisitar(`${API.usuario}/usuarios/${id}/jogos-adquiridos`);
}

function buscarJogosHabilitados() {
    return requisitar(`${API.jogo}/jogos/habilitados`);
}

function comprar(usuarioId, jogoIds) {
    return requisitar(`${API.loja}/carrinho`, {
        method: "POST",
        body: JSON.stringify({ usuarioId, jogoIds }),
    });
}

// Usuário logado fica no localStorage
function usuarioLogado() {
    const dados = localStorage.getItem("usuario");
    return dados ? JSON.parse(dados) : null;
}

function salvarUsuario(usuario) {
    localStorage.setItem("usuario", JSON.stringify(usuario));
}

// Só o adm vê a página de health
const EMAIL_ADM = "adm@criticalhit.com";

function ehAdm() {
    const usuario = usuarioLogado();
    return usuario != null && (usuario.email || "").toLowerCase() === EMAIL_ADM;
}

function sair() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("carrinho");
    window.location.href = "index.html";
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
