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
  - The initial project structure was planned and visualized (see below). During implementation, the structure was refined to better support scalability and maintainability. For example, a `trainer-business-logic/` folder was added for algorithm logic, and the separation between components, layouts, and pages was clarified.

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
2. **Add your algorithm logic** (generator, validator) in `src/trainer-business-logic/`.
3. **Use the `MainLayout` component** to wrap your page for consistent UI and features.
4. **Integrate the Leaderboard component**:
   ```tsx
   <Leaderboard table="mytask" reloadTrigger={reload} />
   ```
5. **Add a markdown explanation** for your task in `public/` (e.g., `mytask.md`).
6. **Update navigation and constants** in `src/trainer-business-logic/constants.ts` and routing in `src/App.tsx`.
7. **Test**: Ensure task generation, validation, leaderboard, and explanations work as expected.

### Styling
- ShadcnUI was used in this project for the styling. You can use predefined React-Components, themes, color modes and much more.
- Visit the https://ui.shadcn.com/ to learn more about this open source react components library.

### Example: Adding a New Algorithm Trainer

1. **Define the Algorithm Logic**
   - Create a generator and validator in `src/trainer-business-logic/` (e.g., `myAlgorithm.ts`).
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
   - Add your new algorithm to the `algorithms` array in `src/trainer-business-logic/constants.ts` (for homepage visibility).
   - Update the routing in `src/App.tsx` to include your new page.
5. **Test Your Trainer**
   - Start the dev server and test your new trainer: tasks, timer, reset, explanations, leaderboard, etc.
6. If you want to deactivate a Trainer Page just remove the route from App.tsx in the source folder in the frontend project.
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
```
### Extended Frontend Documentation: REST-API, Folder Structure, Detailed Documentation of the components

# Folder Structure: `react-trainer-pse`

This project is a React + TypeScript + Vite application for interactive OS algorithm training.  
Below is a documentation of the **relevant folders and files** (boilerplate, build, and node_modules are omitted).

---

```
react-trainer-pse/
├── components.json         # shadcn/ui config (component aliases, style, etc.)
├── index.html              # Main HTML entry point for Vite
├── nginx.conf              # Nginx config (for deployment, optional)
├── package.json            # Project dependencies and scripts
│
├── tsconfig.json           # TypeScript config (root)
├── tsconfig.app.json       # TypeScript config (app-specific)
├── tsconfig.node.json      # TypeScript config (node-specific)
├── vite.config.ts          # Vite build and alias configuration
├── public/                 # Static assets and markdown explanations
│   ├── bankers.md
│   ├── deadlock.md
│   ├── mapping.md
│   ├── paging.md
│   ├── scheduler.md
│   └── vite.svg
├── src/
│   ├── App.tsx             # Main React app component (routing)
│   ├── App.css             # Global styles (includes Tailwind and custom variables)
│   ├── index.css           # Additional global styles
│   ├── main.tsx            # React/Vite entry point
│   ├── vite-env.d.ts       # Vite/TypeScript environment types
│   ├── assets/
│   │   ├── react.svg
│   │   └── styles/         # Custom CSS for trainers and homepage
│   ├── components/
│   │   ├── AlgorithmCard.tsx
│   │   ├── Header.tsx
│   │   ├── Leaderboard.tsx
│   │   ├── MarkdownViewer.tsx
│   │   ├── Modal.tsx
│   │   ├── SuccessModal.tsx
│   │   └── ui/             # shadcn/ui components (Button, Card, etc.)
│   ├── config/
│   │   └── tailwind.config.ts # Tailwind CSS config (if not at root)
│   ├── hooks/
│   │   ├── useFetchLeaderboard.tsx
│   │   ├── useFetchMarkdown.tsx
│   │   ├── useLeaderboard.ts
│   │   └── ...
│   ├── layouts/
│   │   └── MainLayout.tsx  # Main page layout (header, footer, etc.)
│   ├── lib/
│   │   └── utils.ts        # Utility functions (e.g., cn for classnames)
│   ├── pages/
│   │   ├── BankerTrainer.tsx
│   │   ├── DeadlockTrainer.tsx
│   │   ├── HomePage.tsx
│   │   ├── MemoryMappingTrainer.tsx
│   │   ├── PagingTrainer.tsx
│   │   └── SchedulerTrainer.tsx
│   ├── trainer-business-logic/
│   │   ├── bankerAlgorithm.ts
│   │   ├── constants.ts
│   │   ├── deadlockAlgorithm.ts
│   │   ├── memoryMappingAlgorithm.ts
│   │   ├── pagingAlgorithms.ts
│   │   └── schedulerAlgorithm.ts
```

---

## Key Folders & Files

- **public/**  
  Contains markdown files for in-app explanations and static assets.

- **src/components/**  
  Shared React components (UI, modals, markdown viewer, leaderboard, etc.).
  - **ui/**: shadcn/ui components (Button, Card, etc.)

- **src/pages/**  
  Main trainer pages for each algorithm (Banker, Paging, Scheduler, Deadlock, Memory Mapping + Home).

- **src/layouts/**  
  Layout components (e.g., `MainLayout.tsx` for consistent header/footer).

- **src/hooks/**  
  Custom React hooks for data fetching and leaderboard logic.

- **src/trainer-business-logic/**  
  Algorithm implementations and constants.

- **src/lib/utils.ts**  
  Utility functions (e.g., `cn` for class name merging).

- **src/assets/styles/**  
  Custom CSS for trainers and the homepage.

---

## Routing

- All main pages are routed via `src/App.tsx` using React Router.

---

## Styling

- Uses Tailwind CSS (see `App.css`, `tailwind.config.ts`, and custom styles in `src/assets/styles/`).
- shadcn/ui for consistent UI components.

---

## Data & Leaderboard

- Leaderboard and markdown explanations are fetched from the backend and markdown files in `public/`.

---

# Component Structure of each single trainer page:

```
<MainLayout headerProps={...}>
  < Component or multiple components for the bussines logic of the trainer page
    Note that every page has its own reqirements for the bussines logic because
    Every page implenets a different trainer exercise therefore needs different components aka logic />
  <SuccessModal ... />
  <Modal ... />
  <Leaderboard reloadTrigger={reload} table="banker" />
