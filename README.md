# Todoist Clone - Full-Stack Task Manager

A simplified full-stack clone of **Todoist** built using React, Tailwind CSS v4, and Supabase. The project features a premium, responsive user interface inspired directly by [app.todoist.com](https://app.todoist.com/).

It implements a **smart fallback architecture** that runs fully locally using `localStorage` out-of-the-box, allowing instant testing without database configuration, while providing a connection panel to link a real Supabase database.

---

## ✨ Features

- **Task Operations**: Create, edit, and delete tasks. Configure title, description, priority (1-4), due date, project category, and custom labels.
- **Priority Checklist**: Circle checkbox rings color-coded by priority (Priority 1: Red, Priority 2: Orange, Priority 3: Blue, Priority 4: Grey). Completed tasks are marked with cross-through styling and log completion times.
- **Inbox View**: Standard bucket for general tasks, containing a custom SVG empty state ("Capture now, plan later").
- **Today View**: Lists items due today. Displays active task counts and includes the reference "Connect calendar" banner.
- **Upcoming View**: A rolling weekly calendar planner displaying 7 days of the current week (active day highlighted in red) with chronological grouped day lists and individual quick-add.
- **Filters & Labels View**: Organize tasks by Priority 1, Assigned to me, or custom labels. Select items to view matching active tasks in an interactive task panel.
- **Reporting View**: Displays productivity stats cards (Daily Goal tracker with progress bar, Total Accomplished count) and a chronological list of completed tasks grouped by day with relative completion times (e.g. "3 minutes ago"). Features a **Remove History** button to clear the logs.
- **Live Search**: Top search bar filters active tasks matching keywords instantly.
- **Responsive Layout**: Fluid flex grid layout with collapsible sidebar for mobile screens.

---

## 🏗️ Architecture Overview

The codebase is organized as follows:

```
todoist-clone/
├── src/
│   ├── components/            # Reusable UI components & modals
│   │   ├── Sidebar.jsx        # Navigation pane, search, project list, and DB status
│   │   ├── TaskItem.jsx       # Custom checkbox render, task labels, due date status, and action buttons
│   │   ├── TaskModal.jsx      # Dialog to create/edit tasks with all options
│   │   ├── ProjectModal.jsx   # Dialog to create custom projects
│   │   └── SupabaseConfigModal.jsx # Panel to input credentials and copy setup SQL scripts
│   ├── views/                 # Single page application views
│   │   ├── InboxView.jsx      # Handles Inbox bucket and empty states
│   │   ├── TodayView.jsx      # Filters and displays tasks due today
│   │   ├── UpcomingView.jsx   # Timeline schedule planner
│   │   ├── FiltersLabelsView.jsx # Expands filters/labels to show active items
│   │   └── ReportingView.jsx  # Productivity analytics & completion history logs
│   ├── lib/
│   │   └── database.js        # Unified database client (transparently routes queries to LocalStorage or Supabase)
│   ├── App.jsx                # Coordinator: maintains state and manages navigation routes
│   ├── index.css              # Stylesheet: builds Tailwind CSS v4 variables and custom scrollbars
│   └── main.jsx               # App entrypoint
├── index.html                 # HTML shell with meta tags and typography preloading
└── vite.config.js             # Vite configuration using the @tailwindcss/vite plugin
```

### Smart DB Synchronization Layer (`lib/database.js`)
Rather than calling Supabase client libraries directly inside React components, all data operations are channeled through a unified `databaseService` interface.

1. On mount, it checks for active Supabase credentials (saved either in the `.env` file or in browser `localStorage`).
2. If credentials exist, it connects to your **Supabase** cloud instance using `@supabase/supabase-js`.
3. If no credentials exist, it falls back to a **localStorage simulation layer** pre-seeded with high-fidelity mock tasks, projects, and labels. This allows immediate user interaction.

---

## 🚀 Setup & Installation

### Prerequisiets
Ensure you have [Node.js](https://nodejs.org/) installed (version 18+ recommended).

### 1. Clone the Code and Install Dependencies
Navigate to the project directory and run:
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser. The application will start in **LocalStorage Mode** by default, allowing you to test all features instantly.

---

## 🔌 Connecting to Supabase (Cloud Database)

To persist your tasks and projects to a real cloud database:

### 1. Initialize Database Tables
Create a new project on your [Supabase Dashboard](https://supabase.com/). Go to the **SQL Editor** tab and execute the following SQL script to create your tables and enable public row-level access:

```sql
-- 1. Create Projects Table
create table projects (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  color text,
  created_at timestamp with time zone default now()
);

-- 2. Create Tasks Table
create table tasks (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  is_completed boolean default false,
  priority integer default 4,
  due_date date,
  project_id uuid references projects(id) on delete set null,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- 3. Create Labels Table
create table labels (
  id uuid default gen_random_uuid() primary key,
  name text not null unique,
  color text,
  created_at timestamp with time zone default now()
);

-- 4. Create Task Labels Junction Table
create table task_labels (
  task_id uuid references tasks(id) on delete cascade,
  label_id uuid references labels(id) on delete cascade,
  primary key (task_id, label_id)
);

-- Enable RLS
alter table projects enable row level security;
alter table tasks enable row level security;
alter table labels enable row level security;
alter table task_labels enable row level security;

-- Configure RLS Public Policies
create policy "Public Access Projects" on projects for all using (true) with check (true);
create policy "Public Access Tasks" on tasks for all using (true) with check (true);
create policy "Public Access Labels" on labels for all using (true) with check (true);
create policy "Public Access Task Labels" on task_labels for all using (true) with check (true);
```

### 2. Connect the Database in the UI
1. Click the **LocalStorage Mode / Supabase** connection status pill in the top-right header (or the **DB Connection** status button in the bottom-left sidebar).
2. Enter your project's **Supabase API URL** and **Anon Key** (found under Project Settings -> API on your Supabase dashboard).
3. Click **Save and Connect**. The page will reload and instantly start syncing to the cloud!

*Alternatively, you can save these variables in a `.env` file in the project root:*
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```
