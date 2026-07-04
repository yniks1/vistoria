import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const urlParams = new URLSearchParams(window.location.search);
const idVistoria = urlParams.get('id');

onAuthStateChanged(auth, async (user) => {
    if (user) {
        if (!idVistoria) {
            alert("Vistoria não encontrada!");
            window.location.href = "dashboard.html";
            return;
        }
        carregarLaudo(idVistoria, user.uid);
    } else {
        window.location.href = "index.html";
    }
});

async function carregarLaudo(id, uid) {
    try {
        const docUser = await getDoc(doc(db, "usuarios", uid));
        if (docUser.exists()) {
            document.getElementById("laudo-empresa").textContent = docUser.data().nome_empresa;
        }

        const docRef = doc(db, "vistorias", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const dados = docSnap.data();

            document.getElementById("laudo-data").textContent = `Emitido em: ${new Date(dados.data_criacao).toLocaleString('pt-BR')}`;
            document.getElementById("laudo-placa").textContent = dados.identificacao.placa;
            document.getElementById("laudo-km").textContent = dados.identificacao.km;
            document.getElementById("laudo-chassi").textContent = dados.identificacao.chassi;
            document.getElementById("laudo-renavam").textContent = dados.identificacao.renavam;
            document.getElementById("laudo-hash").textContent = id;

            const obs = dados.observacoes ? dados.observacoes : "Nenhuma avaria descritiva registrada.";
            document.getElementById("laudo-obs").textContent = obs;

            // Cores do Status Principal
            const statusEl = document.getElementById("laudo-status");
            statusEl.textContent = dados.status_final;
            if (dados.status_final === "Aprovado") {
                statusEl.className = "text-lg font-bold px-3 py-1 rounded bg-emerald-50 text-emerald-700 uppercase border border-emerald-200";
            } else if (dados.status_final === "Recusado") {
                statusEl.className = "text-lg font-bold px-3 py-1 rounded bg-rose-50 text-rose-700 uppercase border border-rose-200";
            } else {
                statusEl.className = "text-lg font-bold px-3 py-1 rounded bg-amber-50 text-amber-700 uppercase border border-amber-200";
            }

            // 📋 INJETANDO O QUESTIONÁRIO NA TELA
            const checklistEl = document.getElementById("laudo-checklist");
            
            if (dados.checklist && dados.checklist.length > 0) {
                checklistEl.innerHTML = ""; // Limpa o "carregando"
                
                dados.checklist.forEach(item => {
                    // Pinta de vermelho se o item for reprovado
                    const corResposta = item.resposta.includes("Não Conforme") ? "text-rose-600 font-bold" : "text-primaria font-medium";
                    
                    checklistEl.innerHTML += `
                        <tr class="hover:bg-fundo/30 transition-colors">
                            <td class="px-4 py-2.5 text-primaria/80 whitespace-normal text-xs uppercase">${item.pergunta}</td>
                            <td class="px-4 py-2.5 text-right text-xs ${corResposta}">${item.resposta}</td>
                        </tr>
                    `;
                });
            } else {
                // Para vistorias antigas que foram salvas antes da gente criar essa funcionalidade
                checklistEl.innerHTML = `<tr><td class="p-4 text-primaria/50 italic text-center text-xs">O detalhamento do questionário não está disponível para esta vistoria antiga.</td></tr>`;
            }

        } else {
            alert("Documento não encontrado.");
            window.location.href = "dashboard.html";
        }
    } catch (error) {
        console.error("Erro ao buscar laudo:", error);
    }
}