
const CHAVE = "usuario";

export function entrar(email, lembrar = false) {
    const dados = JSON.stringify({ email });
    sair();
    (lembrar ? localStorage : sessionStorage).setItem(CHAVE, dados);
}

export function sair() {
    localStorage.removeItem(CHAVE);
    sessionStorage.removeItem(CHAVE);
}

export function usuarioAtual() {
    const dados = localStorage.getItem(CHAVE) || sessionStorage.getItem(CHAVE);
    try {
        return dados ? JSON.parse(dados) : null;
    } catch {
        return null;
    }
}

export function estaLogado() {
    return Boolean(localStorage.getItem(CHAVE) || sessionStorage.getItem(CHAVE));
}

// ===== login pela api (usado pelo contexts/authcontext.jsx) =====
// a api devolve um token no login; ele fica no localStorage com a chave "token"
// e vai no cabeçalho Authorization: Bearer ... para o auth/verify.php e auth/logout.php

const API_URL = import.meta.env.VITE_API_URL;

async function requisicaoAuth(endpoint, method) {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(data?.message || "sessão inválida");
    }
    return data;
}

// faz login na api (auth/login.php) e guarda o token no navegador
export async function login(email, senha, lembrar = false) {
    const response = await fetch(`${API_URL}/auth/login.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ EMAIL: email, SENHA: senha }),
    });

    const data = await response.json().catch(() => null);
    // a api devolve o token solto na resposta (data.token) ou dentro de data
    const token = data?.token || data?.data?.token;

    if (!response.ok || data?.status !== "success" || !token) {
        throw new Error(data?.message || "Erro ao realizar login");
    }

    localStorage.setItem("token", token);
    // guarda o e-mail para aparecer no menu da foto de perfil
    entrar(email, lembrar);
    return data;
}

// confere na api se o token ainda vale e devolve { status, data: usuário }
export function validar() {
    return requisicaoAuth("/auth/verify.php", "GET");
}

// encerra a sessão na api e também a do navegador
export async function logout() {
    try {
        await requisicaoAuth("/auth/logout.php", "POST");
    } finally {
        localStorage.removeItem("token");
        sair();
    }
}

const authService = { entrar, sair, usuarioAtual, estaLogado, login, validar, logout };

export default authService;
