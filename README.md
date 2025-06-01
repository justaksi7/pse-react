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
  │   ├── utils/            # Algorithm logic and helpers (bankerAlgorithm, constants, etc.)
  ├── public/               # Static files and markdown explanations (bankers.md, mapping.md)
  ├── drizzle/              # Database migrations
  ├── database-api/
  │   ├── src/
  │   │   ├── config/       # Drizzle config
  │   │   ├── database/     # Drizzle ORM schema and db config
  │   │   │   ├── schema/   # Table schemas (banker, memory, scheduler)
  │   │   └── index.ts      # Express API entry point
  │   ├── docker-compose.yml
  │   └── package.json
  ├── docker-compose.yml    # PostgreSQL setup (root-level for convenience)
  ├── nginx.conf            # Nginx config for SPA routing
  ├── package.json          # Project dependencies and scripts
  ├── README.md             # Project documentation (quickstart, overview)
  └── Projektdokumentation.md # Detailed project and design documentation
```

- The structure separates backend (`database-api/`) and frontend (`react-trainer-pse/`) code.
- All algorithm logic, trainers, and UI components are modular and easy to extend.
- Markdown files in `public/` provide explanations for each algorithm, loaded dynamically in the UI.
- Database migrations and schema live in `drizzle/` and `database-api/src/database/schema/`.
- The root contains both quickstart (README.md) and detailed (Projektdokumentation.md) documentation.
- **Note:** The project connects to a central PostgreSQL database hosted by Hochschule Darmstadt. You must be on the Hochschule network or connected via VPN (e.g., WireGuard) to access the database. The `docker-compose.yml` file is not required and should not be used unless you are explicitly running a local test database.

## Getting Started

1. **Install dependencies:**
   ```sh
   npm install
   ```
2. **Connect to the Hochschule network:**
   - Make sure you are either on campus or connected to the Hochschule Darmstadt VPN (e.g., using WireGuard) so your backend can reach the central database server.
3. **Configure your database connection:**
   - Ensure your backend (`database-api`) is configured to connect to the central PostgreSQL database. Update the connection string in `src/database/index.ts` if needed.
4. **Run database migrations:**
   ```sh
   npm run db:migrate
   ```
5. **Start the development server:**
   ```sh
   npm run dev
   ```
6. **Open [http://localhost:5173](http://localhost:5173) in your browser.**

## How to Implement a New Algorithm Task (Kurzfassung)

1. **Backend:**
   - Lege ein neues Schema in `src/database/schema/` an und importiere es in die relevanten Dateien.
   - Füge das Schema dem `tableMap` in `src/index.ts` hinzu.
2. **Frontend:**
   - Erstelle eine neue Trainer-Komponente in `src/pages/`.
   - Binde die Leaderboard-Komponente ein:
     ```tsx
     <Leaderboard table="neueschema" reloadTrigger={reload} />
     ```
   - Passe das Scoring und die Speicherung an.
3. **Erklärung:**
   - Schreibe eine Markdown-Erklärung in `public/`.

**Für eine sehr detaillierte Schritt-für-Schritt-Anleitung siehe [Projektdokumentation.md](./Projektdokumentation.md).**

---

## Algorithm Flow

The following diagram illustrates the flow of the Banker's Algorithm as implemented in this project:

![Banker's Algorithm Flow](Algorithm_Flow.png)

---

## Further Documentation

- Siehe [`Projektdokumentation.md`](./Projektdokumentation.md) für alle Designentscheidungen, Technologiebegründungen, Ergebnisprotokolle und Erweiterungsanleitungen.
- Siehe [`src/utils/bankerAlgorithm.ts`](react-trainer-pse/src/utils/bankerAlgorithm.ts) für Banker's Algorithmus-Logik.
- Siehe [`src/utils/memoryMappingAlgorithm.ts`](react-trainer-pse/src/utils/memoryMappingAlgorithm.ts) für Memory Mapping.
- Siehe [`docker-compose.yml`](react-trainer-pse/docker-compose.yml) für das Datenbank-Setup.
- Siehe [`nginx.conf`](react-trainer-pse/nginx.conf) für die Webserver-Konfiguration.

---

**Summary:**
- README.md = Quickstart, Überblick, Einstieg, Verweise
- Projektdokumentation.md = Ausführliche, formale Dokumentation für Studium und Erweiterung




