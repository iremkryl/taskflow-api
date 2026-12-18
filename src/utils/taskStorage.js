const fs = require("fs");
const path = require("path");

// Normal veya geçici veri dosyası
const DATA_FILE = process.env.TASKFLOW_DATA_FILE
    ? path.resolve(process.env.TASKFLOW_DATA_FILE)
    : path.join(__dirname, "../../data/tasks.json");

const DATA_DIR = path.dirname(DATA_FILE);

// Veri dosyasını oluşturma
function initializeStorage() {
    fs.mkdirSync(DATA_DIR, { recursive: true });

    if (!fs.existsSync(DATA_FILE)) {
        const initialData = {
            nextId: 1,
            tasks: []
        };

        writeData(initialData);
    }
}

// JSON dosyasındaki verileri okuma
function readData() {
    initializeStorage();

    const content = fs.readFileSync(DATA_FILE, "utf8");

    return JSON.parse(content);
}

// Verileri JSON dosyasına kaydetme
function writeData(data) {
    const tempFile = DATA_FILE + ".tmp";

    fs.writeFileSync(
        tempFile,
        JSON.stringify(data, null, 2),
        "utf8"
    );

    fs.renameSync(tempFile, DATA_FILE);
}

module.exports = {
    readData,
    writeData
};