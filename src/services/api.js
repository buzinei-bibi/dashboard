import { toast } from "react-toastify";

const API_URL = import.meta.env.VITE_API_URL;

const api = {
    get: async (endpoint) => {
        return request(endpoint, "GET");
    },
    post: async (endpoint, dados) => {
        return request(endpoint, "POST", dados);
    },
    put: async (endpoint, dados) => {
        return request(endpoint, "PUT", dados);
    },
    delete: async (endpoint) => {
        return request(endpoint, "DELETE");
    },
}

async function request(endpoint, method, dados = null) {
    // token do login: vai no cabeçalho para a api saber quem está logado
    const token = localStorage.getItem("token");
    const config = {
        method: method,
        headers: {
            "Content-Type": "application/json",
            ...(token && {
                Authorization: `Bearer ${token}`
            })
        }
    }

    if (dados) {
        // Converter objeto em JSON
        config.body = JSON.stringify(dados);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        // Verifica se a resposta é 204 (No content)
        if (response.status === 204) {
            return null;
        }
        // Verifica se o token expirou (401 Unauthorized): limpa o login e volta para a tela de entrada
        if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("usuario");
            sessionStorage.removeItem("usuario");
            toast.info("Sessão expirada. Faça login novamente.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            return;
        }
        // Organiza a resposta em JSON
        const data = await response.json();
        // Verifica se deu falha na requisição
        if (!response.ok) {
            throw new Error(`Erro na requisição: ${data.message}`);
        }
        // Retorna os dados em JSON
        return data;
    } catch (error) {
        console.log(error);
        throw error;
    }
} 

export default api;