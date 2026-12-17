// Desteklenen sorgu parametreleri
const supportedQueries = [
    "status", "priority", "assignee", "project",
    "search", "sortBy", "order", "page", "limit"
];

const queryRules = {
    status: ["pending", "in-progress", "completed"],
    priority: ["low", "medium", "high"],
    sortBy: ["id", "title", "priority", "createdAt", "updatedAt"],
    order: ["asc", "desc"]
};

function validateTaskQuery(req, res, next) {
    const queryOptions = {};
    const queryErrors = [];

    // Gelen parametrelerin kontrolü
    for (const [key, rawValue] of Object.entries(req.query)) {
        if (!supportedQueries.includes(key)) {
            queryErrors.push(`Desteklenmeyen parametre: ${key}`);
            continue;
        }

        if (typeof rawValue !== "string" || rawValue.trim() === "") {
            queryErrors.push(`${key} parametresi geçersiz.`);
            continue;
        }

        const value = rawValue.trim();

        // Belirli değerlerle sınırlı parametreler
        if (queryRules[key] && !queryRules[key].includes(value)) {
            queryErrors.push(`${key} için geçersiz değer: ${value}`);
            continue;
        }

        // Sayfalama parametreleri
        if (key === "page" || key === "limit") {
            const numericValue = Number(value);

            if (
                !/^[1-9]\d*$/.test(value) ||
                !Number.isSafeInteger(numericValue)
            ) {
                queryErrors.push(`${key} pozitif bir tam sayı olmalıdır.`);
                continue;
            }

            if (key === "limit" && numericValue > 100) {
                queryErrors.push("Bir sayfada en fazla 100 görev getirilebilir.");
                continue;
            }

            queryOptions[key] = numericValue;
        } else {
            queryOptions[key] = value;
        }
    }

    if (queryErrors.length > 0) {
        return res.status(400).json({
            message: "Sorgu parametreleri geçersiz.",
            errors: queryErrors
        });
    }

    // Varsayılan sıralama
    queryOptions.sortBy = queryOptions.sortBy || "id";
    queryOptions.order = queryOptions.order || "asc";

    req.taskQuery = queryOptions;

    next();
}

module.exports = validateTaskQuery;