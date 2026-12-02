// Só o adm entra. Sem login vai para o login; outro usuário vai para a loja
if (!usuarioLogado()) {
    window.location.replace("index.html");
} else if (!ehAdm()) {
    window.location.replace("loja.html");
}

// Cada serviço passa pelo nginx (mesma origem)
const servicos = [
    { id: "jogo", nome: "jogo-service", porta: 8081, url: "/api/jogo/actuator/health", icone: "bi-joystick" },
    { id: "usuario", nome: "usuario-service", porta: 8082, url: "/api/usuario/actuator/health", icone: "bi-person" },
    { id: "loja", nome: "loja-service", porta: 8080, url: "/api/loja/actuator/health", icone: "bi-cart3" },
];

// Guarda o último resultado de cada serviço
const resultados = {};
let filtroAtual = "todos";

async function checar(servico) {
    const inicio = performance.now();
    try {
        const resposta = await fetch(servico.url, { cache: "no-store" });
        const tempo = Math.round(performance.now() - inicio);
        let status = "DOWN";
        try {
            const corpo = await resposta.json();
            status = corpo.status || status;
        } catch (e) {
            // nginx devolve HTML quando o serviço está fora (502)
        }
        resultados[servico.id] = { status, codigo: resposta.status, tempo, hora: new Date() };
    } catch (erro) {
        resultados[servico.id] = { status: "DOWN", codigo: "-", tempo: null, hora: new Date() };
    }
}

async function checarTodos() {
    servicos.forEach((s) => {
        if (!resultados[s.id]) resultados[s.id] = { status: "CARREGANDO" };
    });
    renderizar();
    await Promise.all(servicos.map(checar));
    renderizar();
}

function criarCard(servico) {
    const r = resultados[servico.id] || { status: "CARREGANDO" };
    const up = r.status === "UP";
    const carregando = r.status === "CARREGANDO";

    const classeCard = carregando ? "" : up ? "up" : "down";
    const classeStatus = carregando ? "status-carregando" : up ? "status-up" : "status-down";
    const icone = carregando ? "bi-hourglass-split" : up ? "bi-check-circle-fill" : "bi-x-circle-fill";

    const coluna = document.createElement("div");
    coluna.className = filtroAtual === "todos" ? "col-12 col-md-6 col-lg-4" : "col-12 col-md-8 col-lg-6 mx-auto";
    coluna.innerHTML = `
        <div class="card card-health h-100 p-3 ${classeCard}">
            <div class="row align-items-center mb-3">
                <div class="col-8">
                    <h5 class="mb-0"><i class="bi ${servico.icone} text-verde"></i> ${servico.nome}</h5>
                    <span class="detalhe">porta ${servico.porta}</span>
                </div>
                <div class="col-4 text-end ${classeStatus}">
                    <i class="bi ${icone}" style="font-size: 2rem;"></i>
                </div>
            </div>
            <div class="row">
                <div class="col-6 detalhe">Status</div>
                <div class="col-6 text-end fw-bold ${classeStatus}">${r.status}</div>
            </div>
            <div class="row">
                <div class="col-6 detalhe">HTTP</div>
                <div class="col-6 text-end">${r.codigo ?? "-"}</div>
            </div>
            <div class="row">
                <div class="col-6 detalhe">Tempo</div>
                <div class="col-6 text-end">${r.tempo != null ? r.tempo + " ms" : "-"}</div>
            </div>
            <div class="row">
                <div class="col-6 detalhe">Última checagem</div>
                <div class="col-6 text-end">${r.hora ? r.hora.toLocaleTimeString("pt-BR") : "-"}</div>
            </div>
            <div class="row mt-3">
                <div class="col-12">
                    <a href="http://localhost:${servico.porta}/actuator/health" target="_blank" class="detalhe">
                        localhost:${servico.porta}/actuator/health <i class="bi bi-box-arrow-up-right"></i>
                    </a>
                </div>
            </div>
        </div>`;
    return coluna;
}

function renderizar() {
    const lista = document.getElementById("lista-servicos");
    lista.innerHTML = "";

    servicos
        .filter((s) => filtroAtual === "todos" || s.id === filtroAtual)
        .forEach((s) => lista.appendChild(criarCard(s)));

    let ups = 0;
    servicos.forEach((s) => {
        if (resultados[s.id]?.status === "UP") ups++;
    });
    document.getElementById("resumo").textContent = `${ups} de ${servicos.length} serviços UP`;
}

function criarFiltros() {
    const opcoes = [{ id: "todos", nome: "Todos" }, ...servicos];
    const grupo = document.getElementById("filtros");

    opcoes.forEach((opcao) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "btn btn-contorno-verde btn-filtro" + (opcao.id === filtroAtual ? " active" : "");
        botao.textContent = opcao.nome;
        botao.addEventListener("click", () => {
            filtroAtual = opcao.id;
            grupo.querySelectorAll(".btn-filtro").forEach((b) => b.classList.remove("active"));
            botao.classList.add("active");
            renderizar();
        });
        grupo.appendChild(botao);
    });
}

document.getElementById("btn-atualizar").addEventListener("click", checarTodos);

if (ehAdm()) {
    criarFiltros();
    checarTodos();
    setInterval(checarTodos, 10000);
}
