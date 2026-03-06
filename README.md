# Employee & Family Registry

A full-stack Employee Management System built for the Bangladesh context, featuring employee profile management, family data tracking, global search, PDF exports, and role-based access control.

## Tech Stack

- **Backend**: .NET 8, ASP.NET Core Web API, Entity Framework Core, FluentValidation, QuestPDF
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Database**: PostgreSQL 15 (Docker)
- **Auth**: HTTP Basic Authentication (Admin & Viewer roles)

## Prerequisites

- [Docker & Docker Compose](https://docs.docker.com/get-docker/)
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)

## Getting Started

### 1. Database Setup (Local PostgreSQL)

Ensure you have a local instance of **PostgreSQL** running.
This project uses the following connection configuration by default:
- **Host**: `localhost`
- **Port**: `5432` 
- **User**: `postgres`
- **Password**: `postgres`
- **Database**: `EmployeeRegistryDb`

*If your local PostgreSQL uses a different port or password, please update the `DefaultConnection` string in `EmployeeRegistry.API/appsettings.json` before running.*

### 2. Run Migrations & Backend

Open a terminal and run these commands to set up the DB and start the API:

```bash
cd EmployeeRegistry.API

# Restore packages
dotnet restore

# Run EF Core Migrations
# (This ensures the database is created and up to date)
dotnet ef database update

# Run the API (seeds 10 initial employees automatically)
dotnet run
```

The API will start at **http://localhost:5144**.
Swagger UI is available at **http://localhost:5144/swagger**.

### 3. Run Frontend

Open a **new/separate terminal** and run:

```bash
cd EmployeeRegistry.UI

# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend runs at **http://localhost:5173**.

## Default Credentials

| Username | Password | Role | Access |
|----------|----------|------|--------|
| `admin` | `admin123` | Admin | Full CRUD access |
| `viewer` | `viewer123` | Viewer | Read-only access |

## Features

- ✅ Employee CRUD (Name, NID, Phone, Department, Salary)
- ✅ Spouse management (One-to-One relationship)
- ✅ Children management (One-to-Many relationship)
- ✅ Global search (Name, NID, Department — case-insensitive, debounced)
- ✅ PDF Export: Filtered employee list table
- ✅ PDF Export: Individual employee CV with family details
- ✅ Role-based access control (Admin vs Viewer)
- ✅ FluentValidation (NID format, BD phone format)
- ✅ Auto database migration and seeding (10 Bangladeshi employees)

## Project Structure

```
EmployeeRegistry/
├── docker-compose.yml
├── SRS_Document.md
├── EmployeeRegistry.API/          # .NET Web API
│   ├── Auth/                      # Basic Auth handler
│   ├── Controllers/               # API endpoints
│   ├── Data/                      # EF Core DbContext
│   ├── DTOs/                      # Data transfer objects
│   ├── Models/                    # Entity models
│   ├── Services/                  # PDF generation, DB seeder
│   └── Validators/                # FluentValidation rules
└── EmployeeRegistry.UI/           # React Frontend
    └── src/
        ├── components/            # Layout
        └── pages/                 # Login, List, Detail, Form
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/employees?search=` | Any | List/search employees |
| GET | `/api/employees/{id}` | Any | Get employee detail |
| POST | `/api/employees` | Admin | Create employee |
| PUT | `/api/employees/{id}` | Admin | Update employee |
| DELETE | `/api/employees/{id}` | Admin | Delete employee |
| GET | `/api/employees/export-list?search=` | Any | Download filtered list PDF |
| GET | `/api/employees/{id}/export-cv` | Any | Download employee CV PDF |
