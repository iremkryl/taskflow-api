const priorityOptions = ["low", "medium", "high"];
const statusOptions = ["pending", "in-progress", "completed"];

// Görev bilgilerinin boş veya hatalı gelmesin
function validateTask(req, res, next) {
    const taskInput = req.body;
    const validationErrors = [];

    if (!taskInput || typeof taskInput !== "object" || Array.isArray(taskInput)) {
        return res.status(400).json({
            message: "Görev bilgileri JSON nesnesi olarak gönderilmelidir."
        });
    }

    const requiredFields = {
        title: "Görev başlığı",
        description: "Görev açıklaması",
        assignee: "Sorumlu kişi",
        project: "Proje adı"
    };

    // Her zorunlu alanı ayrı ayrı
    for (const [field, label] of Object.entries(requiredFields)) {
        if (
            typeof taskInput[field] !== "string" ||
            taskInput[field].trim() === ""
        ) {
            validationErrors.push(`${label} zorunludur.`);
        }
    }

    if (!priorityOptions.includes(taskInput.priority)) {
        validationErrors.push("Öncelik low, medium veya high olmalıdır.");
    }

    // PUT işleminde durum bilgisi de zorunlu
    const statusRequired = req.method === "PUT";

    if (statusRequired || taskInput.status !== undefined) {
        if (!statusOptions.includes(taskInput.status)) {
            validationErrors.push(
                "Görev durumu pending, in-progress veya completed olmalıdır."
            );
        }
    }

    if (validationErrors.length > 0) {
        return res.status(400).json({
            message: "Görev bilgileri geçersiz.",
            errors: validationErrors
        });
    }

    next();
}

// URL üzerinden gelen görev numarasını kontrol
function validateTaskId(req, res, next) {
    const rawId = req.params.id;
    const taskId = Number(rawId);

    if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(taskId)) {
        return res.status(400).json({
            message: "Görev ID'si pozitif bir tam sayı olmalıdır."
        });
    }

    req.taskId = taskId;

    next();
}

module.exports = {
    validateTask,
    validateTaskId
};