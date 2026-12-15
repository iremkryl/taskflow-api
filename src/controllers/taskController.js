const taskService = require("../services/taskService");

// Temel görev verisi kontrolü
function isValidTask(data, isUpdate = false) {
    if (!data) {
        return false;
    }

    const requiredFields = [
        "title",
        "description",
        "assignee",
        "project"
    ];

    const validPriorities = ["low", "medium", "high"];
    const validStatuses = ["pending", "in-progress", "completed"];

    const hasRequiredFields = requiredFields.every(
        field =>
            typeof data[field] === "string" &&
            data[field].trim() !== ""
    );

    const hasValidPriority =
        validPriorities.includes(data.priority);

    const hasValidStatus =
        (!isUpdate && data.status === undefined) ||
        validStatuses.includes(data.status);

    return hasRequiredFields &&
           hasValidPriority &&
           hasValidStatus;
}

// Tüm görevleri listeleme
function getAllTasks(req, res) {
    const tasks = taskService.getAllTasks();

    res.status(200).json(tasks);
}

// ID ile görev görüntüleme
function getTaskById(req, res) {
    const id = Number(req.params.id);
    const task = taskService.getTaskById(id);

    if (!task) {
        return res.status(404).json({
            message: "Görev bulunamadı."
        });
    }

    res.status(200).json(task);
}

// Yeni görev oluşturma
function createTask(req, res) {
    if (!isValidTask(req.body)) {
        return res.status(400).json({
            message: "Görev bilgileri eksik veya geçersiz."
        });
    }

    const newTask = taskService.createTask(req.body);

    res.status(201).json(newTask);
}

// Mevcut görevi güncelleme
function updateTask(req, res) {
    const id = Number(req.params.id);

    if (!isValidTask(req.body, true)) {
        return res.status(400).json({
            message: "Görev bilgileri eksik veya geçersiz."
        });
    }

    const updatedTask = taskService.updateTask(id, req.body);

    if (!updatedTask) {
        return res.status(404).json({
            message: "Görev bulunamadı."
        });
    }

    res.status(200).json(updatedTask);
}

// Görev silme
function deleteTask(req, res) {
    const id = Number(req.params.id);
    const isDeleted = taskService.deleteTask(id);

    if (!isDeleted) {
        return res.status(404).json({
            message: "Görev bulunamadı."
        });
    }

    res.status(200).json({
        message: "Görev başarıyla silindi."
    });
}

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};