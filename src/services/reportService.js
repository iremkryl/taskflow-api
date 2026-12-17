const taskService = require("./taskService");

// Ortak istatistik hesaplamaları
function calculateSummary(taskList) {
    const totalTasks = taskList.length;

    const statusCounts = {
        pending: 0,
        "in-progress": 0,
        completed: 0
    };

    const priorityCounts = {
        low: 0,
        medium: 0,
        high: 0
    };

    // Durum ve öncelik dağılımı
    for (const task of taskList) {
        statusCounts[task.status]++;
        priorityCounts[task.priority]++;
    }

    // Boş listede sıfıra bölme kontrolü
    const completionRate = totalTasks === 0
        ? 0
        : Number(((statusCounts.completed / totalTasks) * 100).toFixed(1));

    return {
        totalTasks,
        statusCounts,
        priorityCounts,
        completionRate
    };
}

// Genel görev istatistikleri
function getSummary() {
    const allTasks = taskService.getAllTasks();

    return calculateSummary(allTasks);
}

// Çalışan veya proje bazlı gruplama
function buildGroupReport(groupField) {
    const taskGroups = new Map();
    const allTasks = taskService.getAllTasks();

    for (const task of allTasks) {
        const groupName = task[groupField].trim();
        const groupKey = groupName.toLocaleLowerCase("tr-TR");

        // Yeni grup
        if (!taskGroups.has(groupKey)) {
            taskGroups.set(groupKey, {
                name: groupName,
                tasks: []
            });
        }

        taskGroups.get(groupKey).tasks.push(task);
    }

    // Her grubun ayrı istatistiği
    const groupReports = Array.from(taskGroups.values()).map(group => ({
        [groupField]: group.name,
        ...calculateSummary(group.tasks)
    }));

    // Görev sayısına göre azalan sıralama
    return groupReports.sort((first, second) =>
        second.totalTasks - first.totalTasks ||
        first[groupField].localeCompare(second[groupField], "tr-TR")
    );
}

// Çalışan raporu
function getAssigneeReport() {
    return buildGroupReport("assignee");
}

// Proje raporu
function getProjectReport() {
    return buildGroupReport("project");
}

module.exports = {
    getSummary,
    getAssigneeReport,
    getProjectReport
};