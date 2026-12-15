let tasks = []; // Görevlerin geçici olarak saklandığı dizi
let nextId = 1; // sayac

function getAllTasks() {
    return tasks;
}

function getTaskById(id) {
    return tasks.find(task => task.id === id);
}

function createTask(taskData) { // Oluşturma
    const now = new Date().toISOString();

    const newTask = {
        id: nextId++,
        title: taskData.title,
        description: taskData.description,
        assignee: taskData.assignee,
        project: taskData.project,
        priority: taskData.priority,
        status: taskData.status || "pending",
        createdAt: now,
        updatedAt: now
    };

    tasks.push(newTask);

    return newTask;
}

function updateTask(id, taskData) { // GÜncelleme
    const task = getTaskById(id);

    if (!task) {
        return null;
    }

    task.title = taskData.title;
    task.description = taskData.description;
    task.assignee = taskData.assignee;
    task.project = taskData.project;
    task.priority = taskData.priority;
    task.status = taskData.status;
    task.updatedAt = new Date().toISOString();

    return task;
}

function deleteTask(id) { // Silme
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
        return false;
    }

    tasks.splice(taskIndex, 1);

    return true;
}

// Fonksiyonları diğer dosyalarda kullanılabilir hale getirme
module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};