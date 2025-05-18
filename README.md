# PSE React Trainer

A web-based trainer for practicing operating system algorithms such as Banker's Algorithm and Memory Mapping. Built with React, TypeScript, Vite, Drizzle ORM, PostgreSQL, TailwindCSS, and Nginx.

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
  │   ├── assets/           # Static assets and styles
  │   ├── components/       # Reusable React components
  │   ├── layouts/          # Main layout wrappers
  │   ├── pages/            # Page components (BankerTrainer, MemoryMappingTrainer, etc.)
  │   ├── utils/            # Algorithm logic and helpers
  │   ├── database/         # Drizzle ORM schema and db config
  │   └── config/           # Tailwind, Drizzle, and env configs
  ├── public/               # Static files and markdown explanations
  ├── drizzle/              # Database migrations
  ├── docker-compose.yml    # PostgreSQL setup
  ├── nginx.conf            # Nginx config for SPA routing
  ├── package.json          # Project dependencies and scripts
  └── README.md             # Project documentation
```

## Project Structure: First Draft

Below is the initial draft of our project structure, which helped us plan the folder organization and responsibilities:

![Initial Structure](Drawing__1_.jpeg)

**Lessons learned:**  
- We started with a clear separation of assets, components, layouts, and pages.
- During implementation, we refined the structure to better support scalability and maintainability.
- Some folder names and responsibilities were adjusted (e.g., adding `utils/` for algorithm logic).

## Getting Started

1. **Install dependencies:**
   ```sh
   npm install
   ```

2. **Start PostgreSQL with Docker:**
   ```sh
   docker-compose up -d
   ```

3. **Run database migrations:**
   ```sh
   npm run db:migrate
   ```

4. **Start the development server:**
   ```sh
   npm run dev
   ```

5. **Open [http://localhost:5173](http://localhost:5173) in your browser.**

## Design Decisions

- We iterated on the folder structure after our first draft (see above).
- **Vite** was chosen for fast development and HMR.
- **Drizzle ORM** provides type-safe database access and easy migrations.
- **Nginx** is used for static file serving and SPA fallback routing in production.
- **Markdown files** in `/public` provide algorithm explanations, loaded dynamically in the UI.

## Algorithm Flow

The following diagram illustrates the flow of the Banker's Algorithm as implemented in this project:

![Banker's Algorithm Flow](image.png)


## Further Documentation

- See [`src/utils/bankerAlgorithm.ts`](react-trainer-pse/src/utils/bankerAlgorithm.ts) for Banker's Algorithm logic.
- See [`src/utils/memoryMappingAlgorithm.ts`](react-trainer-pse/src/utils/memoryMappingAlgorithm.ts) for Memory Mapping logic.
- See [`docker-compose.yml`](react-trainer-pse/docker-compose.yml) for database setup.
- See [`nginx.conf`](react-trainer-pse/nginx.conf) for web server configuration.




