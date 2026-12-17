# Task API

A simple RESTful Task API built with **Node.js**, **Express**, and **PostgreSQL**. The API supports creating, reading, updating, and deleting tasks (CRUD) while storing data in a PostgreSQL database. The application and database are containerized and managed together using **Docker Compose**.

---

## Technologies Used

- Node.js
- Express.js
- PostgreSQL
- `pg` (node-postgres)
- Swagger UI
- Docker
- Docker Compose

---

## Why PostgreSQL?

PostgreSQL was chosen as the relational database management system for this project because it provides reliable data storage, structured querying, and support for concurrent database connections.

Unlike SQLite, PostgreSQL operates as a separate database server, allowing the API and database to run as independent services. This setup also provides an opportunity to practice database connectivity, service networking, and containerized application deployment.

---

## Database Configuration

The project uses PostgreSQL as its primary database.

The database is configured through the `DATABASE_URL` environment variable:

```text
postgres://postgres:dev@db:5432/tasks
```

The connection string contains the following components:

| Component | Value | Description |
|---|---|---|
| Username | `postgres` | Database user |
| Password | `dev` | Database password (development only) |
| Host | `db` | PostgreSQL service name in Docker Compose |
| Port | `5432` | PostgreSQL default port |
| Database | `tasks` | Database name |

The database and its `tasks` table are initialized automatically when the application starts if they do not already exist.

### Data Persistence

PostgreSQL data is stored in a Docker-managed named volume called `taskdata`.

This ensures that database records are retained even when the application and database containers are stopped and recreated.

---

## How to Start the Project

### Prerequisites

- Docker Desktop
- Docker Compose

### 1. Clone the repository

```bash
git clone <repository-url>
cd myapp
```

### 2. Build and start the application

Run the following command from the project root:

```bash
docker compose up --build
```

Docker Compose automatically:

- Builds the API image using the Dockerfile.
- Pulls the PostgreSQL image.
- Creates the API and database containers.
- Configures networking between the services.
- Creates the persistent database volume.
- Starts the API after the database becomes healthy.

### 3. Access the API

Open the following URL in your browser:

```text
http://localhost:3000/
```

Swagger documentation is available at:

```text
http://localhost