</MainLayout>
```

# Documentation: `src/components/` (Main Directory)

This documentation covers all main components in the `src/components/` directory (excluding the `ui/` subfolder).  
Each section describes the component's purpose, props, and main functions.

---

## `AlgorithmCard.tsx`

**Purpose:**  
Displays a card for an algorithm on the homepage, including its title, description, and a link to start the corresponding trainer.

**Props:**  
- `title` (string): The algorithm's name.
- `description` (string): Short description of the algorithm.
- `link` (string): Route to the trainer page.

**Main Functions:**  
- Renders a styled card using Shadcn UI's `Card` components.
- Contains a button (Shadcn UI) that navigates to the algorithm's trainer page.
- It is used only on the HomePage.

---

## `Header.tsx`

**Purpose:**  
Header bar for trainer pages. Shows the app title, timer, and action buttons (reset, new task, show/hide explanation).

**Props:**  
- `onReset` (function): Callback to reset the current task.
- `onNewTask` (function): Callback to generate a new task.
- `elapsedTime` (number): Elapsed time in seconds.

**Main Functions:**  
- Uses React state to toggle the explanation section.
- Fetches markdown explanation using the `useFetchMarkdown` hook.
- Renders:
  - App title (as a link)
  - Timer (using the `Timer` component)
  - Buttons for "Reset Task", "Show/Hide Explanation", and "New Task"
  - (If toggled) a markdown explanation using `MarkdownViewer`
- Uses Shadcn UI `Card`, `Button`, and `Separator` for layout and style.

---

## `Leaderboard.tsx`

**Purpose:**  
Displays a leaderboard table for a given algorithm/table.

**Props:**  
- `reloadTrigger` (any): Changes to this prop trigger a reload of the leaderboard data.
- `table` (string, optional): Name of the leaderboard table (e.g., "banker", "memory").

**Main Functions:**  
- Fetches leaderboard data from the backend API when mounted or when `reloadTrigger` changes.
- Sorts entries by score (descending).
- Renders a table with columns: Rank, Name, Score, Semester.
- Uses Shadcn UI `Card` for layout.
** If you want to remove the Leaderboard from a Trainer Page you can just remove the <Leaderboard /> component from the source code of the Trainer Page.
---

## `MarkdownViewer.tsx`

**Purpose:**  
Renders markdown content as formatted HTML.

**Props:**  
- `markdown` (string): The markdown content to render.

**Main Functions:**  
- Uses the `react-markdown` library to parse and render markdown.
- Supports GitHub-flavored markdown and syntax highlighting for code blocks.
- Used to display explanations and documentation within the app.

---

## `MatrixTable.tsx`

**Purpose:**  
(Placeholder or not implemented)  
Intended for rendering matrices (e.g., for Banker's or Deadlock algorithms) as tables.  
Currently empty or not in use.

---

## `Modal.tsx`

**Purpose:**  
Custom modal dialog for warnings, confirmations, or additional information.

**Props:**  
- `isOpen` (boolean): Whether the modal is visible.
- `onClose` (function): Callback to close the modal.
- `children`: Modal content.

**Main Functions:**  
- Handles open/close state.
- Closes on ESC key or click outside the modal.
- Renders children inside a modal overlay.
- Used for warning dialogs (e.g., invalid token).

---

## `SuccessModal.tsx`

**Purpose:**  
Modal dialog shown after successfully solving a task.

**Props:**  
- `isOpen` (boolean): Whether the modal is visible.
- `onClose` (function): Callback to close the modal.
- `onReset` (function): Callback to reset the task.
- `onNewTask` (function): Callback to generate a new task.
- `successMessage` (string): Message to display on success.
- `timeNeeded` (string): Time taken to solve the task.
- `score` (number): User's score.
- `taskToken` (string): Encoded task token for sharing.
- `onSaveScore` (function): Callback to save the score to the leaderboard.
- `showTokenShare` (boolean): Whether to show the token sharing UI.
- `leaderboardData` (array): Current leaderboard data.

**Main Functions:**  
- Displays success message, time, and score.
- Allows user to copy/share the task token.
- Provides input to save the score to the leaderboard.
- Shows the updated leaderboard after saving.
- Uses Shadcn UI `Dialog`, `Card`, `Button`, `Input`, and `Separator` for layout.

---

## `Timer.tsx`

**Purpose:**  
Displays a running timer in `mm:ss` format.

**Props:**  
- `onTick` (function, optional): Callback called every second.
- `onComplete` (function, optional): Callback when timer completes (if a limit is set).
- `startValue` (number, optional): Initial value in seconds.

**Main Functions:**  
- Uses React state and `setInterval` to update the timer every second.
- Calls `onTick` and `onComplete` as appropriate.
- Renders the formatted time.

---
## Subfolder: `ui/`

Contains [Shadcn UI](https://ui.shadcn.com/) components used throughout the app:
- `button.tsx` – Button component
- `card.tsx` – Card component
- `dialog.tsx` – Dialog/modal component
- `input.tsx` – Input field component
- `separator.tsx` – Visual separator
- `table.tsx` – Table component

> **Note:** These are standard Shadcn UI components, styled with Tailwind CSS and used for consistent UI across the app.

---

# Documentation: `src/hooks/`

This folder contains custom React hooks for data fetching and leaderboard logic.  
Below is a detailed documentation for each file, including purpose, parameters, and main functions.

---

## `useFetchLeaderboard.tsx`

**Purpose:**  
Fetches leaderboard data from the backend API for a given table and reload trigger.

**Parameters:**  
- `reloadTrigger` (any): When this value changes, the leaderboard is re-fetched.
- `table` (string, default `"banker"`): The name of the leaderboard table to fetch.

**Returns:**  
- `leaderboard` (array): The fetched leaderboard data.

**Main Functions:**  
- Uses `useEffect` to fetch leaderboard data from `http://localhost:3001/leaderboard/{table}` whenever `reloadTrigger` or `table` changes.
- Handles errors and logs them to the console.
- Returns the leaderboard array for use in components.

