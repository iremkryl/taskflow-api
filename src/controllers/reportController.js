const reportService = require("../services/reportService");

// Genel görev özeti
function getSummary(req, res) {
    const summary = reportService.getSummary();

    res.status(200).json(summary);
}

// Çalışan dağılımı
function getAssigneeReport(req, res) {
    const assigneeStats = reportService.getAssigneeReport();

    res.status(200).json(assigneeStats);
}

// Proje dağılımı
function getProjectReport(req, res) {
    const projectStats = reportService.getProjectReport();

    res.status(200).json(projectStats);
}

module.exports = {
    getSummary,
    getAssigneeReport,
    getProjectReport
};