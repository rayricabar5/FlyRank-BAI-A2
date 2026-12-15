require('dotenv').config();

const express = require('express');
const swaggerUI = require("swagger-ui-express");
const openapi = require("./openapi.json");

const {
  initializeDatabase,
  getAllTasks,
  getTask,
  addTask,
  updateTask,
  deleteTask
} = require("./taskrepository");

const app = express();
const port = 3000;

app.use(express.json());
app.use("/docs", swaggerUI.serve, swaggerUI.setup(openapi));

// HEALTH AND STATUS CHECK
app.get("/", (req, res) => {
  res.json({
    name: "Task API",
    version: "1.0",
    endpoints: ["/tasks"]
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// SHOW TASKS OR SPECIFIC TASK

app.get("/tasks", async (req, res) => {
  const allTasks = await getAllTasks();
  res.json(allTasks);
});

app.get("/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  const specificTask = await getTask(id);

  if (!specificTask) {
    return res.status(404).json({
      error: `Task ${id} not found`
    });
  }

  res.json(specificTask);
});

// ADD TASKS

app.post("/tasks", async (req, res) => {
  const { title } = req.body;

  if (title === undefined || title === null || String(title).trim() === "") {
    return res.status(400).json({
      error: "title is required and cannot be empty"
    });
  }

  await addTask(String(title).trim(), false);

  res.status(201).json({
    message: "new task added"
  });
});

// UPDATE

app.put("/tasks/:id", async (req, res) => {
  const { title, done } = req.body;
  const id = Number(req.params.id);

  const task = await getTask(id);

  if (!task) {
    return res.status(404).json({
      error: "Unknown id"
    });
  }

  if (title === undefined && done === undefined) {
    return res.status(400).json({
      error: "Empty/invalid body"
    });
  }

  if (title !== undefined && String(title).trim() === "") {
    return res.status(400).json({
      error: "Empty/invalid body"
    });
  }

  if (done !== undefined && typeof done !== "boolean") {
    return res.status(400).json({
      error: "Empty/invalid body"
    });
  }

  const newTitle = title ?? task.title;
  const newDone = done === undefined ? task.done : done;

  await updateTask(String(newTitle).trim(), newDone, id);

  return res.json(await getTask(id));
});

// DELETE TASK

app.delete("/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);

  const task = await getTask(id);

  if (!task) {
    return res.status(404).json({
      error: "Unknown id"
    });
  }

  await deleteTask(id);

  return res.status(204).send();
});

// START SERVER AFTER DATABASE INITIALIZATION

async function startServer() {
  try {
    await initializeDatabase();

    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to initialize database:", error);
    process.exit(1);
  }
}

startServer();
