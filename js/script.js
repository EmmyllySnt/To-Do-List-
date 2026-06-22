const STORAGE_KEY = 'todoList';

const $todoInput = $("#todo-input");
const $todoList = $("#todo-list");
const $editForm = $("#edit-form");
const $editInput = $("#edit-input");
const $searchInput = $("#search-input");
const $filterSelect = $("#filter-select");

let oldInputValue;
let currentFilter = "all";

function gerarId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

function obterTarefasDoArmazenamento() {
    const todos = localStorage.getItem(STORAGE_KEY);
    return todos ? JSON.parse(todos) : [];
}

function salvarTarefasNoArmazenamento(todos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function deveRenderizarTarefa(todo, searchTerm, filter) {
    if (filter === "done" && !todo.concluida) {
        return false;
    }
    if (filter === "todo" && todo.concluida) {
        return false;
    }
    if (searchTerm && !todo.descricao.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
    }
    return true;
}

function carregarTarefas(searchTerm = "", filter = "all") {
    const todos = obterTarefasDoArmazenamento();
    $todoList.empty();

    todos.forEach(todo => {
        if (deveRenderizarTarefa(todo, searchTerm, filter)) {
            adicionarTarefaNaDOM(todo);
        }
    });
}

function adicionarTarefaNaDOM(todoData) {
    const $todo = $("<div>")
        .addClass("todo")
        .attr("data-id", todoData.id);

    $todo.append(
        $("<h3>").text(todoData.descricao),
        $("<button>")
            .addClass("finish-todo")
            .attr("type", "button")
            .attr("onclick", `tratarFinalizacaoTarefa('${todoData.id}')`)
            .html('<i class="fa-solid fa-check"></i>'),
        $("<button>")
            .addClass("edit-todo")
            .attr("type", "button")
            .attr("onclick", `tratarEdicaoTarefa('${todoData.id}')`)
            .html('<i class="fa-solid fa-pen"></i>'),
        $("<button>")
            .addClass("remove-todo")
            .attr("type", "button")
            .attr("onclick", `tratarExclusaoTarefa('${todoData.id}')`)
            .html('<i class="fa-solid fa-xmark"></i>')
    );

    if (todoData.concluida) {
        $todo.addClass("done");
    }

    $todoList.append($todo);
}

function alternarFormularios() {
    $editForm.toggleClass("hide");
    $("#todo-form").toggleClass("hide");
}

function atualizarTarefa(id, newText = undefined, isCompleted = undefined) {
    const todos = obterTarefasDoArmazenamento();
    const todoIndex = todos.findIndex(todo => todo.id === id);

    if (todoIndex > -1) {
        if (newText !== undefined) {
            todos[todoIndex].descricao = newText;
        }
        if (isCompleted !== undefined) {
            todos[todoIndex].concluida = isCompleted;
        }
        salvarTarefasNoArmazenamento(todos);
    }

    carregarTarefas($searchInput.val(), currentFilter);
}

function adicionarNovaTarefa(todoText) {
    if (todoText.trim()) {
        const newTodo = {
            id: gerarId(),
            descricao: todoText,
            concluida: false
        };

        const todos = obterTarefasDoArmazenamento();
        todos.push(newTodo);
        salvarTarefasNoArmazenamento(todos);

        adicionarTarefaNaDOM(newTodo);
        $todoInput.val("").focus();
    }
}

function excluirTarefa(todoId, $todoElement) {
    if (confirm("Tem certeza que deseja excluir esta tarefa?")) {
        const todos = obterTarefasDoArmazenamento();
        const updatedTodos = todos.filter(todo => todo.id !== todoId);
        salvarTarefasNoArmazenamento(updatedTodos);
        $todoElement.remove();
    }
}

function tratarSubmissaoFormulario(event) {
    event.preventDefault();
    adicionarNovaTarefa($todoInput.val());
}

function tratarFinalizacaoTarefa(todoId) {
    const $todo = $(`[data-id="${todoId}"]`);
    $todo.toggleClass("done");
    const isCompleted = $todo.hasClass("done");
    atualizarTarefa(todoId, undefined, isCompleted);
}

function tratarExclusaoTarefa(todoId) {
    const $todo = $(`[data-id="${todoId}"]`);
    excluirTarefa(todoId, $todo);
}

function tratarEdicaoTarefa(todoId) {
    const $todo = $(`[data-id="${todoId}"]`);
    const todoText = $todo.find("h3").text();
    
    alternarFormularios();
    $editInput.val(todoText);
    oldInputValue = todoId;
}

function tratarCancelamentoEdicao() {
    alternarFormularios();
}

function tratarSubmissaoFormularioEdicao(event) {
    event.preventDefault();
    const editInputValue = $editInput.val();
    
    if (editInputValue && oldInputValue) {
        atualizarTarefa(oldInputValue, editInputValue);
    }
    alternarFormularios();
}

function tratarPesquisa() {
    const searchTerm = $searchInput.val();
    carregarTarefas(searchTerm, currentFilter);
}

function tratarLimpezaPesquisa() {
    $searchInput.val("");
    carregarTarefas("", currentFilter);
}

function tratarFiltro() {
    currentFilter = $filterSelect.val();
    carregarTarefas($searchInput.val(), currentFilter);
}

$(document).ready(function() {
    carregarTarefas();
});