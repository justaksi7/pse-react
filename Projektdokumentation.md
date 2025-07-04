# Project Documentation: Non-Functional Requirements

## 1. Report on Experiments and Design Decisions

### Experiments
- **Database Solutions:**
  - Tested multiple database setups: local PostgreSQL via Docker, remote PostgreSQL, and MySQL. Ultimately, PostgreSQL with Drizzle ORM was chosen for its type safety, easy integration, and migration support.
- **Frontend Stack:**
  - Built with React and TypeScript for robust, maintainable code. Styling was done using Tailwind CSS and custom CSS for flexibility and modern UI. Later we decided to use an open source component library for React callen ShadcnUI.
- **Leaderboard Component:**
  - Iterated several times to achieve a modern, responsive, and easily extensible leaderboard. Explored both Tailwind and custom CSS for best results.
- **API Design:**
  - Started with static endpoints, then refactored to dynamic routing using a table mapping for scalability and security.
- **UI/UX:**
  - Initial drafts focused on clear separation of concerns (assets, components, layouts, pages). Refined structure for scalability and maintainability. Used modals for feedback and a consistent layout for all trainers.
- **Project Structure Evolution:**
  - The initial project structure was planned and visualized (see below). During implementation, the structure was refined to better support scalability and maintainability. For example, a `utils/` folder was added for algorithm logic, and the separation between components, layouts, and pages was clarified.

![Initial Structure](Drawing__1_.jpeg)

### Design Decisions
- **Backend:**
  - REST API with Express.js.
  - Dynamic leaderboard endpoints using a table mapping to prevent SQL injection and ease future extensions.
  - Drizzle ORM for type-safe, maintainable database access.
- **Frontend:**
  - Modular React components (e.g., Modal, Leaderboard, MainLayout) for reusability.
  - State management with React Hooks.
  - Markdown-based explanations for each algorithm, loaded dynamically.
- **Data Handling:**
  - Only explicitly allowed tables are accessible via the API, ensuring security.
  - Scores are always sorted descending and top-3 are visually highlighted.

## 2. Documentation of Used Technologies

- **Frontend:**
  - React (TypeScript): Interactive UI and state management.
  - Tailwind CSS & custom CSS: Modern, responsive styling. ShadcnUI was used later on in the our project.
  - Vite: Fast build tool and dev server.
- **Backend:**
  - Node.js with Express.js: REST API.
  - Drizzle ORM: Type-safe database access and migrations.
  - PostgreSQL: Relational database (local via Docker or remote).
- **Database:**
  - PostgreSQL, migrations managed by Drizzle ORM.
- **Other Tools:**
  - Docker Compose: For local database setup.
  - REST API: For frontend-backend communication.
  - Nginx: For static file serving and SPA routing in production.

## 3. Result Logging and Documentation

- The leaderboard is dynamic and easily extensible for new tasks.
- Scores are saved and displayed in descending order.
- The API is protected against invalid table names and SQL injection.
- The codebase and documentation are structured for easy onboarding and extension by new developers.
- All features (task generation, validation, leaderboard, modals, explanations) are tested and work as intended.

## 4. Detailed Guide for Implementing New Tasks

### Backend
1. **Create a new schema** in `/database-api/src/database/schema/` (e.g., `mytask.schema.ts`).
2. **Import the schema** in `/database-api/src/database/schema/index.ts`
3. **Import the schema** in `/database-api/src/index.ts`.
4. **Add the schema to the `tableMap`** in `database-api/src/index.ts`:
   ```ts
   const tableMap = { ..., mytask };
   ```
5. The API is now automatically available for GET/POST `/leaderboard/mytask`.

### Frontend
1. **Create a new trainer page** in `src/pages/` (e.g., `MyTaskTrainer.tsx`).
2. **Add your algorithm logic** (generator, validator) in `src/utils/`.
3. **Use the `MainLayout` component** to wrap your page for consistent UI and features.
4. **Integrate the Leaderboard component**:
   ```tsx
   <Leaderboard table="mytask" reloadTrigger={reload} />
   ```
5. **Add a markdown explanation** for your task in `public/` (e.g., `mytask.md`).
6. **Update navigation and constants** in `src/utils/constants.ts` and routing in `src/App.tsx`.
7. **Test**: Ensure task generation, validation, leaderboard, and explanations work as expected.

### Styling
- ShadcnUI was used in this project for the styling. You can use predefined React-Components, themes, color modes and much more.
- Visit the https://ui.shadcn.com/ to learn more about this open source react components library.

### Example: Adding a New Algorithm Trainer

1. **Define the Algorithm Logic**
   - Create a generator and validator in `src/utils/` (e.g., `myAlgorithm.ts`).
   - The generator creates random or parameterized tasks for the user to solve.
   - The validator checks if the user’s solution is correct.
2. **Create the Algorithm Page**
   - In `src/pages/`, create a new page component for your algorithm (e.g., `MyAlgorithmTrainer.tsx`).
   - Plan your page structure: identify main components (tables, forms, feedback, modals), state variables, and use `MainLayout` for consistency.
   - Implement your page logic: use the generator, validator, handle user input, feedback, and modals.
   - Example structure:
     ```tsx
     export default function MyAlgorithmTrainer() {
       // 1. Define state variables
       const [task, setTask] = useState<...>(...);
       const [userInput, setUserInput] = useState<...>(...);
       const [feedback, setFeedback] = useState<...>(...);
       const [showSuccessModal, setShowSuccessModal] = useState(false);
       const [elapsedTime, setElapsedTime] = useState(0);
       // ...other states as needed

       // 2. Functions to generate/reset tasks, handle input, check answers, etc.

       // 3. Render UI components (tables, forms, feedback, modals)
       return (
         <MainLayout headerProps={{ onReset, onNewTask, elapsedTime }}>
           {/* Page header and instructions */}
           {/* Task display (e.g., table, list, etc.) */}
           {/* User input fields */}
           {/* Feedback messages */}
           {/* Modals for success/warning */}
         </MainLayout>
       );
     }
     ```
   - Tip: Look at `BankerTrainer.tsx` and `MemoryMappingTrainer.tsx` for concrete examples.
