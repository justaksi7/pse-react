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

![Banker's Algorithm Flow](Algorithm_Flow.png)


## Further Documentation

- See [`src/utils/bankerAlgorithm.ts`](react-trainer-pse/src/utils/bankerAlgorithm.ts) for Banker's Algorithm logic.
- See [`src/utils/memoryMappingAlgorithm.ts`](react-trainer-pse/src/utils/memoryMappingAlgorithm.ts) for Memory Mapping logic.
- See [`docker-compose.yml`](react-trainer-pse/docker-compose.yml) for database setup.
- See [`nginx.conf`](react-trainer-pse/nginx.conf) for web server configuration.

## How to Implement a New Algorithm Task

This section explains, step by step, how to add a new algorithm trainer to the project.  
It covers where to put your logic, how to structure your page, and how to use reusable components and explanations.

### 1. Define the Algorithm Logic

- **Create a generator and validator:**  
  In the `src/utils/` folder, add a new file for your algorithm (e.g., `myAlgorithm.ts`).
  - The **generator** creates random or parameterized tasks for the user to solve.
  - The **validator** checks if the user’s solution is correct.
- Keeping logic in `utils` makes it reusable and easy to test.

### 2. Create the Algorithm Page

- In `src/pages/`, create a new page component for your algorithm (e.g., `MyAlgorithmTrainer.tsx`).
- **Plan your page structure:**
  - **Identify the main components** you will need (e.g., tables, forms, input fields, feedback messages, modals).
  - **Decide what state variables** you need to manage (e.g., the current task, user input, feedback, timer, modals).
  - **Example states:**  
    - The generated task (from your generator)
    - User input (e.g., answers, selections)
    - Feedback (correct/incorrect, messages)
    - Timer (start time, elapsed time)
    - Modal visibility (for success, warnings, etc.)
- **Use the `MainLayout` component** to wrap your page content:
  - `MainLayout` provides a consistent layout, timer, "New Task" and "Reset Task" buttons, and the header area.
  - It also manages the display of explanations (see below).
- **Implement your page logic:**
  - Use the generator to create new tasks and initialize state.
  - Use the validator to check user input and provide feedback.
  - Handle user interactions (e.g., input changes, button clicks).
  - Show feedback and modals as needed.
- **Example structure (pseudo-code):**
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
- **Tip:**  
  Look at [`BankerTrainer.tsx`](src/pages/BankerTrainer.tsx) and [`MemoryMappingTrainer.tsx`](src/pages/MemoryMappingTrainer.tsx) for concrete examples of how to structure your page, manage state, and handle user interactions.

### 3. Add Markdown Explanation

- Write a clear explanation of your algorithm in a markdown file (e.g., `public/myalgorithm.md`).
- This file should help users understand the algorithm and how to solve the tasks.
- The explanation is shown in the UI when the user clicks the "Show explanation" button in the header (provided by `MainLayout`).

### 4. Update Navigation and Constants

- Add your new algorithm to the `algorithms` array in [`src/utils/constants.ts`](src/utils/constants.ts).
  - This makes it appear on the homepage and allows users to select it.
- Update the routing in `src/App.tsx` to include your new page.

### 5. Test Your Trainer

- Start the development server and test your new trainer.
- Make sure:
  - Tasks are generated and validated correctly.
  - The timer, reset, and new task buttons work.
  - The markdown explanation displays as expected.

---

**Why use MainLayout?**

- `MainLayout` is a reusable component that ensures all trainers have a consistent structure.
- It provides:
  - A header with the timer and action buttons.
  - The "Show explanation" feature, which loads the relevant markdown file from `public/`.
  - A footer for branding and copyright.
- By using `MainLayout`, you avoid duplicating code and make it easy to update the UI for all trainers at once.

---

**Summary:**  
To add a new algorithm task:
1. Implement the generator and validator in `src/utils/`.
2. Create a new page in `src/pages/` using `MainLayout`.
3. Write a markdown explanation in `public/`.
4. Update the algorithm list and routing.
5. Test everything for a smooth user experience.

This approach keeps your code organized, maintainable, and user-friendly.




