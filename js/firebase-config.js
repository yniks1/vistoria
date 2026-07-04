// Importando as funções usando os links diretos (CDN) compatíveis com o navegador
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

// SUAS CREDENCIAIS REAIS VÊM AQUI:
const firebaseConfig = {
    apiKey: "AIzaSyAMEGHSxa3m-hhKHp6Aq4g7H6nnZWwMSPs",
    authDomain: "saas-vistoria-veicular.firebaseapp.com",
    projectId: "saas-vistoria-veicular",
    storageBucket: "saas-vistoria-veicular.firebasestorage.app",
    messagingSenderId: "400673243155",
    appId: "400673243155:web:9be8c41e9b2b30d4253fe6"
};

// Inicializando o Firebase
const app = initializeApp(firebaseConfig);

// Exportando os serviços prontos para uso nos outros arquivos
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);