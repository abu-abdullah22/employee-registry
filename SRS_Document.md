# SRS Document — Employee & Family Registry

## 1. System Scope

### 1.1 What the System Does
- **Employee Profile Management**: CRUD operations for employee records (Name, NID, Phone, Department, Basic Salary).
- **Family Data Management**: Add/edit Spouse (1:1) and Children (1:N) linked to each employee.
- **Global Search**: Single input field that filters employees by Name, NID, or Department (case-insensitive).
- **PDF Export**:
  - **Table View**: Exports the currently filtered employee list as a styled PDF.
  - **Individual CV**: Exports a single employee's profile + family details as a PDF summary.
- **Role-Based Access Control**:
  - **Viewer**: Read-only access to employee data and PDF exports.
  - **Admin**: Full Create, Update, Delete access in addition to Viewer capabilities.

### 1.2 What the System Does NOT Do
- Does not manage payroll, leave, attendance, or advanced HR workflows.
- Does not support user registration — credentials are pre-defined (Basic Auth with static users).
- Does not provide multi-tenancy or organization-level separation.
- Does not support file uploads (e.g., profile photos, documents).
- Does not send email notifications or generate automated reports on a schedule.

---

## 2. Entity Relationship Diagram (ERD)

```
┌─────────────────────────────────┐
│           Employee              │
├─────────────────────────────────┤
│ Id          (PK, int)           │
│ Name        (string, 100)       │
│ NID         (string, 17, UNIQUE)│
│ Phone       (string, 15)        │
│ Department  (string, 50)        │
│ BasicSalary (decimal 18,2)      │
└──────────┬───────────┬──────────┘
           │ 1:1       │ 1:N
           ▼           ▼
┌──────────────────┐  ┌──────────────────┐
│     Spouse       │  │     Child        │
├──────────────────┤  ├──────────────────┤
│ Id   (PK, int)   │  │ Id   (PK, int)   │
│ Name (string,100)│  │ Name (string,100)│
│ NID  (string, 17,│  │ DateOfBirth (date)│
│       UNIQUE)    │  │ EmployeeId (FK)  │
│ EmployeeId (FK)  │  └──────────────────┘
└──────────────────┘
```

**Relationships:**
- `Employee` ↔ `Spouse`: One-to-One (an employee has at most one spouse). Cascade delete.
- `Employee` ↔ `Child`: One-to-Many (an employee can have zero or more children). Cascade delete.

---

## 3. Edge Cases & Handling

| Scenario | Handling |
|---|---|
| **Duplicate NID (Employee)** | DB has a unique index on `Employee.NID`. API returns `409 Conflict` with a clear error message. |
| **Duplicate NID (Spouse)** | DB has a unique index on `Spouse.NID`. API checks before insert and returns `409 Conflict`. |
| **Invalid Phone Number** | FluentValidation rejects any phone not matching `^(\+880\|01)\d{9}$`. Returns `400 Bad Request` with field-level errors. |
| **Invalid NID Length** | FluentValidation enforces exactly 10 or 17 digits (`^\d{10}$` or `^\d{17}$`). |
| **Employee without Spouse** | Spouse is optional — `null` is accepted. The detail view shows "No spouse information recorded." |
| **Employee without Children** | Children array can be empty. The detail view shows "No children recorded." |
| **Child DoB in the future** | Validation rejects dates >= current UTC date. |
| **Deleting Employee with Family** | Cascade delete removes associated Spouse and Children automatically (EF Core `DeleteBehavior.Cascade`). |
| **Viewer trying to Create/Edit/Delete** | API returns `403 Forbidden`. Frontend hides action buttons for Viewer role. |
| **Invalid/Missing Auth Header** | API returns `401 Unauthorized`. Frontend redirects to login page. |
| **Empty Search** | Returns all employees (no filter applied). |
| **Search with special characters** | Case-insensitive `LIKE` via EF Core `.Contains()` on lowercased strings. |

---

## 4. Assumptions

1. **Single Spouse**: An employee can have at most one spouse at a time.
2. **No age restriction**: There is no minimum or maximum age enforced for employees or spouses.
3. **Static Departments**: The departments (Engineering, Finance, HR, Marketing, Administration) are pre-defined in the frontend dropdown. No dynamic department management.
4. **Static Auth Credentials**: The system uses hardcoded Basic Auth credentials:
   - `admin` / `admin123` → Admin role
   - `viewer` / `viewer123` → Viewer role
5. **Salary in BDT**: All salary values are assumed to be in Bangladeshi Taka (৳).
6. **NID Format**: Bangladesh NID is either 10 digits (old) or 17 digits (new/smart NID). Only digits are accepted.
7. **Phone Format**: Must start with `+880` (international) or `01` (local), followed by exactly 9 digits.
8. **Seed Data**: The database is automatically seeded with 10 sample employees on first run if the database is empty.
9. **Single Timezone**: No timezone handling — dates are stored as-is.
10. **No Pagination**: The employee list loads all matching records. Suitable for the expected data scale (~hundreds of employees).

---

## 5. Technology Stack

| Layer | Technology |
|---|---|
| Backend | .NET 8, ASP.NET Core Web API |
| Database | PostgreSQL 15 (via Docker) |
| ORM | Entity Framework Core 8 + Npgsql |
| Validation | FluentValidation 11 |
| PDF Generation | QuestPDF (Community License) |
| Frontend | React 18, TypeScript, Vite 5 |
| Styling | Tailwind CSS 3 |
| HTTP Client | Axios |
| Auth | HTTP Basic Authentication |
