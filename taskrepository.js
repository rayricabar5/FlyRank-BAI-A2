require("dotenv").config();
console.log("DATABASE_URL:", process.env.DATABASE_URL);

const { Pool } = require("pg");

const db = new Pool({connectionString: process.env.DATABASE_URL});

//CONSTANT TASKS
const SEED_TASKS = [
  { title: "Feed the Dog", done: false },
  { title: "Walk the Dog", done: false },
  { title: "Do Homework in Digital Signal Processing", done: false }
];

//CREATE TABLE IF NOT EXISTS tasks
async function initializeDatabase(){
    await db.query(`
        CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title TEXT,
        done BOOLEAN
     );
        `)

    //Check if table is empty
    const result = await db.query(
        `SELECT COUNT(*) FROM tasks`
    );

    if (Number(result.rows[0].count) === 0){
        for (const task of SEED_TASKS){
            await db.query(
                "INSERT INTO tasks (title, done) VALUES ($1, $2)",
                [task.title, task.done]
            );
        }
        console.log("Table seeded!");
    } else {
        console.log("Table already seeded!");
    }

    console.log("Database initialized!");
}


// Database operations
async function getAllTasks() {
  const result = await db.query(
    "SELECT * FROM tasks ORDER BY id"
  );

  return result.rows;
}

async function getTask(id) {
  const result = await db.query(
    "SELECT * FROM tasks WHERE id = $1",
    [id]
  );

  return result.rows[0];
}

async function addTask(title, done) {
  const result = await db.query(
    `INSERT INTO tasks (title, done)
     VALUES ($1, $2)
     RETURNING *`,
    [title, done]
  );

  return result.rows[0];
}

async function updateTask(title, done, id) {
  const result = await db.query(
    `UPDATE tasks
     SET title = $1, done = $2
     WHERE id = $3
     RETURNING *`,
    [title, done, id]
  );

  return result.rows[0];
}

async function deleteTask(id) {
  await db.query(
    "DELETE FROM tasks WHERE id = $1",
    [id]
  );
}

module.exports = {
  db,
  initializeDatabase,
  getAllTasks,
  getTask,
  addTask,
  updateTask,
  deleteTask
};