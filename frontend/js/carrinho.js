// Map com o id como chave: o mesmo jogo nunca entra duas vezes
const carrinho = new Map(JSON.parse(localStorage.getItem("carrinho") || "[]"));

function salvarCarrinho() {
    localStorage.setItem("carrinho", JSON.stringify([...carrinho]));
}

function estaNoCarrinho(id) {
    return carrinho.has(id);
}

function adicionarAoCarrinho(jogo) {
    if (carrinho.has(jogo.id)) return; // não repete
    carrinho.set(jogo.id, { id: jogo.id, nome: jogo.nome, preco: jogo.preco });
    salvarCarrinho();
    atualizarTela();
}

// Usada pelo card e pelo próprio carrinho
function removerDoCarrinho(id) {
    carrinho.delete(id);
    salvarCarrinho();
    atualizarTela();
}

function limparCarrinho() {
    carrinho.clear();
    salvarCarrinho();
}

function totalCarrinho() {
    let total = 0;
    carrinho.forEach((item) => {
        total += Number(item.preco);
    });
    return total;
}

function renderizarCarrinho() {
    const lista = document.getElementById("itens-carrinho");
    const vazio = document.getElementById("carrinho-vazio");
    const btnPagar = document.getElementById("btn-pagar");
    const avisoSaldo = document.getElementById("aviso-saldo");

    lista.innerHTML = "";

    carrinho.forEach((item) => {
        const linha = document.createElement("div");
        linha.className = "row item-carrinho py-2 align-items-center";
        linha.innerHTML = `
            <div class="col-7"></div>
            <div class="col-3 text-end text-verde">${formatarPreco(item.preco)}</div>
            <div class="col-2 text-end">
                <button class="btn btn-sm btn-link btn-remover-item" title="Remover">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>`;
        linha.querySelector(".col-7").textContent = item.nome;
        linha.querySelector("button").addEventListener("click", () => removerDoCarrinho(item.id));
        lista.appendChild(linha);
    });

    const total = totalCarrinho();
    const semSaldo = total > saldoAtual;

    document.getElementById("qtd-carrinho").textContent = carrinho.size;
    document.getElementById("total-carrinho").textContent = formatarPreco(total);
    document.getElementById("saldo-carrinho").textContent = formatarPreco(saldoAtual);
    vazio.classList.toggle("d-none", carrinho.size > 0);
    avisoSaldo.classList.toggle("d-none", !semSaldo || carrinho.size === 0);

    // Não paga sem itens nem sem saldo
    btnPagar.disabled = carrinho.size === 0 || semSaldo;
}

async function pagar() {
    const btnPagar = document.getElementById("btn-pagar");
    if (carrinho.size === 0) return;

    btnPagar.disabled = true;
    try {
        await comprar(usuario.id, [...carrinho.keys()]);
        limparCarrinho();
        await carregarUsuario();
        await carregarJogos();
        mostrarAlerta("Compra realizada com sucesso!", "success");
        bootstrap.Offcanvas.getInstance(document.getElementById("carrinho"))?.hide();
    } catch (erro) {
        mostrarAlerta("Não foi possível concluir a compra: " + erro.message, "danger");
    } finally {
        atualizarTela();
    }
}

document.getElementById("btn-pagar").addEventListener("click", pagar);
