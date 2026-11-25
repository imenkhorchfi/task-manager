// ===================================
// 1. ELEMENTS HTML
// ===================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const API_URL = "http://localhost:5000/api/tasks";

let tasks = [];
let currentFilter = "all";

// Métadonnées locales pour conserver catégorie et date
let taskMetadata = JSON.parse(localStorage.getItem("taskMetadata")) || {};

function saveMetadata() {
    localStorage.setItem("taskMetadata", JSON.stringify(taskMetadata));
}

// ===================================
// 2. CHARGER LES TACHES DE L'API
// ===================================

async function loadTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Erreur lors du chargement des tâches");
        }

        const data = await response.json();

        tasks = data.map(task => {
            const id = task._id;

            return {
                id: id,
                title: task.title,
                completed: task.completed,
                category: taskMetadata[id]?.category || "Travail",
                date: taskMetadata[id]?.date || new Date().toISOString()
            };
        });

        updateActiveFilters();
        renderTasks();

    } catch (error) {
        taskList.innerHTML = "";

        const message = document.createElement("li");
        message.className = "empty-message";
        message.textContent = "Impossible de contacter le serveur.";

        taskList.appendChild(message);

        console.error(error);
    }
}

// ===================================
// 3. AJOUTER UNE TACHE
// ===================================

taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                description: "",
                completed: false
            })
        });

        if (!response.ok) {
            throw new Error("Erreur lors de l'ajout");
        }

        const newTask = await response.json();

        taskMetadata[newTask._id] = {
            category: categoryInput.value,
            date: new Date().toISOString()
        };

        saveMetadata();

        taskInput.value = "";
        currentFilter = "all";

        await loadTasks();

    } catch (error) {
        alert("Impossible d'ajouter la tâche.");
        console.error(error);
    }
});

// ===================================
// 4. TERMINER UNE TACHE
// ===================================

async function toggleTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                completed: !task.completed
            })
        });

        if (!response.ok) {
            throw new Error("Erreur lors de la modification");
        }

        await loadTasks();

    } catch (error) {
        alert("Impossible de modifier la tâche.");
        console.error(error);
    }
}

// ===================================
// 5. SUPPRIMER UNE TACHE
// ===================================

async function deleteTask(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Erreur lors de la suppression");
        }

        delete taskMetadata[id];
        saveMetadata();

        await loadTasks();

    } catch (error) {
        alert("Impossible de supprimer la tâche.");
        console.error(error);
    }
}

// ===================================
// 6. AFFICHER LES TACHES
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

    if (sortSelect.value === "newest") {
        filteredTasks.sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );
    } else {
        filteredTasks.sort((a, b) =>
            new Date(a.date) - new Date(b.date)
        );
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
        deleteButton.textContent = "✖";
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
// 7. STATISTIQUES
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
// 8. FILTRES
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
// 10. DATE
// ===================================

const today = new Date();

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });

// ===================================
// 11. LANCEMENT
// ===================================

updateActiveFilters();
loadTasks();