const express = require("express");
const taskRoutes = require("./routes/taskRoutes");
const logger = require("./middleware/logger");

const app = express();
const PORT = 3000;

// Middleware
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

// Sunucuyu başlattık
app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
});