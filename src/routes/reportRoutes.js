const express = require("express");
const reportController = require("../controllers/reportController");

const router = express.Router();

// Raporlama endpoint'leri
router.get("/summary", reportController.getSummary);
router.get("/assignees", reportController.getAssigneeReport);
router.get("/projects", reportController.getProjectReport);

module.exports = router;