3. **Add Markdown Explanation**
   - Write a clear explanation of your algorithm in a markdown file (e.g., `public/myalgorithm.md`).
   - This file is shown in the UI when the user clicks the "Show explanation" button in the header.
4. **Update Navigation and Constants**
   - Add your new algorithm to the `algorithms` array in `src/utils/constants.ts` (for homepage visibility).
   - Update the routing in `src/App.tsx` to include your new page.
5. **Test Your Trainer**
   - Start the dev server and test your new trainer: tasks, timer, reset, explanations, leaderboard, etc.

---

**Why use MainLayout?**
- `MainLayout` is a reusable component that ensures all trainers have a consistent structure.
- It provides:
  - A header with the timer and action buttons.
  - The "Show explanation" feature, which loads the relevant markdown file from `public/`.
  - A footer for branding and copyright.
- By using `MainLayout`, you avoid duplicating code and make it easy to update the UI for all trainers at once.

---

## 5. Prototype Deployment and Setup Guide

### Backend (API & Database)
1. **Connect to the Hochschule network:**
   - Make sure you are either on campus or connected to the Hochschule Darmstadt VPN (e.g., using WireGuard) so your backend can reach the central database server.

2. **Run database migrations:**
   ```sh
   npm run db:migrate
   ```
3. **Start the API:**
   ```sh
   npm install
   npm run dev
   ```

### Frontend (React App)
1. **Start the frontend:**
   ```sh
   cd react-trainer-pse
   npm install
   npm run dev
   ```
2. **Access:**
   - The app is available at `http://localhost:5173`
   - The API runs at `http://localhost:3001`

### Additional Notes
- For production, set environment variables for DB credentials and API URLs.
- New tasks can be added easily by following the steps above.
- See the included diagrams for project structure and algorithm flow.

### Extended Backend (database-api) documentation:

### Folder structure: database-api

```
database-api/
├── Dockerfile # Dockerfile for the backend API (container)
├── docker-compose.yml # Docker compose file for building, starting and stopping the backend api
├── package.json # package.json includes all node modules, scripts, dependencies etc.
├── tsconfig.json # TypeScript config file.
├── drizzle/  # Drizzle is an ORM library. This folder contains all database schemas, database connection configs and some SQL meta files.
├── src/
│   ├── index.ts # This is a very simplistic single file REST-API with only POST and GET methods to save scores and query scores from the database. See documentation below.
│   ├── config/
│   │   └── drizzle.config.ts # Config file for the Drizzle library to establish connection to the central h_da database.
│   └── database/
│       ├── index.ts # This file defines the final database properties and allow the migrations to hapeen using npm run db:migrate. The SQL-Migration files from the drizzle folder are imported to the specified database address (h_da central server in our case).
│       └── schema/ # ALl different schemas for the different database tables. Defined in TypeScript for SQL Migrations with Drizzle.
│           ├── banker.schema.ts
│           ├── deadlock.schema.ts
│           ├── index.ts # Finalized Database Schema combining all tables. This file is used to generate the SQL-Migration files using npm run db:generate.
│           ├── memory.schema.ts
│           └── scheduler.schema.ts
```

# REST-API Documentation for the backend aka database API: `src/index.ts`

This is the main entry point for the Express backend of the `database-api`. It provides a REST API for leaderboard data, supporting dynamic table access, semester tagging, and entry deletion.

---

# Endpoints

# 1. **GET `/leaderboard/:table`**

- **Description:** Returns all leaderboard entries for the specified table.
- **Parameters:**  
  - `:table` – Name of the table (`banker`, `memory`, `scheduler`, `deadlock`, ...)
- **Response:**  
  - `200 OK` – Array of leaderboard entries  
  - `400 Bad Request` – Invalid table name  
  - `500 Internal Server Error` – Error fetching data

---

# 2. **POST `/leaderboard/:table`**

- **Description:** Inserts a new entry into the specified table. The current semester is automatically added.
- **Parameters:**  
  - `:table` – Name of the table
- **Body:**  
  - JSON object with leaderboard data (e.g. `{ "name": "Max", "points": 42 }`)
- **Response:**  
  - `201 Created` – Successfully inserted  
  - `400 Bad Request` – Invalid table name  
  - `500 Internal Server Error` – Error inserting data

---

# 3. **DELETE `/leaderboard/:table/:name`**

- **Description:** Deletes an entry by name from the specified table.
- **Parameters:**  
  - `:table` – Name of the table  
  - `:name` – Name of the entry to delete
- **Response:**  
  - `200 OK` – Successfully deleted  
  - `400 Bad Request` – Invalid table name or no `name` column  
  - `404 Not Found` – Entry not found  
  - `500 Internal Server Error` – Error deleting entry

---

# Helper Functions

# `getCurrentSemester()`
- Returns the current semester as a string (`SS25` or `WS24`), based on the current date.

---

# Notes

- Supported tables are managed in the `tableMap` object.
- Each POST request automatically adds the current semester to the entry.
- The API uses CORS and accepts JSON bodies.
- Errors are returned with appropriate HTTP status codes and messages.

---

# Example Leaderboard Entry

```json
{
  "name": "Max",
  "points": 42,
  "semester": "SS25"
}
```

---

# Start

The server runs by default on port **3001**.

```
API running

---

### Extended Frontend Documentation: REST-API, Folder Structure, Detailed Documentation of the components



