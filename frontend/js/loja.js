// Sem login, volta para a tela de login
const usuario = usuarioLogado();
if (!usuario) {
    window.location.href = "index.html";
}

let jogos = [];
let jogosAdquiridos = new Set();
let saldoAtual = 0;

const listaJogos = document.getElementById("lista-jogos");
const filtroNome = document.getElementById("filtro-nome");
const filtroGenero = document.getElementById("filtro-genero");

async function carregarUsuario() {
    const dados = await buscarUsuario(usuario.id);
    saldoAtual = Number(dados.carteira);
    document.getElementById("nome-usuario").textContent = dados.nome;
    document.getElementById("saldo-usuario").textContent = formatarPreco(saldoAtual);
}

async function carregarJogos() {
    const [lista, adquiridos] = await Promise.all([
        buscarJogosHabilitados(),
        buscarJogosAdquiridos(usuario.id),
    ]);
    jogos = lista;
    jogosAdquiridos = new Set(adquiridos.map((j) => j.jogoId));

    // Tira do carrinho o que o usuário já tem
    jogosAdquiridos.forEach((id) => carrinho.delete(id));
    salvarCarrinho();
}

function preencherGeneros() {
    const generos = new Set();
    jogos.forEach((jogo) => generos.add(jogo.genero));

    generos.forEach((genero) => {
        const opcao = document.createElement("option");
        opcao.value = genero;
        opcao.textContent = genero;
        filtroGenero.appendChild(opcao);
    });
}

function jogosFiltrados() {
    const nome = filtroNome.value.trim().toLowerCase();
    const genero = filtroGenero.value;

    return jogos.filter((jogo) =>
        jogo.nome.toLowerCase().includes(nome) &&
        (genero === "" || jogo.genero === genero)
    );
}

function criarCard(jogo) {
    const adquirido = jogosAdquiridos.has(jogo.id);
    const noCarrinho = estaNoCarrinho(jogo.id);

    const coluna = document.createElement("div");
    coluna.className = "col-12 col-sm-6 col-lg-4 col-xl-3";
    coluna.innerHTML = `
        <div class="card card-jogo h-100 ${noCarrinho ? "no-carrinho" : ""}">
            <div class="card-jogo-topo d-flex align-items-center justify-content-center rounded-top">
                <i class="bi bi-joystick"></i>
            </div>
            <div class="card-body d-flex flex-column">
                <div class="row mb-2">
                    <div class="col-12">
                        <span class="badge badge-genero"></span>
                    </div>
                </div>
                <h5 class="card-title nome"></h5>
                <p class="descricao flex-grow-1"></p>
                <div class="row align-items-center g-2">
                    <div class="col-12 col-xxl-5 preco">${formatarPreco(jogo.preco)}</div>
                    <div class="col-12 col-xxl-7 acao"></div>
                </div>
            </div>
        </div>`;

    // textContent evita HTML vindo da API
    coluna.querySelector(".badge-genero").textContent = jogo.genero;
    coluna.querySelector(".nome").textContent = jogo.nome;
    coluna.querySelector(".descricao").textContent = jogo.descricao || "";

    const botao = document.createElement("button");
    botao.className = "btn w-100";

    if (adquirido) {
        botao.className += " btn-outline-secondary";
        botao.disabled = true;
        botao.innerHTML = `<i class="bi bi-check2-circle"></i> Adquirido`;
    } else if (noCarrinho) {
        botao.className += " btn-contorno-verde";
        botao.innerHTML = `<i class="bi bi-cart-dash"></i> Remover`;
        botao.addEventListener("click", () => removerDoCarrinho(jogo.id));
    } else {
        botao.className += " btn-verde";
        botao.innerHTML = `<i class="bi bi-cart-plus"></i> Adicionar`;
        botao.addEventListener("click", () => adicionarAoCarrinho(jogo));
    }

    coluna.querySelector(".acao").appendChild(botao);
    return coluna;
}

function renderizarJogos() {
    const lista = jogosFiltrados();
    listaJogos.innerHTML = "";

    lista.forEach((jogo) => {
        listaJogos.appendChild(criarCard(jogo));
    });

    document.getElementById("sem-jogos").classList.toggle("d-none", lista.length > 0);
}

// Redesenha cards e carrinho juntos
function atualizarTela() {
    renderizarJogos();
    renderizarCarrinho();
}

function mostrarAlerta(mensagem, tipo) {
    const alerta = document.getElementById("alerta");
    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensagem;
    setTimeout(() => alerta.classList.add("d-none"), 5000);
}

filtroNome.addEventListener("input", renderizarJogos);
filtroGenero.addEventListener("change", renderizarJogos);
document.getElementById("btn-limpar-filtro").addEventListener("click", () => {
    filtroNome.value = "";
    filtroGenero.value = "";
    renderizarJogos();
});
document.getElementById("btn-sair").addEventListener("click", sair);

// Botão de health só aparece para o adm
document.getElementById("link-health").classList.toggle("d-none", !ehAdm());
document.getElementById("link-slides").classList.toggle("d-none", !ehAdm());

async function iniciar() {
    try {
        await carregarUsuario();
        await carregarJogos();
        preencherGeneros();
    } catch (erro) {
        mostrarAlerta("Erro ao carregar a loja: " + erro.message, "danger");
    }
    atualizarTela();
}

if (usuario) {
    iniciar();
}
