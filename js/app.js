// js/app.js
(() => {
  const form      = document.querySelector(".add-form");
  const input     = document.getElementById("new-task");
  const list      = document.querySelector(".todo-list");
  const emptyState= document.querySelector(".empty-state");
  const countLabel= document.querySelector(".list-label");
  const clearAllBtn = document.querySelector(".btn--danger");

  const STORAGE_KEY = "todo-app-tasks";
  let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));

  const iconEdit = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
  const iconDelete = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg>`;

  function render() {
    list.innerHTML = "";

    tasks.forEach((task, i) => {
      const li = document.createElement("li");
      li.className = "todo";
      li.innerHTML = `
        <span class="todo__text">${escapeHTML(task)}</span>
        <div class="todo__actions">
          <button type="button" class="icon-btn" aria-label="Edit task" data-action="edit" data-index="${i}">${iconEdit}</button>
          <button type="button" class="icon-btn icon-btn--danger" aria-label="Delete task" data-action="delete" data-index="${i}">${iconDelete}</button>
        </div>`;
      list.appendChild(li);
    });

    countLabel.textContent = `${tasks.length} task${tasks.length !== 1 ? "s" : ""}`;
    emptyState.hidden = tasks.length !== 0;
    list.style.display = tasks.length === 0 ? "none" : "";
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function addTask(text) {
    text = text.trim();
    if (!text) return;
    tasks.push(text);
    save();
    render();
  }

  function deleteTask(index) {
    tasks.splice(index, 1);
    save();
    render();
  }

  function editTask(index) {
    const li = list.children[index];
    const span = li.querySelector(".todo__text");
    const current = tasks[index];

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.value = current;
    editInput.className = "todo__edit-input";
    span.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    const commit = () => {
      const value = editInput.value.trim();
      tasks[index] = value || current;
      save();
      render();
    };

    editInput.addEventListener("blur", commit);
    editInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") editInput.blur();
      if (e.key === "Escape") { render(); }
    });
  }

  // Add task
  form.addEventListener("submit", (e) => e.preventDefault());
  form.querySelector(".btn--primary").addEventListener("click", () => {
    addTask(input.value);
    input.value = "";
    input.focus();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTask(input.value);
      input.value = "";
    }
  });

  // Edit / Delete (event delegation)
  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".icon-btn");
    if (!btn) return;
    const index = Number(btn.dataset.index);
    if (btn.dataset.action === "delete") deleteTask(index);
    if (btn.dataset.action === "edit") editTask(index);
  });

  // Clear all
  clearAllBtn.addEventListener("click", () => {
    if (tasks.length === 0) return;
    if (confirm("Clear all tasks?")) {
      tasks = [];
      save();
      render();
    }
  });

  render();
})();