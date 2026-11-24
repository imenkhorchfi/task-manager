
// ===================================
// 1. RÉCUPÉRER LES ÉLÉMENTS HTML
// ===================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

// ===================================
// 2. INITIALISER LES TÂCHES
// ===================================

const initialTasks = [
    { id: 1, title: "Préparer la présentation du projet", category: "Travail", completed: false, date: new Date().toISOString() },
    { id: 2, title: "Faire 30 minutes de lecture", category: "Personnel", completed: false, date: new Date().toISOString() },
    { id: 3, title: "Planifier les objectifs de la semaine", category: "Travail", completed: false, date: new Date().toISOString() },
    { id: 4, title: "Réserver un cours de yoga", category: "Personnel", completed: false, date: new Date().toISOString() },
    { id: 5, title: "Envoyer le compte rendu de réunion", category: "Travail", completed: true, date: new Date().toISOString() },
    { id: 6, title: "Ranger mon espace de travail", category: "Personnel", completed: true, date: new Date().toISOString() }
];

let tasks = JSON.parse(localStorage.getItem("tasks")) || initialTasks;
let currentFilter = "all";

// Sauvegarder les tâches
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ===================================
// 3. AJOUTER UNE TÂCHE
// ===================================

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    const newTask = {
        id: Date.now(),
        title: title,
        category: categoryInput.value,
        completed: false,
        date: new Date().toISOString()
    };

    tasks.unshift(newTask);

    saveTasks();
    taskInput.value = "";

    currentFilter = "all";
    updateActiveFilters();
    renderTasks();
});

// ===================================
// 4. TERMINER UNE TÂCHE
// ===================================

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });

    saveTasks();
    renderTasks();
}

// ===================================
// 5. SUPPRIMER UNE TÂCHE
// ===================================

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// ===================================
// 6. AFFICHER LES TÂCHES
// ===================================

function renderTasks() {
    taskList.innerHTML = "";

    const search = searchInput.value.toLowerCase();

    let filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(search);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed) ||
            (currentFilter === "today" &&
                new Date(task.date).toDateString() === new Date().toDateString());

        return matchesSearch && matchesFilter;
    });

    // Tri des tâches
    if (sortSelect.value === "newest") {
        filteredTasks.sort((a, b) => b.id - a.id);
    } else {
        filteredTasks.sort((a, b) => a.id - b.id);
    }

    if (filteredTasks.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty-message";
        empty.textContent = "Aucune tâche trouvée. Ajoutez-en une !";
        taskList.appendChild(empty);
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Terminer " + task.title);

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const title = document.createElement("span");
        title.className = "task-name";
        title.textContent = task.title;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = task.category;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "♜";
        deleteButton.title = "Supprimer cette tâche";
        deleteButton.setAttribute("aria-label", "Supprimer " + task.title);

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        li.append(checkbox, title, category, deleteButton);
        taskList.appendChild(li);
    });

    updateStatistics();
}

// ===================================
// 7. METTRE À JOUR LES STATISTIQUES
// ===================================

function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("doneTasks").textContent = completed;

    document.getElementById("allCount").textContent = total;
    document.getElementById("completedCount").textContent = completed;

    document.getElementById("filterAll").textContent = total;
    document.getElementById("filterPending").textContent = pending;
    document.getElementById("filterCompleted").textContent = completed;

    document.getElementById("taskCountLabel").textContent =
        total + (total > 1 ? " tâches" : " tâche");

    document.getElementById("remainingLabel").textContent =
        pending + (pending > 1 ? " tâches restantes" : " tâche restante");

    document.getElementById("progressPercent").textContent = percentage;
    document.getElementById("progressBar").style.width = percentage + "%";
    document.getElementById("miniProgress").style.width = percentage + "%";

    document.getElementById("miniProgressText").textContent =
        completed + " tâches accomplies. Bien joué !";
}

// ===================================
// 8. FILTRER LES TÂCHES
// ===================================

function updateActiveFilters() {
    document.querySelectorAll("[data-filter]").forEach(button => {
        button.classList.toggle(
            "active",
            button.classList.contains("nav-link") &&
            button.dataset.filter === currentFilter
        );

        if (button.classList.contains("filter-button")) {
            button.classList.toggle(
                "selected",
                button.dataset.filter === currentFilter
            );
        }
    });
}

document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = this.dataset.filter;

        updateActiveFilters();
        renderTasks();
    });
});

// ===================================
// 9. RECHERCHE ET TRI
// ===================================

searchInput.addEventListener("input", renderTasks);
sortSelect.addEventListener("change", renderTasks);

// ===================================
// 10. AFFICHER LA DATE
// ===================================

const today = new Date();

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });

// ===================================
// 11. LANCER L'APPLICATION
// ===================================

saveTasks();
updateActiveFilters();
renderTasks();
