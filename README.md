# RP Musanze Final Year Project Portal

A complete Node.js web application for the RP Musanze College Final Year Project (FYP) Portal practical work. It uses **Express**, **EJS**, **Sequelize**, and **MySQL2**, with a browser-based client and a separate versioned JSON API.

The interface uses a restrained palette built around `#875EFF`, white, and black. It avoids gradient-heavy dashboards, glass effects, chat-style AI UI patterns, and decorative clutter. The visual direction is editorial and academic: clear typography, simple lines, quiet violet accents, and readable project records.

## 1. What the application does

### Student
- Register with a college registration number, personal details, study option, email, phone number, and password.
- Sign in with a registration number **or email address**.
- Search the approved-project library by project title, problem, proposed solution, or abstract.
- Create a project proposal as a draft.
- Update or delete a proposal until it is approved or completed.
- Submit a proposal to the program team for review.
- Attach a dissertation PDF and a source-code ZIP archive (up to 15 MB each).
- View its review status, program feedback, assigned supervisor, and project discussion.
- Exchange messages with the assigned supervisor and program team.

### Program staff
- Review all proposals in one workspace.
- Create supervisor accounts.
- Assign a supervisor to a proposal.
- Move a proposal through review, approval, revision, and completion statuses.
- Add feedback that is visible to the student.

### Supervisor
- Sign in using an account created by program staff.
- View the project assigned to them.
- Read the proposal and supporting files.
- Exchange project messages with the student and program team.

### Project lifecycle

`DRAFT → SUBMITTED → UNDER_REVIEW → ASSIGNED → APPROVED → COMPLETED`

A program user can also mark a proposal `REJECTED` when revisions are required. Students can edit and resubmit proposals before approval. Approved and completed records are locked for student edits and deletion.

## 2. Requirements

- Node.js 22 or newer (use a supported LTS release).
- MySQL 8.x or a compatible MySQL server.
- npm.
- A browser.

## 3. Installation (Windows)

1. Install and start MySQL using MySQL Server, XAMPP, or WAMP.
2. Create the database:

   ```sql
   CREATE DATABASE FYP CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

   Alternatively, import `database/schema.sql` using phpMyAdmin or the MySQL client. The application can also create the tables itself on first start.

3. Open this project folder in VS Code or a terminal.
4. Install the project dependencies:

   ```bash
   npm install
   ```

5. Copy `.env.example` to `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

   On Command Prompt, use:

   ```cmd
   copy .env.example .env
   ```

6. Open `.env` and set your MySQL credentials. For example:

   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=FYP
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   ```

   Replace `SESSION_SECRET` with a long, random value. Also change the initial program account password before using the application outside a local demonstration.

7. Start the application:

   ```bash
   npm run dev
   ```

   Or use `npm start` without auto-reload.

8. Open [http://localhost:3000](http://localhost:3000).

On its first successful start, the application creates the Sequelize tables, adds example study options and departments, and creates the first program account if no program account exists.

During local development (`NODE_ENV=development`), sessions are held in memory so sign-in does not depend on an additional MySQL session-table write. They are cleared when the server restarts. In production, the application uses the Sequelize-backed `Sessions` table. Check `http://localhost:3000/health/database` to verify the database connection independently of the sign-in page.

## 4. Initial program account

The first program account is created from these `.env` settings:

```env
SEED_ADMIN_NAME=Portal Administrator
SEED_ADMIN_EMAIL=admin@fyp.local
SEED_ADMIN_PASSWORD=ChangeMe123!
```

Default local demonstration sign-in:

- Email: `admin@fyp.local`
- Password: `ChangeMe123!`

**Change this password in `.env` before running the portal outside a local demonstration.** The seed account is created only when the `ProgramStaff` table is empty. Changing the seed password later does not reset an already-created account.

## 5. Suggested demonstration flow

1. Sign in as the program administrator.
2. Use **Add supervisor** to create a supervisor account and set a temporary password.
3. Sign out and register a student with one of the available study options.
4. Sign in as that student and create a proposal.
5. Open the proposal and select **Submit for review**.
6. Sign in as program staff, open the proposal, assign the supervisor, and add a review decision or feedback.
7. Sign in as the supervisor and open the assigned project.
8. Return to the student account and use the project discussion to exchange messages.
9. Mark the proposal approved from the program account. Approved projects appear in the student project library.

## 6. API overview

Base URL: `http://localhost:3000/api/v1`

The API uses the same Express session cookie as the EJS client. Sign in first and keep the returned `fyp.sid` cookie for later requests. In local development, the session is stored in application memory; production uses the MySQL-backed session store. JSON errors use this shape:

```json
{
  "success": false,
  "message": "A helpful error message"
}
```

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a student account |
| POST | `/auth/login` | Public | Sign in with registration number or email |
| POST | `/auth/logout` | Signed in | End the current session |
| GET | `/auth/me` | Public | Return current session identity, or `null` |

