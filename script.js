
let todos = [
    {
        id: "task 1",
        text: "Task 1",
        hours: 1,
        completed: false
    },
    {
        id: "task 2",
        text: "Task 2",
        hours: 2,
        completed: false
    },
    {
        id: "task 3",
        text: "Task 3",
        hours: 3,
        completed: false
    }
];

const list = document.getElementById("todo-list");
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const hoursInput = document.getElementById("hours-input");
const countEl = document.getElementById("todo-count");
const clearCompletedBtn = document.getElementById("clear-completed");
const toggleAllBtn = document.getElementById("toggle-all");

let currentFilter = "all";

function getDifficulty(hours) {
    if (hours > 5) {
        return "Hard";
    }

    if (hours > 2) {
        return "Medium";
    }

    return "Easy";
}

function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const hours = todo.hours;
    const difficulty = getDifficulty(hours);

    const label = document.createElement("span");
    label.classList.add("difficulty");
    label.classList.add(`difficulty-${difficulty.toLowerCase()}`);
    label.textContent = `${difficulty} ${hours}h`;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "delete-btn";
    del.textContent = "x";

    li.append(checkbox, text, label, del);

    return li;
}

function render() {
    const items = visibleTodos();

    list.replaceChildren(...items.map(createTodoElement));

    countEl.textContent = `Tasks: ${todos.length} | Hours left: ${totalHoursLeft()}`;

    const hasCompleted = todos.some((t) => t.completed);
    clearCompletedBtn.hidden = !hasCompleted;

    toggleAllBtn.hidden = todos.length === 0;
    toggleAllBtn.textContent =
        todos.length > 0 && todos.every((t) => t.completed)
            ? "Mark all active"
            : "Mark all done";

    filterButtons.forEach((btn) => {
        const active = btn.dataset.filter === currentFilter;
        btn.classList.toggle("active", active);
    });
}

function totalHoursLeft() {
    let total = 0;

    for (const todo of todos) {
        if (!todo.completed) {
            total += todo.hours;
        }
    }

    return total;
}

function parseHours(value) {
    const hours = Number(value);

    if (!Number.isFinite(hours) || hours < 0) {
        return 0;
    }

    return hours;
}

function addTodo(text, hours) {
    const todo = {
        id: crypto.randomUUID(),
        text: text,
        hours: hours,
        completed: false
    };

    todos.push(todo);
    render();
}

function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    render();
}

function clearCompleted() {
    todos = todos.filter((t) => !t.completed);
    render();
}

function toggleTodo(id) {
    const todo = todos.find((t) => t.id === id);

    if (todo) {
        todo.completed = !todo.completed;
    }

    render();
}

function toggleAll() {
    const allDone = todos.length > 0 && todos.every((t) => t.completed);

    todos.forEach((t) => (t.completed = !allDone));

    render();
}

function visibleTodos() {
    if (currentFilter === "active") {
        return todos.filter((t) => !t.completed);
    }

    if (currentFilter === "completed") {
        return todos.filter((t) => t.completed);
    }

    return todos;
}

function editTodo(id, text) {
    const todo = todos.find((t) => t.id === id);

    if (!todo) return;

    if (text) {
        todo.text = text;
    } else {
        todos = todos.filter((t) => t.id !== id);
    }

    render();
}

function editHours(id, hours) {
    const todo = todos.find((t) => t.id === id);

    if (todo) {
        todo.hours = hours;
    }

    render();
}

function editInPlace(targetEl, editInput, onSave) {
    let finished = false;

    const finish = (save) => {
        if (finished) return;

        finished = true;

        if (save) {
            onSave(editInput.value);
        } else {
            render();
        }
    };

    editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            finish(true);
        } else if (e.key === "Escape") {
            finish(false);
        }
    });

    editInput.addEventListener("blur", () => finish(true));

    targetEl.replaceWith(editInput);
    editInput.focus();
    editInput.select();
}

function startEditingText(li) {
    const id = li.dataset.id;
    const todo = todos.find((t) => t.id === id);
    const textEl = li.querySelector(".todo-text");

    if (!todo || !textEl) return;

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = todo.text;
    editInput.maxLength = 200;
    editInput.setAttribute("aria-label", "Edit task");

    editInPlace(textEl, editInput, (value) => editTodo(id, value.trim()));
}

function startEditingHours(li) {
    const id = li.dataset.id;
    const todo = todos.find((t) => t.id === id);
    const labelEl = li.querySelector(".difficulty");

    if (!todo || !labelEl) return;

    const editInput = document.createElement("input");
    editInput.type = "number";
    editInput.className = "edit-input edit-hours";
    editInput.min = "0";
    editInput.step = "0.25";
    editInput.value = typeof todo.hours === "number" ? todo.hours : 0;
    editInput.setAttribute("aria-label", "Edit hours estimate");

    editInPlace(labelEl, editInput, (value) => editHours(id, parseHours(value)));
}

form.addEventListener("submit", (e) => {
    e.preventDefault();

    const text = input.value.trim();
    const hours = parseHours(hoursInput.value);

    if (!text) return;

    addTodo(text, hours);

    input.value = "";
    hoursInput.value = "0";
    input.focus();
});

list.addEventListener("click", (e) => {
    if (e.target.matches(".delete-btn")) {
        const id = e.target.closest(".todo-item").dataset.id;
        deleteTodo(id);
    }
});

list.addEventListener("change", (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
        const id = e.target.closest(".todo-item").dataset.id;
        toggleTodo(id);
    }
});

clearCompletedBtn.addEventListener("click", clearCompleted);

toggleAllBtn.addEventListener("click", toggleAll);

const filterButtons = document.querySelectorAll(".filter");

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        render();
    });
});

list.addEventListener("dblclick", (e) => {
    if (e.target.matches(".todo-text")) {
        startEditingText(e.target.closest(".todo-item"));
    } else if (e.target.matches(".difficulty")) {
        startEditingHours(e.target.closest(".todo-item"));
    }
});

render();