---

## `useFetchMarkdown.tsx`

**Purpose:**  
Fetches and returns markdown content for the current route, used for explanations in the app.

**Parameters:**  
- `showExplanation` (boolean): If `true`, fetches the markdown file for the current page.

**Returns:**  
- `markdown` (string): The fetched markdown content, or a fallback message if not found.

**Main Functions:**  
- Uses `useLocation` from React Router to determine the current route.
- When `showExplanation` is `true`, fetches the corresponding markdown file from the `/public` directory (e.g., `/bankers.md` for `/bankers` route).
- Sets the markdown state with the fetched content, or a fallback message if the file is not found.

---

## `useLeaderboard.tsx`

**Purpose:**  
Manages leaderboard data and provides a function to save new scores for a given table.

**Parameters:**  
- `table` (string): The name of the leaderboard table to use.

**Returns:**  
- `leaderboardData` (array): The current leaderboard data for the table.
- `handleSaveScore` (function): Function to save a new score to the backend.
- `reload` (number): A counter that increments when the leaderboard should be re-fetched.

**Main Functions:**  
- Uses `useEffect` to fetch leaderboard data from `http://localhost:3001/leaderboard/{table}` when `table` or `reload` changes.
- `handleSaveScore`: Sends a POST request to save a new score. On success, increments `reload` to trigger a re-fetch.
- Handles errors and logs them to the console.

