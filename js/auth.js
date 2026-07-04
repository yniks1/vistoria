import { auth, db } from "./firebase-config.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Elementos da Tela
const btnTabLogin = document.getElementById("btn-tab-login");
const btnTabCadastro = document.getElementById("btn-tab-cadastro");
const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");
const msgErro = document.getElementById("msg-erro");

// Classes para a aba ATIVA e INATIVA atualizadas com a nova paleta
const classAtiva = "w-1/2 py-2 text-sm text-center font-semibold rounded-md bg-white text-primaria shadow-sm transition-all";
const classInativa = "w-1/2 py-2 text-sm text-center font-semibold rounded-md text-primaria/50 hover:text-primaria transition-all";

// Lógica de alternar as abas na interface
btnTabLogin.addEventListener("click", () => {
    formLogin.classList.remove("hidden");
    formCadastro.classList.add("hidden");
    btnTabLogin.className = classAtiva;
    btnTabCadastro.className = classInativa;
    msgErro.classList.add("hidden");
});

btnTabCadastro.addEventListener("click", () => {
    formCadastro.classList.remove("hidden");
    formLogin.classList.add("hidden");
    btnTabCadastro.className = classAtiva;
    btnTabLogin.className = classInativa;
    msgErro.classList.add("hidden");
});

// Função para mostrar erros na tela
function exibirErro(mensagem) {
    msgErro.textContent = mensagem;
    msgErro.classList.remove("hidden");
}

// 🚀 EVENTO: Criar Conta (Cadastro)
formCadastro.addEventListener("submit", async (e) => {
    e.preventDefault();
    msgErro.classList.add("hidden");

    const nome = document.getElementById("cad-nome").value;
    const email = document.getElementById("cad-email").value;
    const senha = document.getElementById("cad-senha").value;

    // Feedback visual de carregamento
    const btnSubmit = formCadastro.querySelector("button[type='submit']");
    const textoOriginal = btnSubmit.textContent;
    btnSubmit.textContent = "Registrando...";
    btnSubmit.disabled = true;

    try {
        // 1. Cria o usuário no Firebase Auth
        const credencial = await createUserWithEmailAndPassword(auth, email, senha);
        const user = credencial.user;

        // 2. Salva o Nome da Empresa no Firestore usando o UID do usuário
        await setDoc(doc(db, "usuarios", user.uid), {
            id_usuario: user.uid,
            nome_empresa: nome,
            email: email,
            criado_em: new Date().toISOString()
        });

        // Cadastro feito com sucesso! Redireciona para o Dashboard
        window.location.href = "dashboard.html";

    } catch (error) {
        console.error(error);
        if (error.code === "auth/email-already-in-use") {
            exibirErro("Este e-mail já está em uso.");
        } else if (error.code === "auth/weak-password") {
            exibirErro("A senha deve ter pelo menos 6 caracteres.");
        } else {
            exibirErro("Erro ao criar conta. Verifique os dados.");
        }
        btnSubmit.textContent = textoOriginal;
        btnSubmit.disabled = false;
    }
});

// 🔑 EVENTO: Fazer Login
formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    msgErro.classList.add("hidden");

    const email = document.getElementById("login-email").value;
    const senha = document.getElementById("login-senha").value;

    // Feedback visual de carregamento
    const btnSubmit = formLogin.querySelector("button[type='submit']");
    const textoOriginal = btnSubmit.textContent;
    btnSubmit.textContent = "Acessando...";
    btnSubmit.disabled = true;

    try {
        // Autentica o usuário no Firebase
        await signInWithEmailAndPassword(auth, email, senha);
        // Login com sucesso! Redireciona para o Dashboard
        window.location.href = "dashboard.html";
    } catch (error) {
        console.error(error);
        exibirErro("E-mail ou senha incorretos.");
        btnSubmit.textContent = textoOriginal;
        btnSubmit.disabled = false;
    }
});