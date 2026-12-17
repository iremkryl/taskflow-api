const { readData, writeData } = require("../utils/taskStorage");

// Tüm görevleri listeleme
function getAllTasks() {
    const data = readData();

    return data.tasks;
}

// Büyük-küçük harf duyarlılığı
function normalizeText(value) {
    return String(value ?? "").toLocaleLowerCase("tr-TR");
}

// Önceliklerin sayısal karşılığı
const priorityRanks = {
    low: 1,
    medium: 2,
    high: 3
};

function queryTasks(options) {
    let filteredTasks = getAllTasks();

    // Durum filtresi
    if (options.status) {
        filteredTasks = filteredTasks.filter(
            task => task.status === options.status
        );
    }

    // Öncelik filtresi
    if (options.priority) {
        filteredTasks = filteredTasks.filter(
            task => task.priority === options.priority
        );
    }

    // Sorumlu kişi filtresi
    if (options.assignee) {
        filteredTasks = filteredTasks.filter(
            task => normalizeText(task.assignee) === normalizeText(options.assignee)
        );
    }

    // Proje filtresi
    if (options.project) {
        filteredTasks = filteredTasks.filter(
            task => normalizeText(task.project) === normalizeText(options.project)
        );
    }

    // Anahtar kelime araması
    if (options.search) {
        const searchTerm = normalizeText(options.search);

        filteredTasks = filteredTasks.filter(task => {
            const searchableText = normalizeText(
                `${task.title} ${task.description} ${task.assignee} ${task.project}`
            );

            return searchableText.includes(searchTerm);
        });
    }

    // Artan veya azalan sıralama
    const sortMultiplier = options.order === "desc" ? -1 : 1;

    filteredTasks.sort((firstTask, secondTask) => {
        let firstValue = firstTask[options.sortBy];
        let secondValue = secondTask[options.sortBy];

        if (options.sortBy === "priority") {
            firstValue = priorityRanks[firstTask.priority];
            secondValue = priorityRanks[secondTask.priority];
        }

        if (options.sortBy === "createdAt" || options.sortBy === "updatedAt") {
            firstValue = Date.parse(firstValue);
            secondValue = Date.parse(secondValue);
        }

        const comparison = typeof firstValue === "number"
            ? firstValue - secondValue
            : String(firstValue).localeCompare(String(secondValue), "tr-TR");

        return comparison * sortMultiplier || firstTask.id - secondTask.id;
    });

    // Sayfalama öncesindeki toplam sonuç sayısı
    const totalCount = filteredTasks.length;

    let pagination = null;

    if (options.page !== undefined || options.limit !== undefined) {
        const currentPage = options.page || 1;
        const pageSize = options.limit || 10;
        const totalPages = Math.ceil(totalCount / pageSize);

        if (currentPage > totalPages) {
            filteredTasks = [];
        } else {
            const startIndex = (currentPage - 1) * pageSize;

            filteredTasks = filteredTasks.slice(
                startIndex,
                startIndex + pageSize
            );
        }

        pagination = {
            currentPage,
            pageSize,
            totalPages
        };
    }

    return {
        tasks: filteredTasks,
        totalCount,
        pagination
    };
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
    queryTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};