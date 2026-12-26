require("dotenv").config();

const express = require('express');
const swaggerUI = require("swagger-ui-express");
const openapi = require("./openapi.json");
const { createClient } = require('@supabase/supabase-js');

const {
  initializeDatabase,
  getAllTasks,
  getTask,
  addTask,
  updateTask,
  deleteTask
} = require("./taskrepository");

const app = express();
const PORT = process.env.PORT || 3000;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

app.use(express.json());

app.use((req, res, next) => {
    console.log("Request body:", req.body);
    next();
});

app.use("/docs", swaggerUI.serve, swaggerUI.setup(openapi));

if (!SUPABASE_URL || ! SUPABASE_KEY) {
  throw new Error('Missing Supabase credentials')
}

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// //START SERVER
// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
//     console.log('Supabase client initialized successfully!');
// });

// HEALTH AND STATUS CHECK
app.get("/", (req, res) => {
  res.json({
    name: "Task API",
    version: "1.0",
    message: "Server running and Supabase client intialized",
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

//AUTH SIGNUP
app.post("/auth/signup", async(req, res) => {
    const {email, password} = req.body;

    if (
      !email ||
      typeof email !== "string" ||
      email.trim() === "" ||
      !password ||
      typeof password !== "string" ||
      password.trim() === ""
    ) {
      return res.status(400).json({
        error: "email and password cannot be empty"
      });
    }

    try {
      // SUPABASE SIGNUP
      console.log("1. Signup request received");
      console.log("2. Sending request to Supabase...");

      const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
      });

      console.log("3. Supabase response received");

      if (error) {
          console.log("Supabase error:", error.message);
          return res.status(400).json({ error: error.message });
      }

      // SUCCESS
      return res.status(201).json({
        user: data.user
      });

    } catch (error) {
      console.error("Signup exception:", error);
      return res.status(500).json({
        error: "Internal server error"
      });
    }
});

//AUTH LOGIN

app.post("/auth/login", async (req, res) => {
    const {email, password} = req.body;

    if (
      email === undefined ||
      typeof email !== "string" ||
      email.trim() === "" ||
      password === undefined ||
      typeof password !== "string" ||
      password.trim() === ""
    ){
      return res.status(400).json({
        error: "email and password cannot be empty"
      });
    }

    try {
      const {data, error} = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password
      });

      if (error) {
        return res.status(401).json({
          error: "Invalid login credentials"
        });
      };

      return res.status(200).json({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      });
    } catch (error) {
      console.error("Login exception:", error);

      return res.status(500).json({
        error: "Internal server error"
      });
    };
  });

// AUTH PUBLIC INFO

app.get("/public/info", async(req, res) => {
  return res.status(200).json({
    message: "Welcome stranger! This info is public."
  });
});


//AUTH PROTECTED INFO
app.get("/protected/profile", authenticator, (req, res) => {
  return res.status(200).json({
        id: req.user.id,
        email: req.user.email,
        created_at: req.user.created_at
    });
});

//AUTH LOGOUT
app.post("/auth/logout", authenticator, async (req, res) => {
  const refreshToken = req.body?.refresh_token;

  if (!refreshToken || typeof refreshToken !== "string"){
    return res.status(400).json({
      error: "Refresh token required"
    });
  }

  try {
    const logout_client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false
      }
    });

    const {error: sessionError} = await logout_client.auth.setSession({
        access_token: req.headers.authorization.match(/^Bearer\s+(\S+)$/i)[1],
        refresh_token: refreshToken
    });

    if (sessionError) {
      return res.status(401).json({
        error: "Invalid session"
      });
    }

    const { error } = await logout_client.auth.signOut({
      scope: "local"
    });

    if (error) {
      return res.status(401).json({
        error: error.message
      });
    }

    return res.status(204).send();

  } catch (error) {
    console.error("Logout exception:", error);
    return res.status(500).json({
      error: "Internal server error"
    });
  };
});

//DASHBOARD
app.get("/protected/dashboard", authenticator, (req, res) => {
  return res.status(200).json({
    message: "Welcome to your dashboard!",
    user_id: req.user.id
  });
});

//AUTH MIDDLEWARE
async function authenticator(req, res, next) {
  const auth_header = req.headers.authorization;
  
  if (!auth_header || typeof auth_header !== "string"){
    return res.status(401).json({
      error: "Access token required"
    });
  }

  const match = auth_header.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      error: "Access Token Required. Invalid authorization header format"
    });
  };

  const accessToken = match[1];

  try{
    const {data, error} = await supabase.auth.getUser(accessToken);

    if (error || !data.user) {
      return res.status(401).json({
        error: "Invalid or expired token"
      });
    }

    req.user = data.user;

    next();

  } catch (error) {
    console.error("Authentication error:", error);
    return res.status(500).json({
      error: "Internal server error"
    });
  };
}


// START SERVER AFTER DATABASE INITIALIZATION

async function startServer() {
  try {
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`Example app listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to initialize database:", error);
    process.exit(1);
  }
}

startServer();
