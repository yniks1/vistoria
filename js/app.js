import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const nomeEmpresaEl = document.getElementById("nome-empresa");
const btnLogout = document.getElementById("btn-logout");
const listaVistoriasEl = document.getElementById("lista-vistorias");

// 🛡️ PROTEÇÃO DE ROTA E CARREGAMENTO DE DADOS
onAuthStateChanged(auth, async (user) => {
    if (user) {
        // 1. Busca o nome da empresa
        try {
            const docRef = doc(db, "usuarios", user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                nomeEmpresaEl.textContent = docSnap.data().nome_empresa;
                nomeEmpresaEl.classList.remove("hidden"); // Garante que o nome apareça
            } else {
                nomeEmpresaEl.textContent = "Empresa não encontrada";
            }
        } catch (error) {
            console.error("Erro ao buscar dados da empresa:", error);
            nomeEmpresaEl.textContent = "Erro ao carregar";
        }

        // 2. Carrega a tabela de vistorias com o visual moderno
        carregarVistorias(user.uid);

    } else {
        // Se NÃO estiver logado, volta pro Login
        window.location.href = "index.html";
    }
});

// 📊 FUNÇÃO PARA BUSCAR E MOSTRAR AS VISTORIAS
async function carregarVistorias(uid) {
    try {
        const q = query(collection(db, "vistorias"), where("id_usuario", "==", uid));
        const querySnapshot = await getDocs(q);

        // Estado Vazio Moderno
        if (querySnapshot.empty) {
            listaVistoriasEl.innerHTML = `
                <div class="text-center py-12">
                    <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 border border-slate-100 mb-4">
                        <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    </div>
                    <h3 class="text-sm font-semibold text-slate-900">Nenhuma vistoria registrada</h3>
                    <p class="text-sm text-slate-500 mt-1">Comece criando sua primeira vistoria clicando no botão acima.</p>
                </div>
            `;
            return;
        }

        listaVistoriasEl.innerHTML = "";
        
        let htmlTabela = `
            <div class="overflow-x-auto -mx-6 -my-6">
                <table class="min-w-full text-left text-sm whitespace-nowrap">
                    <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                            <th scope="col" class="px-6 py-4 font-semibold">Placa</th>
                            <th scope="col" class="px-6 py-4 font-semibold">Data da Vistoria</th>
                            <th scope="col" class="px-6 py-4 font-semibold">Status Final</th>
                            <th scope="col" class="px-6 py-4 font-semibold text-right">Ação</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
        `;

        querySnapshot.forEach((doc) => {
            const idVistoria = doc.id;
            const dados = doc.data();
            const placa = dados.identificacao.placa;
            const dataVistoria = new Date(dados.data_criacao).toLocaleDateString('pt-BR');
            const status = dados.status_final;

            // Cores das Pílulas de Status
            let corBadge = "bg-emerald-50 text-emerald-700 border-emerald-200";
            if (status === "Recusado") corBadge = "bg-rose-50 text-rose-700 border-rose-200";
            if (status === "Aprovado com Restrições") corBadge = "bg-amber-50 text-amber-700 border-amber-200";

            htmlTabela += `
                <tr class="hover:bg-slate-50/50 transition-colors group">
                    <td class="px-6 py-4">
                        <span class="font-bold text-slate-700 uppercase tracking-wide">${placa}</span>
                    </td>
                    <td class="px-6 py-4 text-slate-500">
                        ${dataVistoria}
                    </td>
                    <td class="px-6 py-4">
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold border ${corBadge}">${status}</span>
                    </td>
                    <td class="px-6 py-4 text-right">
                        <a href="detalhes.html?id=${idVistoria}" class="text-indigo-600 hover:text-indigo-800 font-medium text-sm transition-colors inline-flex items-center gap-1 opacity-90 group-hover:opacity-100">
                            Ver Laudo
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                            </svg>
                        </a>
                    </td>
                </tr>
            `;
        });

        htmlTabela += `</tbody></table></div>`;
        listaVistoriasEl.innerHTML = htmlTabela;

    } catch (error) {
        console.error("Erro ao carregar vistorias: ", error);
        listaVistoriasEl.innerHTML = `<p class="text-rose-500 font-medium text-center py-6">Erro ao carregar os dados. Tente atualizar a página.</p>`;
    }
}

// 🚪 FUNÇÃO DE SAIR (LOGOUT)
if (btnLogout) {
    btnLogout.addEventListener("click", async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Erro ao fazer logout:", error);
        }
    });
}