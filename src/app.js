const express = require("express");

const app = express();
const PORT = 3000;

// middleware
app.use(express.json());

// Ana sayfa endpoint'i
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Merhaba Dünya!",
        version: "1.0.0",
        date: "15.12.2026"
    });
});

// Sunucu başlattık
app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
});