---

**Summary Table**

| Hook                  | Purpose                                 | Main Return Values                |
|-----------------------|-----------------------------------------|-----------------------------------|
| useFetchLeaderboard   | Fetch leaderboard data for a table      | leaderboard (array)               |
| useFetchMarkdown      | Fetch markdown explanation for a route  | markdown (string)                 |
| useLeaderboard        | Manage leaderboard data and saving      | leaderboardData, handleSaveScore,


# Documentation: `src/trainer-business-logic/`

This folder contains the core algorithm logic and constants for the various trainers in the app.

---

## Files

- **bankerAlgorithm.ts**  
  Implements the Banker's Algorithm logic, including task generation, need matrix calculation, safe sequence checking, and scoring.

- **constants.ts**  
  Defines shared constants (e.g., algorithm metadata) used across the app.

- **deadlockAlgorithm.ts**  
  Contains logic for generating and evaluating deadlock detection tasks.

- **memoryMappingAlgorithm.ts**  
  Provides functions for generating memory mapping tasks and checking user solutions.

- **pagingAlgorithms.ts**  
  Implements logic for paging algorithms, such as FIFO and LRU, for the paging trainer.

- **schedulerAlgorithm.ts**  
  Contains logic for process scheduling algorithms (e.g., FCFS, SJF, RR) used in the scheduler trainer.

---

# Documentation of the different Pages in out application:

# Documentation: `HomePage.tsx`

The `HomePage` component is the landing page of the app. It provides an overview of all available algorithm trainers and allows users to navigate to each trainer.

---

## Purpose

- Presents a visually appealing overview of all supported algorithms.
- Allows users to select an algorithm and start practicing resource allocation, safety checking, and related concepts.
- Uses Shadcn UI components for a modern, consistent look.

---

## Structure

- **Header:**  
  - App title ("Algorithm Trainer")
  - Short description of the app's purpose
  - Section title ("Process Scheduling and Resource Management")

- **Main Content:**  
  - Displays a responsive grid of cards, one for each algorithm.
  - Each card shows:
    - The algorithm's title
    - A short description
    - A "Start" button that navigates to the corresponding trainer page

---

## Key Components & Data

- **Card, CardHeader, CardTitle, CardDescription, CardContent:**  
  Shadcn UI components used to style each algorithm card.

- **Button:**  
  Shadcn UI button, styled and used as a wrapper for the navigation link.

- **Link:**  
  From `react-router-dom`, used for client-side navigation to the trainer pages.

- **algorithms:**  
  Imported from `@/trainer-business-logic/constants`.  
  An array of algorithm objects, each with:
  - `id`: Unique identifier
  - `title`: Algorithm name
  - `description`: Short description
  - `link`: Route to the trainer page

---

## Example Card Rendering

```tsx
<Card key={algorithm.id}>
  <CardHeader>
    <CardTitle>{algorithm.title}</CardTitle>
    <CardDescription>{algorithm.description}</CardDescription>
  </CardHeader>
  <CardContent>
    <Button asChild>
      <Link to={algorithm.link}>Start</Link>
    </Button>
  </CardContent>
</Card>
```

---

## Styling

- Uses Tailwind CSS utility classes for layout and spacing.
- Responsive grid adapts to different screen sizes.

---

## Navigation

- Clicking the "Start" button on a card navigates the user to the selected algorithm's trainer page using React Router.

---

## Summary

The `HomePage` is the entry point for users, providing a clear and attractive way to access all algorithm trainers in the app.


# Documentation: `PagingTrainer.tsx`

## Inhaltsverzeichnis