Registration JSON fields: `studentRegNumber`, `studentFirstName`, `studentLastName`, `studentGender`, `studentEmail`, `studentPhoneNumber`, `optionCode`, `password`.

Login JSON fields: `identity`, `password`.

### Projects

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/projects?q=term` | Signed in | Search approved projects; program staff see all projects |
| GET | `/projects/mine` | Student | List the current student's proposals |
| GET | `/projects/:projectCode` | Signed in with project access | View a project and its messages |
| POST | `/projects` | Student | Create a proposal draft |
| PUT | `/projects/:projectCode` | Owner student | Update a proposal draft |
| POST | `/projects/:projectCode/submit` | Owner student | Submit proposal for review |
| DELETE | `/projects/:projectCode` | Owner student | Delete a proposal before approval |
| POST | `/projects/:projectCode/messages` | Project participant | Send a message |

For `POST /projects` and `PUT /projects/:projectCode`, send `multipart/form-data` with the project fields and optional file fields named `dissertation` and `sourceCodes`. Dissertation files must be PDF; source-code archives must be ZIP.

### Program

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/program/dashboard` | Program | List projects and supervisors |
| POST | `/program/supervisors` | Program | Create a supervisor login |
| POST | `/program/projects/:projectCode/assign` | Program | Assign a supervisor (`supervisorEmail`) |
| PATCH | `/program/projects/:projectCode/status` | Program | Update `status` and optional `reviewNotes` |

Valid review statuses: `UNDER_REVIEW`, `APPROVED`, `REJECTED`, and `COMPLETED`. Supervisor assignment sets the project to `ASSIGNED`.

## 7. Folder structure

```text
fyp-portal/
├── database/
│   └── schema.sql
├── public/
│   ├── css/app.css
│   └── js/app.js
├── src/
│   ├── api/
│   │   ├── controllers/
│   │   └── routes/
│   ├── application/
│   │   └── services/
│   ├── client/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── views/
│   │       ├── pages/
│   │       └── partials/
│   ├── config/
│   ├── infrastructure/
│   │   ├── database/
│   │   │   └── models/
│   │   ├── repositories/
│   │   └── storage/
│   ├── shared/
│   │   ├── constants/
│   │   ├── middleware/
│   │   └── utils/
│   ├── app.js
│   └── server.js
├── tests/
├── uploads/
├── .env.example
├── package.json
└── README.md
```

- **api** contains JSON API routes and controllers.
- **client** contains browser routes, page controllers, and EJS templates.
- **application** holds use-case services and project workflow rules.
- **infrastructure** contains Sequelize models, repository queries, and file-storage configuration.
- **shared** contains roles, project statuses, middleware, and utilities used by both interfaces.
- **config** contains environment and database configuration.

## 8. Database design notes

The practical-work brief lists `Student`, `Option`, `Department`, `Project`, and `Supervisor`. This implementation keeps those entities and their key information, with a few additions needed to deliver the described workflow:

- `Student.passwordHash` supports registration and login.
- `Student.optionCode` references `Option.optionCode`. This represents the student's selected study option directly. The brief places `StudentRegNumber` as a foreign key in `Option`; the implementation uses the normalized direction because one study option normally contains many students, rather than one option row belonging to one student.
- `Project.studentRegNumber` links a proposal to its owner. The brief's Project table does not list that ownership field, but it is needed to enforce student permissions.
- `Project.status`, `reviewNotes`, `submittedAt`, and `approvedAt` support the proposal review lifecycle.
- `ProgramStaff` represents the program/MIS staff account that creates supervisors, assigns them, and reviews proposals.
- `ProjectMessage` stores the discussion between the student, assigned supervisor, and program team.
- `Supervisor.projectCode` keeps the supervisor-to-project foreign-key relationship from the brief. A supervisor account can be assigned to one active project at a time in this implementation.

The four study options inserted by the seeder are **example options**, not official RP Musanze programme data. Replace the names, codes, and departments in `src/infrastructure/database/seed.js` with the values your lecturer or department provides.

## 9. Tests and checks

```bash
npm test
npm run check
```

## 10. Important notes before real deployment

This is a complete practical-work implementation intended for local development and demonstration. Before public production deployment, add HTTPS, a strong production `SESSION_SECRET`, CSRF protection for form submissions, account password reset/change screens, a managed file store with malware scanning, database migrations/backups, and more granular program permissions. Uploaded project files are kept in the local `uploads/` directory and are not served as public static assets; downloads pass through project-access checks.

## 11. Submission folder name

The practical brief says to rename the Node.js project with your registration number. Rename the outer `fyp-portal` directory to your own registration number before submitting it, for example `23RP00001`. The internal package name can remain `rp-musanze-fyp-portal`.
