const express = require("express");
const taskController = require("../controllers/taskController");
const validateTaskQuery = require("../middleware/taskQueryValidator");

const {
    validateTask,
    validateTaskId
} = require("../middleware/taskValidator");

const router = express.Router();

// Görev listeleme ve sorgulama
router.get("/", validateTaskQuery, taskController.getAllTasks);

// Görev detayı
router.get("/:id", validateTaskId, taskController.getTaskById);

// Yeni görev
router.post("/", validateTask, taskController.createTask);

// Önce ID, ardından görev bilgileri
router.put("/:id", validateTaskId, validateTask, taskController.updateTask);

// Görev silme
router.delete("/:id", validateTaskId, taskController.deleteTask);

module.exports = router;