1. [Einleitung](#einleitung)
2. [Komponentenstruktur](#komponentenstruktur)
3. [Modusauswahl (FIFO, NRU, ...)](#modusauswahl-fifo-nru-)
4. [Konfigurationspanel](#konfigurationspanel)
5. [Zugriffssequenzanzeige](#zugriffssequenzanzeige)
6. [Seitenauswahl (PageCard)](#seitenauswahl-pagecard)
7. [FIFO-Modus im Detail](#fifo-modus-im-detail)
8. [NRU-Modus im Detail](#nru-modus-im-detail)
9. [SuccessModal & Leaderboard](#successmodal--leaderboard)
10. [State-Management und Hooks](#state-management-und-hooks)
11. [Drag & Drop Verhalten](#drag--drop-verhalten)
12. [Fehlermeldungen und Validierung](#fehlermeldungen-und-validierung)
13. [Erweiterungsideen](#erweiterungsideen)

---

## Einleitung

Der Paging Trainer simuliert das Verhalten von Seitenersetzungsalgorithmen (z. B. FIFO und NRU) in Betriebssystemen. Er erlaubt es, interaktiv Seiten in Frames zu ziehen, Bits zu setzen (NRU), Schritte zu überprüfen und Fortschritte zu speichern.

Ziel ist ein didaktisches Tool mit Gamification-Ansatz: korrekte Lösungen, Scores, Zeitmessung und Leaderboard.

---

## Komponentenstruktur

* `MainLayout`: Wrapper mit Header, Zeitsteuerung
* `SuccessModal`: Modal nach erfolgreicher Lösung
* `Leaderboard`: Anzeige der Bestenliste
* `Card`, `CardHeader`, `CardContent`, `CardFooter`: ShadCN UI-Komponenten
* `PageCard`: Komponente für auswählbare Seiten (0–9)

---

## Modusauswahl (FIFO, NRU, ...)

```tsx
['FIFO', 'Second Chance', 'NRU', 'LRU'].map((m) => (...))
```

Beim Klick wird der entsprechende Zustand (`mode`) gesetzt. Nur bei aktivem Modus wird das Trainer-UI gerendert:

```tsx
{mode && <div className="layout-split">...</div>}
```

---

## Konfigurationspanel

Im linken Panel lässt sich konfigurieren:

* Anzahl der Frames (`frameCount`): Auswahl 3–6
* Zufällig generierte Zugriffssequenz (`accessSequence`)

---

## Zugriffssequenzanzeige

Darstellung als horizontale Liste:

* Für FIFO: aktueller Schritt ist `fifoStep`
* Für NRU: aktueller Schritt ist `step` (1-basiert)
* Anzeige mit Symbolen: `5W` (Seite 5, Write) oder `2R` (Seite 2, Read)

---

## Seitenauswahl (PageCard)

Komponente `PageCard`: zeigt Zahlen 0–9

* Drag-Source für das Ziehen auf Frame-Felder
* Klick entfernt die Seite aus dem Frame (durch Rücksetzen auf `null`)

---

## FIFO-Modus im Detail

### Tabelle:

* Pro Frame eine Zeile
* Zwei Spalten: Vorheriger Zustand (readonly) & aktueller Schritt (beschreibbar via Drop)

### Validierung:

* Button `✅ Überprüfen`: ruft `checkCurrentFifoStep()` auf
* Zeigt Feedback (korrekt/fehlerhaft)
* Button `➡️ Weiter`: nur aktiv, wenn vorheriger Schritt korrekt gelöst wurde

### Logik:

* Tabelle (`tableData`) ist ein Array von Arrays: `tableData[row][step]`
* Frame wird durch Drop mit Seitenzahl befüllt
* Falsche Eingaben werden über `errorTable[row][step]` rot markiert

---

## NRU-Modus im Detail

### Aufbau:

* Zwei Tabellen: Vorheriger Zustand (readonly) & Aktueller Zustand (editierbar)
* Pro Frame werden folgende Felder angezeigt: Seite, R-Bit, M-Bit, Klasse (0–3)

### Validierungslogik:

* Richtiges Setzen von R/M-Bits nach Zugriff
* Auswahl der Seite mit niedrigster Klasse zur Ersetzung
* R-Bits werden alle 4 Schritte zurückgesetzt

### Interaktion:

* R/M-Bits über Checkbox steuerbar (außer im ersten Schritt)
* Page-Zelle via Drop beschreibbar

### Navigation:

* Schritt zurück (`⬅️ Zurück`) immer möglich
* Schritt vor (`➡️ Weiter`) nur bei korrekter Eingabe

### Feedback:

* Erfolg (✅), Fehler (❌) oder Hinweise (⚠️)
* Anzeige unterhalb der Buttons

---

## SuccessModal & Leaderboard

### SuccessModal:

* Wird nach erfolgreicher Lösung von 10 Schritten angezeigt
* Zeigt: Zeit, Score, Token (zum Teilen)
* Benutzername kann eingegeben und Score gespeichert werden (`handleSaveScore`)

### Leaderboard:

* Am unteren Ende der Seite
* Immer sichtbar
* Holt sich Scores über Tabelle "paging"

---

## State-Management und Hooks

### Relevante States:

* `mode`, `frameCount`, `accessSequence`
* FIFO: `fifoStep`, `tableData`, `errorTable`, `fifoMessage`, `fifoStepCorrect`
* NRU: `step`, `currentFrames`, `userHistory`, `feedback`, `nruStepCorrect`
* `showSuccessModal`, `score`, `taskToken`, `leaderboardData`

### Zeitsteuerung:

* `elapsedTime` (gestartet bei Aufgabengenerierung)
* `timeNeeded` wird bei Erfolg gesetzt und in Modal angezeigt

---

## Drag & Drop Verhalten

* Seiten-Elemente sind draggable (PageCard)
* Frame-Zellen erlauben `onDrop`
* Inhalt wird mit `dataTransfer.getData("text/plain")` übergeben
* Beim Drop: Setzen der Seite im entsprechenden Frame-Feld
* Rücksetzen durch Klick

---

## Fehlermeldungen und Validierung

* Falsche Eingaben werden visuell hervorgehoben (z. B. rote Zelle)
* Textuelles Feedback mit Icons ✅, ❌, ⚠️
* Fortschritt blockiert, wenn aktuelle Eingabe nicht korrekt
* Validierung erfolgt durch spezifische Logik (z. B. `checkCurrentFifoStep`, `validateStep`)

---

## Erweiterungsideen

* Weitere Modi: LRU, Second Chance, Clock
* Erklärende Tooltips zu Klassen, Algorithmen, Frames
* Schrittweise Animationen zur Veranschaulichung
* Exportfunktion für Lösungen
* Benutzerkonten mit gespeicherten Ergebnissen
* Dark Mode, Barrierefreiheit, Mobile UI-Optimierung

---

## Fazit

Der Paging Trainer ist eine interaktive Lernkomponente zur Veranschaulichung von Seitenersetzungsstrategien. Die Kombination aus Drag & Drop, Validierung, Gamification und klarer UI macht ihn besonders geeignet für den didaktischen Einsatz an Hochschulen oder im Selbststudium.

# Documentation: `SchedulerTrainer.tsx`

## Inhaltsverzeichnis

- Einleitung
- Komponentenstruktur
- Hauptfunktionalitäten
- State-Management
- Algorithmus-Implementierung
- Benutzerinteraktion
- Validierung und Feedback
- Erfolgsanzeige und Leaderboard
- Zeitmanagement
- Erweiterungsideen
- Fazit

## Einleitung

Der Scheduler Trainer simuliert den Earliest Eligible Virtual Deadline First (EEVDF) Scheduling-Algorithmus, der in Betriebssystemen zur CPU-Zeitplanung verwendet wird.  
Die Komponente ermöglicht es Benutzern, interaktiv Scheduling-Entscheidungen zu treffen und diese auf Korrektheit überprüfen zu lassen.

## Komponentenstruktur

- MainLayout: Wrapper-Komponente mit Header und Timer  
- SuccessModal: Erfolgsmeldung nach Abschluss  
- Leaderboard: Bestenliste der Highscores  
- GanttChart: Visuelle Darstellung des Scheduling-Verlaufs  
- Card-Komponenten: UI-Elemente aus ShadCN  
- Modal: Dialog für Warnungen und Informationen  

## Hauptfunktionalitäten

### Task-Generierung

- Automatische Generierung von Tasks mit zufälligen Eigenschaften  
- Persistierung des aktuellen Zustands in URL-Parametern  

### Scheduling-Simulation

- Interaktive Auswahl des nächsten auszuführenden Tasks  
- Verwaltung von Task-Eigenschaften:
  - Lag  
  - Virtual Deadline  
  - Eligible-Status  
  - Runs Next-Status  

### Fortschrittsverfolgung

- Protokollierung der ausgeführten Schritte  
- Visualisierung im Gantt-Diagramm  

## State-Management

### Wichtige States

- tasks: Array der aktuellen Tasks  
- userOrder: Reihenfolge der vom Benutzer ausgewählten Tasks  
- elapsedTime: Vergangene Zeit in Sekunden  
- manualInputs: Benutzereingaben zu Task-Eigenschaften  
- stepHistory: Verlauf der ausgeführten Schritte  
- errorMessage: Aktuelle Fehlermeldung  

### Initialisierung

- Bei Start oder Token-Änderung wird der State aus der URL initialisiert  
- Bei ungültigem Token wird eine neue Aufgabe generiert  

## Algorithmus-Implementierung

### EEVDF-Logik

- Eligible Check: isTaskEligible() prüft, ob ein Task ausführbar ist  
- Task Selection: isTaskExecutable() bestimmt den korrekten nächsten Task  
- Value Validation: verifyTaskValues() prüft Lag und Virtual Deadline  
- Score Calculation: calculateScore() berechnet die Punktzahl basierend auf Zeit und Versuchen  

## Benutzerinteraktion

### Eingabefelder

- Numerische Eingaben für Lag und Virtual Deadline  
- Checkboxen für Eligible- und Runs Next-Status  

### Aktionen

- Zeitschritt prüfen: Validiert die aktuelle Auswahl  
- Eingaben zurücksetzen: Setzt alle Benutzereingaben zurück  
- Neue Aufgabe: Generiert eine neue Aufgabenstellung  

## Validierung und Feedback

### Fehlererkennung

- Falsche Task-Auswahl  
- Inkonsistente Werte für Lag oder Virtual Deadline  
- Falsche Eligible-Markierungen  

### Feedback-Mechanismen

- Visuelle Hervorhebung von Fehlern  
- Textuelle Fehlermeldungen mit Emoji-Icons  
- Fortschrittsanzeige (korrekte Schritte in Folge)  

## Erfolgsanzeige und Leaderboard

### SuccessModal

Wird nach 5 korrekten Schritten in Folge angezeigt und zeigt:

- Benötigte Zeit  
- Erreichte Punktzahl  
- Teilbaren Token  
- Ermöglicht das Speichern des Scores  

### Leaderboard

- Anzeige der Bestenliste  
- Automatische Aktualisierung bei neuen Einträgen  

## Zeitmanagement

### Timer-Funktionalität

- Läuft während der Aufgabenbearbeitung  
- Wird beim Erfolg angehalten  
- Formatierte Anzeige (MM:SS)  

## Erweiterungsideen

- Erweiterte Visualisierungen des Scheduling-Verlaufs  
- Detailliertere Erklärungen des Algorithmus  
- Mehrere Schwierigkeitsgrade  
- Schritt-für-Schritt-Anleitung für Anfänger  
- Exportfunktion für Lösungen  
- Dark Mode und verbesserte Barrierefreiheit  

## Fazit

Der Scheduler Trainer bietet eine interaktive Lernumgebung für das Verständnis des EEVDF-Scheduling-Algorithmus.  
Durch die Kombination aus theoretischem Hintergrund, praktischer Anwendung und Gamification-Elementen eignet sich die Komponente besonders für den Einsatz in der Lehre und zum Selbststudium.




# Documentation: `BankerTrainer.tsx`

## Table of Contents

1. [Introduction](#introduction)
2. [Component Structure](#component-structure)
3. [Task Generation and Initialization](#task-generation-and-initialization)
4. [User Interaction](#user-interaction)
5. [Validation and Feedback](#validation-and-feedback)
6. [Success Modal & Leaderboard](#success-modal--leaderboard)
7. [State Management](#state-management)
8. [Timer and Scoring](#timer-and-scoring)
9. [Extension Ideas](#extension-ideas)

10. [Algorithm Flow Diagram](#algorithm-flow-diagram)

---

## Introduction

The Banker Trainer simulates the Banker's Algorithm for resource allocation and deadlock avoidance in operating systems. Users interactively select processes to build a safe sequence or identify unsafe states, deepening their understanding of resource management and system safety.

---

## Algorithm Flow Diagram

To better understand the logic behind the Banker's Algorithm, you can view the flow diagram:

- [View Banker's Algorithm Flow Diagram](./Algorithm_Flow.png)

Clicking the link above will open the diagram that visually explains the decision process and steps of the algorithm as implemented in this project.

---

## Safe and Unsafe State Logic


The core of the Banker's Algorithm is to determine whether the system is in a **safe** or **unsafe** state. This is done by simulating the possible execution of all unfinished processes, given the current resource situation. The following logic and functions are used:

- **Available**: The current vector of available resources.
- **Max**: The maximum demand matrix for each process and resource.
- **Allocation**: The current allocation matrix for each process and resource.
- **Need**: The remaining resources each process may still request (`Need = Max - Allocation`).
- **Finished**: A boolean array indicating which processes have already completed (or been selected by the user).

### Functions Used in the App

To check for safe or unsafe states, the app uses the following functions from the business logic:

- `canAnyProcessProceedNow(allocation, max, available, finished)`: Checks if there is at least one unfinished process whose `Need` can be satisfied with the current `Available` resources. Returns `true` if such a process exists, otherwise `false`.
- `checkSafeSequencePartial(allocation, max, available, finished)`: Simulates the completion of all possible unfinished processes in order, given the current state, and returns `true` if a complete safe sequence exists from this point, otherwise `false`.

These functions are called with the current matrices and state arrays as parameters:
  - `allocation`: Current allocation matrix
  - `max`: Maximum demand matrix
  - `available`: Current available resources
  - `finished`: Boolean array of finished processes

### When is the Logic Triggered?

- **After each user selection**: The app checks if the selected process can proceed (using the `need` and `available` arrays) and updates the state accordingly.
- **When the user clicks the "Unsafe State" button**: The app first calls `canAnyProcessProceedNow` to check if any process can still run. If not, it then calls `checkSafeSequencePartial` to confirm that no safe sequence remains. If both checks confirm no process can proceed and no safe sequence exists, the system is declared unsafe.

### Step-by-step Logic

1. **For each unfinished process**, check if its `Need` for every resource is less than or equal to the current `Available` resources.
2. **If such a process exists**, it can safely finish:
    - Mark it as finished.
    - Add its allocated resources back to `Available` (simulating its completion and resource release).
    - Repeat the check for the next unfinished process.
3. **If no unfinished process can proceed** (i.e., for all unfinished processes, `Need > Available` for at least one resource), the system is in an **unsafe state**.
4. **If all processes can finish in some order**, the system is in a **safe state**.

This logic is implemented in the app using the `need`, `available`, and `finished` arrays. The check is performed both after each user selection and when the user claims an unsafe state. The algorithm simulates the possible orderings to see if a complete safe sequence exists or not.

**In summary:**
- If at least one unfinished process can proceed with the current available resources, the system may still be safe.
- If no unfinished process can proceed, the system is unsafe from the current state.

---

## Component Structure

- **MainLayout**: Page wrapper with header, timer, and reset/new task controls
- **SuccessModal**: Modal dialog shown after successful completion or correct unsafe state detection
- **Leaderboard**: Displays the highscore table for the "banker" algorithm
- **Card, CardHeader, CardContent, Table**: ShadCN UI components for matrix and resource display
- **Modal**: Dialog for invalid token warnings

---

## Task Generation and Initialization

- On page load or when a token is present in the URL, a new task is generated or loaded from the token
- Each task consists of:
  - Allocation matrix
  - Max matrix
  - Available resources vector
  - Need matrix (calculated)
  - Safety status (precomputed)
- The task is encoded as a token for sharing and reproducibility

---

## User Interaction

- Users select processes (rows) in the correct order to build a safe sequence
- Each selection updates the available resources and marks the process as finished
- If a process cannot proceed safely, the user can press the "Unsafe State" button to check if the system is in an unsafe state
- The current safe sequence is displayed and updated after each selection
- Feedback is shown for each action (correct/incorrect selection, already selected, etc.)

---

## Validation and Feedback

- The app checks if the selected process can proceed (need ≤ available)
- If all processes are selected in a safe order, the task is solved and the success modal appears
- If the user claims an unsafe state, the app checks if no further process can proceed and validates the claim
- Feedback messages are shown for each action, including errors and success

---

## Success Modal & Leaderboard

- After solving the task or correctly identifying an unsafe state, a modal displays:
  - Success message
  - Time needed
  - Score (based on time and attempts)
  - Task token (for sharing)
  - Option to save score with username
- The leaderboard for the "banker" table is always visible at the bottom of the page

---

## State Management

### Key States

- `task`: Current Banker task (matrices, available, etc.)
- `safeSequence`: Array of selected process IDs
- `available`: Current available resources
- `feedback`: Message and correctness for user actions
- `showSuccessModal`: Whether the success modal is open
- `showWarningModal`: Whether the invalid token modal is open
- `successMessage`, `timeNeeded`, `score`: Shown in the modal
- `startTime`, `elapsedTime`: Timer state
- `selectedRows`: Indices of selected processes
- `attempts`: Number of incorrect actions
- `finished`: Boolean array for finished processes

---

## Timer and Scoring

- Timer starts on task generation or load
- Elapsed time is displayed and used for scoring
- Score is calculated as: `100 - (0.5 × seconds) - (25 × wrong attempts)` (minimum 0)
- Time and score are shown in the success modal and leaderboard

---

## Extension Ideas

- Add step-by-step explanations for each selection
- Support for custom matrix sizes or resource types
- Visualization of the algorithm's internal state transitions
- More advanced deadlock scenarios or multi-resource types

---