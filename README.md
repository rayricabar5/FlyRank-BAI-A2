# Task API

A RESTful Task Management API built with **Node.js, Express.js, PostgreSQL, and Supabase Authentication**. The API provides CRUD operations for managing tasks, user authentication, and protected endpoints. It also includes interactive API documentation through Swagger UI.

## Technologies Used

- **Node.js** – JavaScript runtime environment
- **Express.js** – Backend web framework
- **PostgreSQL** – Relational database for task storage
- **Supabase Auth** – User registration, authentication, and session management
- **Swagger UI** – Interactive API documentation
- **dotenv** – Environment variable management

## Features

### Task Management
- Create new tasks.
- Retrieve all tasks.
- Retrieve individual tasks by ID.
- Update task titles and completion status.
- Delete tasks.

### Authentication
- User registration and login through Supabase Auth.
- Access token and refresh token management.
- Bearer token authentication.
- Middleware-based authentication and authorization.
- Protected endpoints for authenticated users.
- Logout functionality through session revocation.

### API Documentation
- Interactive Swagger UI documentation.
- Bearer JWT authentication configuration.
- Protected endpoint testing directly through the browser.

## Project Structure

```text
myapp/
│
├── index.js             # Express server and API routes
├── taskrepository.js    # Database operations
├── openapi.json         # OpenAPI documentation
├── package.json         # Project dependencies and scripts
├── .env                 # Environment variables (not committed)
├── .env.example         # Environment variable template
└── .gitignore           # Ignored files
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd myapp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root directory.

Use the following structure:

```env
PORT=3000

DATABASE_URL=your_postgresql_connection_string

SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_publishable_or_anon_key
```

Replace the placeholder values with your actual PostgreSQL and Supabase credentials.

**Important:** Never commit your `.env` file or expose sensitive credentials in a public repository.

### 4. Start the Server

```bash
node index.js
```

The API will be available at:

```text
http://localhost:3000
```

## API Endpoints

### General

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Returns API information |
| GET | `/health` | Checks API health status |

### Task Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | Retrieve all tasks |
| GET | `/tasks/:id` | Retrieve a task by ID |
| POST | `/tasks` | Create a new task |
| PUT | `/tasks/:id` | Update an existing task |
| DELETE | `/tasks/:id` | Delete a task |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Authenticate an existing user |
| POST | `/auth/logout` | Log out the authenticated user |

### Protected Routes

These endpoints require a valid access token.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/protected/profile` | Retrieve authenticated user information |
| GET | `/protected/dashboard` | Access the authenticated user's dashboard |

## Authentication Workflow

The API uses Supabase Authentication to manage user accounts and sessions.

1. **Registration:** Users submit their email and password through `/auth/signup`.
2. **Login:** Users authenticate through `/auth/login`.
3. **Token Issuance:** Supabase returns an access token and refresh token.
4. **Authentication:** Clients include the access token in the HTTP Authorization header when accessing protected endpoints.
5. **Token Verification:** Express middleware verifies the access token using Supabase Auth.
6. **Logout:** The `/auth/logout` endpoint revokes the current session using the supplied refresh token.

### Bearer Token Authentication

Protected endpoints require the following HTTP header:

```http
Authorization: Bearer <access_token>
```

Requests without a valid access token receive an HTTP `401 Unauthorized` response.

## Swagger UI Documentation

Interactive API documentation is available through Swagger UI.

<img width="1280" height="708" alt="Screenshot 2026-12-26 183735" src="https://github.com/user-attachments/assets/17f2c199-7023-4ac5-836b-608637ed2938" />

With the Express server running, visit:

```text
http://localhost:3000/docs
```

Swagger UI provides the ability to:

- View available API endpoints.
- Inspect request parameters and response definitions.
- Execute API requests using the **Try it out** feature.
- Authorize requests using a JWT access token.
- Test protected endpoints without manually constructing HTTP requests.

To test protected endpoints:

1. Log in through `/auth/login` to obtain an access token.
2. Click the **Authorize** button in Swagger UI.
3. Paste the access token.
4. Execute a protected endpoint, such as `GET /protected/profile`.

## Security Considerations

- Authentication is handled through Supabase Auth.
- Protected routes use middleware to validate access tokens.
- Environment variables are used to keep credentials outside the source code.
- Refresh tokens are used for session renewal and logout operations.
- The Supabase service role key must never be exposed to frontend applications or committed to the repository.

---

## License

This project is intended for educational and development purposes.
