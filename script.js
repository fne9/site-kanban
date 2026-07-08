let tarefas = [];

const CHAVE_STORAGE = "kanban-tarefas";

function salvarTarefas() {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(tarefas));
}

function carregarTarefas() {
    const dados = localStorage.getItem(CHAVE_STORAGE);
    tarefas = dados ? JSON.parse(dados) : [];
}

function renderizar() {
    document.querySelectorAll(".coluna").forEach((coluna) => {
        const nomeColuna = coluna.dataset.coluna;
        const lista = coluna.querySelector(".lista");

        lista.innerHTML = "";

        const tarefasDaColuna = tarefas.filter((t) => t.coluna === nomeColuna);

        tarefasDaColuna.forEach((tarefa) => {
            lista.appendChild(criarCartao(tarefa));
        });

        coluna.querySelector(".contador").textContent = tarefasDaColuna.length;
    });
}

function criarCartao(tarefa) {
    const cartao = document.createElement("div");
    cartao.className = "cartao";
    cartao.draggable = true;
    cartao.dataset.id = tarefa.id;

    const prioridade = document.createElement("span");
    prioridade.className = `prioridade ${tarefa.prioridade}`;
    prioridade.title = `Prioridade ${tarefa.prioridade}`;

    const texto = document.createElement("p");
    texto.className = "texto-tarefa";
    texto.textContent = tarefa.texto;

    const acoes = document.createElement("div");
    acoes.className = "acoes";

    const botaoEditar = document.createElement("button");
    botaoEditar.textContent = "✏️";
    botaoEditar.title = "Editar";
    botaoEditar.addEventListener("click", () => editarTarefa(tarefa.id));

    const botaoExcluir = document.createElement("button");
    botaoExcluir.textContent = "🗑️";
    botaoExcluir.title = "Excluir";
    botaoExcluir.addEventListener("click", () => excluirTarefa(tarefa.id));

    acoes.append(botaoEditar, botaoExcluir);
    cartao.append(prioridade, texto, acoes);

    cartao.addEventListener("dragstart", (evento) => {
        evento.dataTransfer.setData("text/plain", tarefa.id);
        cartao.classList.add("arrastando");
    });

    cartao.addEventListener("dragend", () => {
        cartao.classList.remove("arrastando");
    });

    return cartao;
}

const formulario = document.getElementById("form-nova-tarefa");
const campoTexto = document.getElementById("campo-texto");
const campoPrioridade = document.getElementById("campo-prioridade");

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const texto = campoTexto.value.trim();
    if (texto === "") return;

    tarefas.push({
        id: String(Date.now()),
        texto: texto,
        prioridade: campoPrioridade.value,
        coluna: "afazer",
    });

    salvarTarefas();
    renderizar();

    campoTexto.value = "";
    campoTexto.focus();
});

function editarTarefa(id) {
    const tarefa = tarefas.find((t) => t.id === id);
    if (!tarefa) return;

    const novoTexto = prompt("Editar tarefa:", tarefa.texto);

    if (novoTexto === null) return;

    const textoLimpo = novoTexto.trim();
    if (textoLimpo === "") return;

    tarefa.texto = textoLimpo;
    salvarTarefas();
    renderizar();
}

function excluirTarefa(id) {
    const tarefa = tarefas.find((t) => t.id === id);
    if (!tarefa) return;

    if (!confirm(`Excluir a tarefa "${tarefa.texto}"?`)) return;

    tarefas = tarefas.filter((t) => t.id !== id);
    salvarTarefas();
    renderizar();
}

document.querySelectorAll(".coluna").forEach((coluna) => {
    coluna.addEventListener("dragover", (evento) => {
        evento.preventDefault();
        coluna.classList.add("arrastando-sobre");
    });

    coluna.addEventListener("dragleave", () => {
        coluna.classList.remove("arrastando-sobre");
    });

    coluna.addEventListener("drop", (evento) => {
        evento.preventDefault();
        coluna.classList.remove("arrastando-sobre");

        const id = evento.dataTransfer.getData("text/plain");
        const tarefa = tarefas.find((t) => t.id === id);
        if (!tarefa) return;

        tarefa.coluna = coluna.dataset.coluna;
        salvarTarefas();
        renderizar();
    });
});

const botaoTema = document.getElementById("botao-tema");
const CHAVE_TEMA = "kanban-tema";

function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;
    botaoTema.textContent = tema === "escuro" ? "☀️" : "🌙";
}

botaoTema.addEventListener("click", () => {
    const temaAtual = document.documentElement.dataset.tema;
    const novoTema = temaAtual === "escuro" ? "claro" : "escuro";
    aplicarTema(novoTema);
    localStorage.setItem(CHAVE_TEMA, novoTema);
});

carregarTarefas();
renderizar();
aplicarTema(localStorage.getItem(CHAVE_TEMA) || "claro");
