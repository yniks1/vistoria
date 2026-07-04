import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let usuarioAtual = null;

// Garante que só usuários logados podem fazer vistoria
onAuthStateChanged(auth, (user) => {
    if (user) {
        usuarioAtual = user;
    } else {
        window.location.href = "index.html";
    }
});

const formVistoria = document.getElementById("form-vistoria");
const msgSalvando = document.getElementById("msg-salvando");

formVistoria.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    // Esconde o botão e mostra mensagem de carregamento
    const btnSubmit = formVistoria.querySelector("button[type='submit']");
    btnSubmit.classList.add("hidden");
    msgSalvando.classList.remove("hidden");

    // 1. Coletando os dados de identificação
    const placa = document.getElementById("placa").value.toUpperCase();
    const km = document.getElementById("km").value;
    const chassi = document.getElementById("chassi").value.toUpperCase();
    const renavam = document.getElementById("renavam").value;
    const observacoes = document.getElementById("observacoes").value;

    // 2. Analisando e Salvando os Itens Críticos e Estéticos
    let possuiFalhaCritica = false;
    let possuiFalhaEstetica = false;
    const respostasChecklist = []; // Nova lista para guardar o questionário

    // Captura Itens Críticos
    const criticos = document.querySelectorAll(".critico");
    criticos.forEach(select => {
        const pergunta = select.previousElementSibling.textContent;
        const resposta = select.options[select.selectedIndex].text;
        respostasChecklist.push({ pergunta, resposta });
        
        if (select.value === "nao_conforme") possuiFalhaCritica = true;
    });

    // Captura Itens Estéticos
    const esteticos = document.querySelectorAll(".estetico");
    esteticos.forEach(select => {
        const pergunta = select.previousElementSibling.textContent;
        const resposta = select.options[select.selectedIndex].text;
        respostasChecklist.push({ pergunta, resposta });

        if (select.value === "nao_conforme") possuiFalhaEstetica = true;
    });

    // 4. Inteligência do Status Final
    let statusFinal = "Aprovado";
    if (possuiFalhaCritica) {
        statusFinal = "Recusado";
    } else if (possuiFalhaEstetica) {
        statusFinal = "Aprovado com Restrições";
    }

    // 5. Montando o documento para o Banco de Dados (AGORA COM O CHECKLIST)
    const dadosVistoria = {
        id_usuario: usuarioAtual.uid,
        data_criacao: new Date().toISOString(),
        status_final: statusFinal,
        identificacao: { placa, km, chassi, renavam },
        observacoes: observacoes,
        checklist: respostasChecklist // Guardando as respostas exatas
    };

    try {
        await addDoc(collection(db, "vistorias"), dadosVistoria);
        window.location.href = "dashboard.html";
    } catch (error) {
        console.error("Erro ao salvar vistoria:", error);
        alert("Erro ao salvar. Tente novamente.");
        btnSubmit.classList.remove("hidden");
        msgSalvando.classList.add("hidden");
    }
});