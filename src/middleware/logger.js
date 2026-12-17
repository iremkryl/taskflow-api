// API isteklerini kayıt altına alan middleware
function logger(req, res, next) {
    const timestamp = new Date().toLocaleString("tr-TR", {
        timeZone: "Europe/Istanbul"
    });

    console.log(`[${timestamp}] ${req.method} ${req.path}`);

    next();
}
module.exports = logger;