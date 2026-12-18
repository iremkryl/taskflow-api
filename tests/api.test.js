const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { once } = require("events");

test("TaskFlow API entegrasyon testleri", async (t) => {

    // Geçici test ortamı
    const testFolder = fs.mkdtempSync(
        path.join(os.tmpdir(), "taskflow-test-")
    );

    const testDataFile = path.join(testFolder, "tasks.json");
    const previousDataFile = process.env.TASKFLOW_DATA_FILE;

    process.env.TASKFLOW_DATA_FILE = testDataFile;

    let server;

    // Test sonrası temizlik
    t.after(async () => {
        try {
            if (server && server.listening) {
                await new Promise(resolve => server.close(resolve));
            }
        } finally {
            if (previousDataFile === undefined) {
                delete process.env.TASKFLOW_DATA_FILE;
            } else {
                process.env.TASKFLOW_DATA_FILE = previousDataFile;
            }

            fs.rmSync(testFolder, {
                recursive: true,
                force: true
            });
        }
    });

    const app = require("../src/app");

    // Boş port seçimi
    server = app.listen(0, "127.0.0.1");

    await once(server, "listening");

    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    // Ortak HTTP istek fonksiyonu
    async function request(endpoint, options = {}) {
        const response = await fetch(baseUrl + endpoint, options);

        return {
            status: response.status,
            headers: response.headers,
            body: await response.json()
        };
    }

    // JSON istek ayarları
    function jsonOptions(method, data) {
        return {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        };
    }

    // Örnek görev verisi
    const sampleTask = {
        title: "Login API",
        description: "Authentication module",
        assignee: "Irem",
        project: "TestProject",
        priority: "high"
    };

    // Test görevi oluşturma
    async function createTestTask(changes = {}) {
        const result = await request(
            "/tasks",
            jsonOptions("POST", {
                ...sampleTask,
                ...changes
            })
        );

        assert.equal(result.status, 201);

        return result.body;
    }

    // Testler arasında veri sıfırlama
    function resetStorage() {
        fs.rmSync(testDataFile, { force: true });
    }

    // Ortak test verileri
    async function seedTasks() {
        await createTestTask();

        await createTestTask({
            title: "Database setup",
            assignee: "Ahmet",
            priority: "medium",
            status: "completed"
        });

        await createTestTask({
            title: "API documentation",
            priority: "low",
            status: "in-progress"
        });
    }

    // Test dosyasının kullanıldığından emin ol
    const initialResponse = await request("/tasks");

    assert.equal(initialResponse.status, 200);
    assert.ok(fs.existsSync(testDataFile));
    assert.deepEqual(initialResponse.body, []);

    await t.test("Boş sistem kontrolü", async () => {
        const result = await request("/reports/summary");

        assert.equal(result.status, 200);
        assert.equal(result.body.totalTasks, 0);
        assert.equal(result.body.completionRate, 0);
    });

    await t.test("CRUD ve kalıcı veri yönetimi", async () => {
        resetStorage();

        // Create
        const newTask = await createTestTask();

        assert.equal(newTask.id, 1);
        assert.equal(newTask.title, sampleTask.title);
        assert.equal(newTask.status, "pending");

        const storedData = JSON.parse(
            fs.readFileSync(testDataFile, "utf8")
        );

        assert.equal(storedData.tasks.length, 1);
        assert.equal(storedData.tasks[0].id, newTask.id);

        // Read
        const taskList = await request("/tasks");

        assert.equal(taskList.status, 200);
        assert.equal(taskList.body.length, 1);

        const taskDetail = await request(`/tasks/${newTask.id}`);

        assert.equal(taskDetail.status, 200);
        assert.equal(taskDetail.body.id, newTask.id);

        // Update
        const updated = await request(
            `/tasks/${newTask.id}`,
            jsonOptions("PUT", {
                ...sampleTask,
                status: "completed"
            })
        );

        assert.equal(updated.status, 200);
        assert.equal(updated.body.status, "completed");

        // Delete
        const deleted = await request(
            `/tasks/${newTask.id}`,
            { method: "DELETE" }
        );

        assert.equal(deleted.status, 200);

        const afterDeletion = await request(`/tasks/${newTask.id}`);

        assert.equal(afterDeletion.status, 404);

        const finalData = JSON.parse(
            fs.readFileSync(testDataFile, "utf8")
        );

        assert.equal(finalData.tasks.length, 0);
        assert.equal(finalData.nextId, 2);
    });

    await t.test("Veri ve ID doğrulama", async () => {
        resetStorage();

        const invalidBody = await request(
            "/tasks",
            jsonOptions("POST", {})
        );

        assert.equal(invalidBody.status, 400);
        assert.ok(invalidBody.body.errors.length > 0);

        const invalidId = await request("/tasks/abc");

        assert.equal(invalidId.status, 400);

        const missingTask = await request("/tasks/999999");

        assert.equal(missingTask.status, 404);

        const finalList = await request("/tasks");

        assert.deepEqual(finalList.body, []);
    });

    await t.test("Merkezi hata yönetimi", async () => {
        const unknownRoute = await request("/abc");

        assert.equal(unknownRoute.status, 404);
        assert.equal(
            unknownRoute.body.message,
            "İstenen endpoint bulunamadı."
        );

        const invalidJson = await request("/tasks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: "{"
        });

        assert.equal(invalidJson.status, 400);
        assert.equal(
            invalidJson.body.message,
            "Geçersiz JSON formatı."
        );
    });

    await t.test("Filtreleme ve arama", async () => {
        resetStorage();

        await seedTasks();

        const filtered = await request(
            "/tasks?priority=high&status=pending"
        );

        assert.equal(filtered.status, 200);
        assert.equal(filtered.body.length, 1);
        assert.equal(filtered.body[0].title, "Login API");

        const searched = await request("/tasks?search=API");

        assert.equal(searched.body.length, 2);
    });

    await t.test("Sıralama ve sayfalama", async () => {
        resetStorage();

        await seedTasks();

        const sorted = await request(
            "/tasks?sortBy=priority&order=desc"
        );

        assert.deepEqual(
            sorted.body.map(task => task.priority),
            ["high", "medium", "low"]
        );

        const firstPage = await request(
            "/tasks?page=1&limit=2"
        );

        assert.equal(firstPage.status, 200);
        assert.equal(firstPage.body.length, 2);
        assert.equal(firstPage.headers.get("X-Total-Count"), "3");
        assert.equal(firstPage.headers.get("X-Total-Pages"), "2");

        const secondPage = await request(
            "/tasks?page=2&limit=2"
        );

        assert.equal(secondPage.body.length, 1);
        assert.equal(secondPage.body[0].title, "API documentation");
    });

    await t.test("Geçersiz sorgu parametreleri", async () => {
        const invalidQuery = await request(
            "/tasks?priority=urgent&page=-1&limit=200"
        );

        assert.equal(invalidQuery.status, 400);
        assert.equal(invalidQuery.body.errors.length, 3);
    });

    await t.test("Raporlama servisleri", async () => {
        resetStorage();

        await seedTasks();

        const summary = await request("/reports/summary");

        assert.equal(summary.status, 200);
        assert.equal(summary.body.totalTasks, 3);
        assert.equal(summary.body.completionRate, 33.3);

        assert.deepEqual(summary.body.statusCounts, {
            pending: 1,
            "in-progress": 1,
            completed: 1
        });

        const assignees = await request("/reports/assignees");

        const iremStats = assignees.body.find(
            item => item.assignee === "Irem"
        );

        assert.equal(iremStats.totalTasks, 2);

        const projects = await request("/reports/projects");

        assert.equal(projects.body.length, 1);
        assert.equal(projects.body[0].project, "TestProject");
        assert.equal(projects.body[0].totalTasks, 3);
    });
});