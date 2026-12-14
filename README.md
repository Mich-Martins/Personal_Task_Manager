Personal Task Manager

A full-stack personal task management application built with Django REST Framework, React.js, and Supabase PostgreSQL.

The application helps users organise their daily activities by creating, editing, completing, deleting, searching, and sorting tasks.

Features

- Task Management: Create, edit, complete, and delete tasks.
- Task Priorities: Organise tasks by priority.
- Due Dates: Assign deadlines and identify overdue tasks.
- Dashboard: View task statistics, including total, completed, active, overdue, and upcoming tasks.
- Search: Find tasks quickly.
- Sorting: Organise tasks using available sorting options.
- Form Validation: Prevent invalid task submissions.
- Responsive Design: Access the application on desktop, tablet, and mobile devices.

Technology Stack

Backend

- Python
- Django
- Django REST Framework
- PostgreSQL

Frontend

- React.js
- Vite
- Tailwind CSS
- Lucide React

Database Hosting

- Supabase PostgreSQL

Project Structure

personal-task-manager/
│
├── backend/
│   ├── config/
│   ├── tasks/
│   ├── manage.py
│   └── ...
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md

Getting Started

Prerequisites

Install the following before running the application:

- Python
- Node.js and npm
- Git
- A Supabase account

1. Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL
cd personal-task-manager

Replace "YOUR_GITHUB_REPOSITORY_URL" with your actual repository URL.

2. Set up the backend

Open a terminal in the backend directory:

cd backend

Create and activate a virtual environment.

Windows PowerShell:

python -m venv venv
.\venv\Scripts\Activate.ps1

Install the backend dependencies:

pip install -r requirements.txt

Configure your environment variables in a local ".env" file using the variable names expected by your Django settings.

Connect your Supabase PostgreSQL database and apply migrations:

python manage.py migrate

Start the Django development server:

python manage.py runserver

Backend development address:

"http://127.0.0.1:8000/"

3. Set up the frontend

Open another terminal:

cd frontend

Install the frontend dependencies:

npm install

Start the React development server:

npm run dev

Open the local address displayed by Vite in your terminal.

API

The application uses Django REST Framework to manage task data.

Main task API endpoint:

/api/tasks/

The API supports the task management operations implemented by the application.

Database

Supabase provides the hosted PostgreSQL database used by the Django backend.

Database credentials and application secrets should be stored in environment variables and must never be committed to GitHub.

Project Objective

This project was developed as a practical learning exercise to strengthen my understanding of:

- Django models and REST APIs.
- React components and state management.
- CRUD operations.
- Frontend and backend integration.
- PostgreSQL database integration.
- Responsive web design.
- Git and GitHub version control.

Future Improvements

- User authentication and registration.
- Individual user task management.
- Task categories and labels.
- Production deployment.
- Additional dashboard analytics.

Author

Developed as a full-stack learning project using Django, React.js, and Supabase.
