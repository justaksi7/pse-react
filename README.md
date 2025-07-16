# PSE React Trainer

A web-based trainer for practicing operating system algorithms such as Banker's Algorithm and Memory Mapping. Built with React, TypeScript, Vite, Drizzle ORM, PostgreSQL, TailwindCSS, and Nginx.

---

**Note:**  
For a detailed project report (design decisions, technology rationale, result log, extension guide, setup instructions), see [Projektdokumentation.md](./Projektdokumentation.md).

---

## Features

- Interactive trainers for Banker's Algorithm and Memory Mapping
- Explanations and markdown-based help for each algorithm
- Token-based task sharing and reproducibility
- Modern UI with TailwindCSS
- PostgreSQL database integration via Drizzle ORM
- Dockerized database setup for easy development

## Technologies Used

- **React**: UI framework for building interactive web apps
- **TypeScript**: Type-safe JavaScript for robust development
- **Vite**: Fast build tool and dev server
- **TailwindCSS**: Utility-first CSS framework
- **Drizzle ORM**: Type-safe database access for PostgreSQL
- **PostgreSQL**: Relational database for storing user data and results
- **Nginx**: Web server for static file serving and SPA routing
- **Docker**: For running the PostgreSQL database locally

## Project Structure

```
react-trainer-pse/
  ├── src/
  │   ├── assets/           # Static assets and styles (images, CSS)
  │   ├── components/       # Reusable React components (Leaderboard, Modal, etc.)
  │   ├── config/           # Tailwind, Drizzle, and environment configs
  │   ├── hooks/            # Custom React hooks (e.g., data fetching)
  │   ├── layouts/          # Main layout wrappers (MainLayout)
  │   ├── pages/            # Page components (BankerTrainer, MemoryMappingTrainer, etc.)
  │   ├── trainer-business-logic/            # Algorithm logic and helpers (bankerAlgorithm, constants, etc.)
  ├── public/               # Static files and markdown explanations (bankers.md, mapping.md)

database-api/  
  ├── drizzle/              # Database migrations
  ├── database-api/
  │   ├── src/
  │   │   ├── config/       # Drizzle config
  │   │   ├── database/     # Drizzle ORM schema and db config
  │   │   │   ├── schema/   # Table schemas (banker, memory, scheduler etc.)
  │   │   └── index.ts      # Express API entry point
  │   ├── docker-compose.yml
  │   └── package.json
  ├── docker-compose.yml    # PostgreSQL setup (root-level for convenience)
  ├── nginx.conf            # Nginx config for SPA routing
  ├── package.json          # Project dependencies and scripts

```

- The structure separates backend (`database-api/`) and frontend (`react-trainer-pse/`) code.
- All algorithm logic, trainers, and UI components are modular and easy to extend.
- Markdown files in `public/` provide explanations for each algorithm, loaded dynamically in the UI.
- Database migrations and schema live in `drizzle/` and `database-api/src/database/schema/`.
- The root contains (README.md) documentation.
- **Note:** The project connects to a central PostgreSQL database hosted by Hochschule Darmstadt. You must be on the Hochschule network or connected via VPN (e.g., WireGuard) to access the database. The `docker-compose.yml` file is not required and should not be used unless you are explicitly running a local test database.

## Getting Started

1. **Install dependencies for the frontend:**
   ```sh
   cd react-trainer-pse
   npm install
   ```
2. **Connect to the Hochschule network:**
   - Make sure you are either on campus or connected to the Hochschule Darmstadt VPN (e.g., using WireGuard) so your backend can reach the central database server.
3. **Start the backend API using Docker Compose:**
   ```sh
   cd database-api
   docker compose up --build
   ```
   - This will build and start the backend API in a Docker container.
   - The API will be available at [http://localhost:3001](http://localhost:3001).
4. **Start the frontend development server:**
   ```sh
   cd react-trainer-pse
   npm run dev
   ```
5. **Open [http://localhost:5173](http://localhost:5173) in your browser.**

### Alternative: Using Docker for Complete Setup

The project includes a Docker setup that runs both backend and frontend together:

1. **Build the React application:**
   ```sh
   cd react-trainer-pse
   npm run build
   ```
2. **Start both backend and frontend with Docker Compose:**
   ```sh
   cd react-trainer-pse
   docker compose up
   ```
3. **Open [http://localhost](http://localhost) in your browser.**

> **Note:** You must run `npm run build` before starting the Docker containers, as the frontend container serves the pre-built static files.

> **Note:**  
> The backend container connects to the central PostgreSQL database. You must be on the Hochschule network or VPN for this to work.

## How to Implement a New Algorithm Task (Quick Guide)

1. **Backend:**
   - Create a new schema in `src/database/schema/` and import it in the relevant files.
   - Add the schema to the `tableMap` in `src/index.ts`.
2. **Frontend:**
   - Create a new trainer component in `src/pages/`.
   - Integrate the Leaderboard component:
     ```tsx
     <Leaderboard table="newSchema" reloadTrigger={reload} />
     ```
   - Adjust scoring and saving as needed.
3. **Explanation:**
   - Write a markdown explanation in `public/`.

**For a very detailed step-by-step guide, see [Projektdokumentation.md](./Projektdokumentation.md).**

---

## Algorithm Flow

The following diagram illustrates the flow of the Banker's Algorithm as implemented in this project:

![Banker's Algorithm Flow](Algorithm_Flow.png)

---

## Further Documentation

- See [`Projektdokumentation.md`](./Projektdokumentation.md) for all design decisions, technology rationale, result logs, and extension guides.
- See [`src/trainer-business-logic/bankerAlgorithm.ts`](react-trainer-pse/src/trainer-business-logic/bankerAlgorithm.ts) for Banker's Algorithm logic.
- See [`src/trainer-business-logic/memoryMappingAlgorithm.ts`](react-trainer-pse/src/trainer-business-logic/memoryMappingAlgorithm.ts) for Memory Mapping logic.
- See [`docker-compose.yml`](react-trainer-pse/docker-compose.yml) for the database setup.
- See [`nginx.conf`](react-trainer-pse/nginx.conf) for web server configuration.

---

**Summary:**
- README.md = Quickstart, overview, onboarding, references
- Projektdokumentation.md = Detailed, formal documentation for study and extension




