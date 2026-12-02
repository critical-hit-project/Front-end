// Se já está logado, vai direto para a loja
if (usuarioLogado()) {
    window.location.href = "loja.html";
}

const formLogin = document.getElementById("form-login");
const erroLogin = document.getElementById("erro-login");
const btnEntrar = document.getElementById("btn-entrar");

formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    erroLogin.classList.add("d-none");

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value;

    if (!email || !senha) {
        mostrarErro("Preencha e-mail e senha");
        return;
    }

    btnEntrar.disabled = true;
    try {
        const usuario = await login(email, senha);
        salvarUsuario({ id: usuario.id, nome: usuario.nome, email: usuario.email });
        window.location.href = "loja.html";
    } catch (erro) {
        mostrarErro(erro.message);
    } finally {
        btnEntrar.disabled = false;
    }
});

function mostrarErro(mensagem) {
    erroLogin.textContent = mensagem;
    erroLogin.classList.remove("d-none");
}
