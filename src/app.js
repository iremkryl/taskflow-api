const express = require("express");
const taskRoutes = require("./routes/taskRoutes");
const logger = require("./middleware/logger");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const reportRoutes = require("./routes/reportRoutes");

const app = express();
const PORT = 3000;

// İstekleri önce kaydedip sonra JSON verisini oku
app.use(logger);
app.use(express.json());

// Ana sayfa endpoint'i
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Merhaba Dünya!",
        version: "1.0.0",
        date: "15.12.2026"
    });
});

// Görev yönetimi endpoint'leri
app.use("/tasks", taskRoutes);
// Raporlama endpoint'leri
app.use("/reports", reportRoutes);

// Eşleşmeyen adresler ve oluşan hatalar en son
app.use(notFound);
app.use(errorHandler);

// Normal sunucu çalışma modu
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`http://localhost:${PORT}`);
    });
}
module.exports = app;