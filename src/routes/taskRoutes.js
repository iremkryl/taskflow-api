const express = require("express");
const taskController = require("../controllers/taskController");

const router = express.Router();

// Tüm görevler
router.get("/", taskController.getAllTasks);

// Belirli bir görevi görüntüleme
router.get("/:id", taskController.getTaskById);

// Yeni görev
router.post("/", taskController.createTask);

// Güncelleme
router.put("/:id", taskController.updateTask);

// Silme
router.delete("/:id", taskController.deleteTask);

module.exports = router;