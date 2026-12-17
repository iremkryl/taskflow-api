function notFound(req, res) {
    res.status(404).json({
        message: "İstenen endpoint bulunamadı."
    });
}

// Hata yönetimi
function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Geçersiz JSON formatı."
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            message: "Gönderilen veri boyutu çok büyük."
        });
    }

    console.error("Sunucu hatası:", error.message);

    res.status(500).json({
        message: "Sunucu tarafında beklenmeyen bir hata oluştu."
    });
}

module.exports = {
    notFound,
    errorHandler
};