const taskService = require("../services/taskService");

// Tüm görevler - Sorgu sonuçları
function getAllTasks(req, res) {
    const queryResult = taskService.queryTasks(req.taskQuery);

    // Toplam eşleşen görev sayısı
    res.set("X-Total-Count", String(queryResult.totalCount));

    // Sayfalama bilgileri
    if (queryResult.pagination) {
        const { currentPage, pageSize, totalPages } = queryResult.pagination;

        res.set("X-Page", String(currentPage));
        res.set("X-Limit", String(pageSize));
        res.set("X-Total-Pages", String(totalPages));
    }

    res.status(200).json(queryResult.tasks);
}

// ID kontrolü middleware tarafında yapılmıştı
function getTaskById(req, res) {
    const selectedTask = taskService.getTaskById(req.taskId);

    if (!selectedTask) {
        return res.status(404).json({
            message: "Görev bulunamadı."
        });
    }

    res.status(200).json(selectedTask);
}

// Yeni görev
function createTask(req, res) {
    const createdTask = taskService.createTask(req.body);

    res.status(201).json(createdTask);
}

// Görev bilgilerini güncelle
function updateTask(req, res) {
    const updatedTask = taskService.updateTask(req.taskId, req.body);

    if (!updatedTask) {
        return res.status(404).json({
            message: "Görev bulunamadı."
        });
    }

    res.status(200).json(updatedTask);
}

// Silme
function deleteTask(req, res) {
    const deletionResult = taskService.deleteTask(req.taskId);

    if (!deletionResult) {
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