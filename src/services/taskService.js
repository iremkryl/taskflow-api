const { readData, writeData } = require("../utils/taskStorage");

// Tüm görevleri listeleme
function getAllTasks() {
    const data = readData();

    return data.tasks;
}

// ID ile görev bulma
function getTaskById(id) {
    const data = readData();

    return data.tasks.find(task => task.id === id);
}

// Yeni görev oluşturma
function createTask(taskData) {
    const data = readData();
    const now = new Date().toISOString();

    const newTask = {
        id: data.nextId++,
        title: taskData.title,
        description: taskData.description,
        assignee: taskData.assignee,
        project: taskData.project,
        priority: taskData.priority,
        status: taskData.status || "pending",
        createdAt: now,
        updatedAt: now
    };

    data.tasks.push(newTask);

    writeData(data);

    return newTask;
}

// Mevcut görevi güncelleme
function updateTask(id, taskData) {
    const data = readData();

    const task = data.tasks.find(task => task.id === id);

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

    writeData(data);

    return task;
}

// Görev silme
function deleteTask(id) {
    const data = readData();

    const taskIndex = data.tasks.findIndex(
        task => task.id === id
    );

    if (taskIndex === -1) {
        return false;
    }

    data.tasks.splice(taskIndex, 1);

    writeData(data);

    return true;
}

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};