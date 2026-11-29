# AI Ticket Management System

A role-based customer support and ticket management application built with **Django REST Framework**, **MySQL**, and **React**. Customers can submit complaints and track tickets, agents can review complaints and respond to assigned tickets, and administrators can monitor complaints, tickets, and system analytics.

The project also includes locally implemented AI/NLP support features for complaint categorisation, complaint summaries, FAQ matching, and suggested agent replies.

> **Project status:** Core backend and frontend modules have been implemented and manually exercised through the application's UI and Postman. See [Testing and verification](#testing-and-verification) for the workflows and HTTP results observed during development.

---

## Contents

1. [Overview](#overview)
2. [Key features](#key-features)
3. [Technology stack](#technology-stack)
4. [Application architecture](#application-architecture)
5. [Project structure](#project-structure)
6. [Roles and permissions](#roles-and-permissions)
7. [Main workflows](#main-workflows)
8. [Data model](#data-model)
9. [Backend setup](#backend-setup)
10. [Frontend setup](#frontend-setup)
11. [Database configuration](#database-configuration)
12. [Google OAuth configuration](#google-oauth-configuration)
13. [API reference](#api-reference)
14. [AI and NLP features](#ai-and-nlp-features)
15. [Authentication and security](#authentication-and-security)
16. [Testing and verification](#testing-and-verification)
17. [Running the application](#running-the-application)
18. [Common development issues](#common-development-issues)
19. [Git workflow](#git-workflow)
20. [Future enhancements](#future-enhancements)
21. [Contributing](#contributing)
22. [License](#license)

---

## Overview

The AI Ticket Management System is designed to organise customer support requests in a structured workflow. Instead of handling complaints through disconnected messages, the application records each complaint, classifies it, allows an authorised agent to accept it, creates a uniquely numbered ticket, and stores the agent's responses against that ticket.

The system has three main user roles:

- **Customer:** submits complaints and views their own tickets and responses.
- **Agent:** reviews pending complaints, accepts complaints, manages assigned tickets, and responds to customers.
- **Admin:** monitors all customer complaints, generated tickets, and analytics.

The backend exposes REST APIs. The React frontend consumes those APIs using Axios. MySQL stores the application's persistent records.

## Key features

### Authentication and access control

- Email/password authentication using JSON Web Tokens (JWT).
- Google OAuth 2.0 sign-in using an authorization-code callback flow.
- Role-based permissions for Customer, Agent, and Admin accounts.
- Protected frontend routes and authenticated API requests.
- JWT access-token refresh support.
- Refresh-token rotation and blacklisting to prevent reuse of rotated refresh tokens.

### Customer features

- Submit a complaint with a subject and detailed description.
- View the complaint's category and processing status.
- View tickets belonging to the logged-in customer.
- Read responses submitted by the assigned agent.
- Ask questions through the FAQ chatbot.

### Agent features

- View pending customer complaints.
- Review complaint descriptions, AI category, and available summary.
- Accept a complaint and create a ticket.
- View tickets assigned to the logged-in agent.
- Review the original complaint and previous ticket responses.
- Request an AI-assisted suggested reply and edit it before sending.
- Submit responses that are stored against the ticket.

### Admin features

- View all customer complaints.
- View all generated tickets.
- Inspect customer and assigned-agent information.
- Review ticket status and response history.
- View admin analytics.

### AI/NLP features

- Complaint-category prediction using a local scikit-learn text-classification approach.
- Complaint summary information stored with the complaint.
- FAQ answer matching using text similarity (cosine similarity in the FAQ matching implementation).
- An API for generating suggested replies for agents.

The current implementation uses local ML/NLP logic for the classification and FAQ functionality; it does not require paid OpenAI API credits for those features.

---

## Technology stack

| Area | Technology |
|---|---|
| Backend language | Python |
| Backend framework | Django 6.0 |
| REST API | Django REST Framework 3.18.3 |
| Database | MySQL |
| MySQL driver | mysqlclient 2.3.0 |
| Frontend library | React |
| Frontend build tool | Vite 8.3.8 |
| Frontend language | JavaScript (JSX) |
| HTTP client | Axios |
| AI / machine learning | scikit-learn; TF-IDF and text similarity/classification logic |
| Authentication | Simple JWT; Google OAuth 2.0 |
| API testing | Postman |
| Source control | Git and GitHub |

Development environment versions recorded during implementation included Python 3.14.6, Node.js 24.21.0, and npm 11.19.0. Other compatible versions may work, but have not been independently verified in this project.

---

## Application architecture

```mermaid
flowchart TD
    C[Customer] --> UI[React Frontend]
    A[Agent] --> UI
    AD[Admin] --> UI
    UI -->|Axios / REST API + JWT| API[Django REST Framework]
    API --> AUTH[Authentication and Role Permissions]
    API --> LOGIC[Complaint, Ticket and FAQ Services]
    LOGIC --> ML[Local ML / NLP Components]
    API --> DB[(MySQL Database)]
    ML --> API
```

### Request flow

1. A user signs in through the React frontend.
2. Django validates the credentials and returns JWT tokens, or completes the configured Google OAuth flow.
3. React stores the authentication information used by the application and sends the access token with protected API requests.
4. Django REST Framework checks authentication and the user's role before executing a protected operation.
5. The API reads or writes application records in MySQL.
6. The API returns JSON data to React, and the relevant dashboard displays the result.

---

## Project structure

The repository root used during development was the `web` directory inside the local `tms` workspace. The main folders are organised as follows:

```text
web/                         # Git repository root
│
├── manage.py                # Django management entry point
├── requirements.txt         # Python dependencies, if maintained in the repository
├── .gitignore
├── README.md
│
├── api/                     # Complaint, ticket, FAQ and API functionality
│   ├── migrations/
│   ├── models.py
│   ├── serializers.py
│   ├── urls.py
│   └── views.py
│
├── accounts/                # User profile, authentication and Google OAuth
│   ├── migrations/
│   ├── models.py
│   ├── urls.py
│   └── views.py
│
├── web/                     # Django project configuration
│   ├── settings.py
│   ├── urls.py
│   └── ...
│
├── frontend/                # React + Vite application
│   ├── src/
│   │   ├── components/
│   │   │   ├── FAQChatbot.jsx
│   │   │   ├── LogoutButton.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── CustomerDashboard.jsx
│   │   │   ├── AgentDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   └── App.jsx
│   ├── package.json
│   └── ...
│
└── venv/                    # Local Python virtual environment (do not commit)
```

This is a high-level view of the known project structure. Additional files may exist in the working repository. The local `venv` directory should be excluded from Git and should not be included in a source-code submission.

---

## Roles and permissions

The backend uses role-aware permission classes to restrict API access.

| Capability | Customer | Agent | Admin |
|---|:---:|:---:|:---:|
| Submit a complaint | Yes | No | No |
| View own tickets | Yes | No | No |
| Use the FAQ chatbot | Yes | No | Not verified as an intended admin feature |
| View pending complaints | No | Yes | No |
| Accept a complaint | No | Yes | No |
| View assigned tickets | No | Yes | No |
| Send a ticket response | No | Yes | No |
| Generate a suggested agent reply | No | Yes | No |
| View all complaints | No | No | Yes |
| View all tickets | No | No | Yes |
| View analytics | No | No | Yes |

The table describes the role-specific endpoints implemented and tested during development. A `403 Forbidden` response means the request was authenticated but the account did not have permission for that operation. A `401 Unauthorized` response means valid authentication was not supplied.

---

## Main workflows

### 1. Customer complaint submission

1. Customer signs in.
2. Customer enters a complaint subject and description.
3. The frontend sends the complaint to the backend.
4. The backend stores the complaint and returns its ID and available classification/summary information.
5. The complaint initially has `PENDING` status.

### 2. Agent accepts a complaint and creates a ticket

1. Agent signs in.
2. Agent opens the pending complaints section.
3. Agent reviews the complaint and accepts it.
4. The backend checks that the complaint has not already been processed.
5. The backend creates one ticket linked to the complaint.
6. A ticket number is generated in the format `TKT-YYYYMMDD-00001` (date and sequence vary).
7. The complaint status changes to `ACCEPTED`.

A complaint is linked to a ticket using a one-to-one relationship. Repeating the accept operation for an already processed complaint is rejected to prevent duplicate ticket creation.

### 3. Agent manages an assigned ticket

1. Agent opens **My Assigned Tickets**.
2. The frontend requests tickets assigned to the authenticated agent.
3. The agent reviews the complaint, ticket status, and previous responses.
4. The agent can request a suggested reply, edit the text, and submit a response.
5. The backend saves the response against the ticket and records the responding agent.

### 4. Customer tracks the ticket

1. Customer opens **My Tickets**.
2. The frontend requests tickets belonging to that customer.
3. The customer sees ticket information and stored agent responses.

### 5. Admin monitors the application

1. Admin signs in.
2. Admin opens the dashboard.
3. Admin views all complaints, generated tickets, response counts, and available analytics.

---

## Data model

The principal support models in `api/models.py` are `Complaint`, `Ticket`, `TicketResponse`, and `FAQ`. User role information is stored in the accounts application through the user profile model.

### Complaint

| Field | Purpose |
|---|---|
| `customer` | Foreign key to the Django user who submitted the complaint |
| `subject` | Short complaint title (maximum 200 characters) |
| `description` | Full complaint details |
| `summary` | Summary text; may be blank |
| `category` | `TECHNICAL`, `PAYMENT`, `ACCOUNT`, or `OTHER` |
| `status` | `PENDING`, `ACCEPTED`, or `REJECTED` |
| `created_at` | Automatic creation timestamp |

### Ticket

| Field | Purpose |
|---|---|
| `complaint` | One-to-one relationship with the source complaint |
| `ticket_number` | Unique human-readable ticket number |
| `customer` | Customer associated with the ticket |
| `assigned_agent` | Agent responsible for the ticket |
| `status` | `OPEN`, `IN_PROGRESS`, or `RESOLVED` |
| `created_at` | Automatic creation timestamp |

### TicketResponse

| Field | Purpose |
|---|---|
| `ticket` | Ticket to which the response belongs |
| `agent` | User who submitted the response |
| `message` | Response text |
| `created_at` | Automatic response timestamp |

### FAQ

| Field | Purpose |
|---|---|
| `question` | Unique FAQ question |
| `answer` | Stored answer text |
| `is_active` | Controls whether the FAQ is available for matching |
| `created_at` | Automatic creation timestamp |

### Relationships

```mermaid
erDiagram
    USER ||--o{ COMPLAINT : submits
    COMPLAINT ||--o| TICKET : creates
    USER ||--o{ TICKET : customer
    USER ||--o{ TICKET : assigned_agent
    TICKET ||--o{ TICKET_RESPONSE : has
    USER ||--o{ TICKET_RESPONSE : writes
    FAQ {
        string question
        text answer
        boolean is_active
    }
```

---

## Backend setup

### Prerequisites

Install the following before starting:

- Python (the project was developed with Python 3.14.6).
- MySQL Server and a MySQL client.
- Node.js and npm (the recorded development versions were Node.js 24.21.0 and npm 11.19.0).
- Git.
- A code editor such as Visual Studio Code.

### 1. Clone the repository

Replace the placeholder with the actual GitHub repository URL:

```powershell
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <REPOSITORY_FOLDER>
```

The backend commands below should be run from the directory containing `manage.py` (the repository root in the development workspace described above).

### 2. Create and activate a virtual environment

Windows PowerShell:

```powershell
py -m venv venv
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, review the local execution-policy settings used on your machine. Do not change machine-wide security settings unnecessarily.

### 3. Install Python dependencies

If the repository contains a maintained `requirements.txt`, install from it:

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If no dependency file is present, install the packages required by the project and then record the verified dependency set in `requirements.txt`. The development environment included Django, Django REST Framework, `mysqlclient`, CORS headers, Simple JWT, and scikit-learn. Google OAuth-related packages should match the imports used by the current `accounts` application.

### 4. Configure Django settings

Open `web/settings.py` and configure the database, allowed hosts, CORS origins, Google OAuth settings, and other local settings for your environment.

Do not commit production credentials, OAuth client secrets, database passwords, signing keys, or real access/refresh tokens. Prefer environment variables for secrets and document only the variable names and safe examples.

### 5. Apply migrations

```powershell
python manage.py check
python manage.py migrate
```

The project uses Simple JWT's blacklist application for refresh-token rotation. Confirm that the following application is present in `INSTALLED_APPS`:

```python
"rest_framework_simplejwt.token_blacklist",
```

The `migrate` command creates the required blacklist tables as well as other pending application tables.

### 6. Create an administrator account

```powershell
python manage.py createsuperuser
```

Follow the prompts. The accounts application includes role-profile behaviour for users; verify the Admin role in the Django admin or profile data before using the account for dashboard testing.

### 7. Start the Django development server

```powershell
python manage.py runserver
```

Default local API base URL:

```text
http://127.0.0.1:8000/api/
```

Keep this terminal running while using the frontend.

---

## Frontend setup

Open a second terminal. From the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Vite normally displays a local URL such as:

```text
http://localhost:5173/
```

Open the URL printed by Vite. If the port is already in use, Vite may choose another port; use the exact URL shown in the terminal and make sure Django's CORS configuration allows that origin.

### API base URL

The Axios client is configured in:

```text
frontend/src/services/api.js
```

The development configuration used during implementation was:

```javascript
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
})

export default api
```

Update the base URL if the backend is hosted elsewhere. Do not put server-side secrets in frontend code.

---

## Database configuration

The application uses MySQL through Django's database configuration.

1. Start the MySQL server.
2. Create a database for the project.
3. Open `web/settings.py`.
4. Configure `DATABASES['default']` with the local database name, username, password, host, and port.
5. Keep passwords outside source control; environment variables are recommended.
6. Run migrations:

```powershell
python manage.py migrate
```

The database name and local MySQL credentials are machine-specific and are intentionally not included in this README.

---

## Google OAuth configuration

The application implements Google OAuth 2.0 using an authorization-code callback flow.

The callback URI configured during development was:

```text
http://127.0.0.1:8000/api/accounts/google/callback/
```

To configure Google sign-in:

1. Create or select a project in Google Cloud Console.
2. Configure the OAuth consent screen as required for the development/test audience.
3. Create an OAuth 2.0 Client ID for the appropriate application type.
4. Add the exact callback URI above to the authorised redirect URIs, or update both Google Cloud Console and Django if the local URL changes.
5. Configure the client ID and client secret in the backend using the setting names expected by the `accounts` application.
6. Keep the client secret on the backend only.
7. Test the login-start and callback endpoints using the configured frontend flow.

The exact names of Google credential settings depend on the current `accounts` implementation. Never publish real client secrets in this repository.

---

## API reference

All paths below are relative to:

```text
http://127.0.0.1:8000/api/
```

The API uses JSON request/response bodies. Protected endpoints require:

```http
Authorization: Bearer <access_token>
```

### Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/token/` | Obtain JWT access and refresh tokens using configured credentials |
| POST | `/token/refresh/` | Obtain a new access token using a refresh token; rotation/blacklisting is enabled |
| GET/POST as configured | `/accounts/me/` | Current authenticated user's profile/details (confirm method in the current URL/view configuration) |
| GET | `/accounts/google/login/` | Start the Google OAuth login flow |
| GET | `/accounts/google/callback/` | Receive the Google OAuth callback |

### Customer APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/complaints/` | Submit a customer complaint |
| GET | `/customer/tickets/` | List tickets belonging to the authenticated customer |
| POST | `/chatbot/` | Submit a FAQ question and receive a matching answer |

Example complaint body:

```json
{
  "subject": "Unable to access my account",
  "description": "I am unable to log in even after entering the correct password."
}
```

Example FAQ body:

```json
{
  "question": "How can I track my ticket?"
}
```

### Agent APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/agent/complaints/` | List pending complaints available to the agent |
| POST | `/agent/complaints/{complaint_id}/accept/` | Accept a complaint and create its ticket |
| GET | `/agent/tickets/assigned/` | List tickets assigned to the authenticated agent |
| POST | `/agent/tickets/{ticket_id}/respond/` | Save an agent response on a ticket |
| GET | `/agent/tickets/{ticket_id}/suggest-reply/` | Request a suggested reply for a ticket |

Example response body:

```json
{
  "message": "We have received your complaint. Our support team is reviewing the issue and will update you."
}
```

The accept endpoint takes the complaint ID in the URL. The response includes the ticket ID and generated ticket number. A complaint that has already been processed cannot be accepted again.

### Admin APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/complaints/` | List all customer complaints |
| GET | `/admin/tickets/` | List all generated tickets, including response history |
| GET | `/admin/analytics/` | Retrieve admin dashboard analytics |

### Utility endpoint

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/protected/` | Protected endpoint used to verify authentication/permissions |

> **API documentation note:** This table records the endpoints used during the project workflow. Before publishing a public API contract, compare the HTTP methods and request/response serializers against the current `api/urls.py`, `accounts/urls.py`, views, and serializers.

---

## AI and NLP features

### 1. Complaint classification

Complaint text is processed by a local text-classification implementation based on scikit-learn. The category choices in the complaint model are:

- `TECHNICAL`
- `PAYMENT`
- `ACCOUNT`
- `OTHER`

The predicted category is stored with the complaint and is available to agents and administrators.

### 2. Complaint summary

The complaint model includes a `summary` field. The summary is displayed in the agent complaint/ticket view and can help the agent understand the reported issue quickly. The exact summarisation logic is implemented in the backend; review the current service/view code when explaining its algorithm in a technical viva.

### 3. FAQ chatbot

The FAQ chatbot matches a submitted question against active FAQ records and returns the best matching stored answer. The implementation uses text similarity (cosine similarity) to identify a relevant FAQ. It is exposed through `POST /api/chatbot/`.

### 4. Suggested agent replies

Agents can request a suggested reply for an assigned ticket through the suggested-reply endpoint. The suggestion is placed in the response editor so the agent can review or modify it before sending. The final customer response is stored as a `TicketResponse` record.

> The application should be described as using the local ML/NLP implementation present in the repository. Do not describe it as using a paid OpenAI model unless the code is deliberately changed and configured to do so.

---

## Authentication and security

### JWT authentication

- The login endpoint issues an access token and a refresh token.
- The frontend sends the access token as a Bearer token for protected API requests.
- The recorded Simple JWT configuration uses a 15-minute access-token lifetime and a one-day refresh-token lifetime.
- Refresh-token rotation is enabled.
- Blacklisting after rotation is enabled.
- The `rest_framework_simplejwt.token_blacklist` application is installed and migrated.

### Role-based permissions

The backend checks both authentication and the required role for role-protected endpoints. Frontend route protection improves the user experience, but backend permission checks are the security boundary.

### Security checklist before deployment

- [ ] Move Django `SECRET_KEY`, database passwords, and Google OAuth secrets into environment variables.
- [ ] Set `DEBUG = False` in production.
- [ ] Configure `ALLOWED_HOSTS` for the deployment domain.
- [ ] Use HTTPS for the deployed frontend and backend.
- [ ] Restrict CORS to trusted frontend origins.
- [ ] Keep credentials and real tokens out of Git commits, screenshots, logs, and README examples.
- [ ] Use strong database credentials and least-privilege database permissions.
- [ ] Review Google OAuth consent-screen and redirect settings for the deployment domain.
- [ ] Back up the MySQL database and test restore procedures.
- [ ] Configure production static-file serving and an appropriate production application server.

The Django development server is for local development, not production hosting.

---

## Testing and verification

The project was tested manually through the React UI and Postman. The results below are the results observed during the development walkthrough; they are not a claim that an automated CI test suite exists.

### End-to-end workflow tested

| Step | Request/action | Observed result |
|---|---|---|
| 1 | Customer submits a complaint | `201 Created` |
| 2 | Agent accepts the complaint and creates a ticket | `201 Created` |
| 3 | Agent submits a ticket response | `201 Created` |
| 4 | Customer lists their tickets and sees the response | `200 OK` |
| 5 | Admin lists all tickets and sees the same ticket and response | `200 OK` |

Example ticket verified during the walkthrough:

| Field | Value |
|---|---|
| Ticket ID | `6` |
| Ticket number | `TKT-20261129-00006` |
| Complaint ID | `7` |
| Customer | `customer_test` |
| Assigned agent | `agent_test` |
| Status | `OPEN` |
| Response ID | `6` |

This is example development/test data. Do not rely on these IDs or usernames in another database.

### Role and authentication checks tested

| Test | Expected/observed result |
|---|---|
| Customer attempts Agent complaints API | `403 Forbidden` |
| Customer attempts Admin tickets API | `403 Forbidden` |
| Agent attempts Admin tickets API | `403 Forbidden` |
| Agent attempts Customer tickets API | `403 Forbidden` |
| Admin attempts Agent complaints API | `403 Forbidden` |
| Agent requests assigned tickets | `200 OK` |
| Admin requests analytics | `200 OK` |
| Admin requests all tickets | `200 OK` |
| Admin requests all complaints | `200 OK` |
| Customer uses FAQ chatbot | `200 OK` |
| Agent attempts Customer FAQ chatbot | `403 Forbidden` |
| Unauthenticated request to protected Agent API | `401 Unauthorized` |
| Unauthenticated customer complaint submission | `401 Unauthorized` |
| Unauthenticated Admin analytics request | `401 Unauthorized` |
| Invalid JWT access token | `401 Unauthorized` |
| Valid refresh token | `200 OK` |
| Reuse of old refresh token after rotation | `401 Unauthorized` |

### Duplicate complaint acceptance

A second attempt to accept the same complaint returned an error indicating that the complaint had already been processed. This is the expected duplicate-prevention behaviour; it should not create another ticket for the same complaint.

### Useful local checks

Run from the directory containing `manage.py`:

```powershell
python manage.py check
python manage.py showmigrations
```

For frontend development, run:

```powershell
cd frontend
npm run dev
```

The current verification described here is manual. Add automated Django tests and frontend tests in a future development cycle if they are not already present in the repository.

---

## Running the application

For local development, use two terminals.

### Terminal 1 — Backend

From the directory containing `manage.py`:

```powershell
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

Backend:

```text
http://127.0.0.1:8000/
```

### Terminal 2 — Frontend

From the repository root:

```powershell
cd frontend
npm run dev
```

Open the Vite URL printed in the terminal, usually:

```text
http://localhost:5173/
```

Sign in with a test account for the desired role. The account must have the correct role profile configured in the backend.

---

## Common development issues

### 1. `401 Unauthorized`

Possible causes:

- No Bearer token was supplied.
- The access token has expired.
- The token is invalid or malformed.
- The request was configured with the wrong Postman Authorization type.

For protected APIs, choose **Authorization → Bearer Token** and provide a valid access token. For `/api/token/` and `/api/token/refresh/`, use **No Auth** and place credentials or the refresh token in the JSON body as appropriate.

### 2. `403 Forbidden`

The request was authenticated, but the account does not have permission for that role-specific endpoint. Verify the user's role and the endpoint's permission class. A 403 response is expected when testing cross-role access restrictions.

### 3. `404 Not Found` on a parameterised endpoint

Replace placeholders such as `COMPLAINT_ID` and `TICKET_ID` with actual numeric IDs from the previous API response. Do not send the placeholder text literally.

Example:

```text
/api/agent/complaints/7/accept/
/api/agent/tickets/6/respond/
```

### 4. Frontend cannot reach Django

- Confirm Django is running on port `8000`.
- Check the Axios base URL in `frontend/src/services/api.js`.
- Check Django CORS settings for the exact Vite origin.
- Use the URL printed by Vite; its port can change if the default port is occupied.

### 5. MySQL connection error

- Confirm that the MySQL service is running.
- Verify the database exists.
- Check the database name, username, password, host, and port in the Django configuration.
- Confirm the required MySQL driver is installed in the active virtual environment.

### 6. Old refresh token behaviour

After a refresh operation with rotation enabled, save the newly returned refresh token. The old refresh token should be rejected after it has been blacklisted. Do not continue using an old refresh token after a successful rotation.

---

## Git workflow

The project uses Git and GitHub for source control. Commit completed, tested modules in small changesets.

Check the working tree:

```powershell
git status
```

Stage only the files belonging to the completed change:

```powershell
git add <file-or-folder>
```

Review the staged changes:

```powershell
git diff --cached --check
git diff --cached --stat
```

Commit using a clear Conventional Commit message:

```powershell
git commit -m "feat: describe the completed feature"
```

Push to the main branch:

```powershell
git push origin main
```

Verify:

```powershell
git status
```

Never commit `.env` files, database passwords, OAuth secrets, JWT tokens, the virtual environment, `node_modules`, or Python cache files.

---

## Future enhancements

Possible improvements for a future version include:

- Automated backend tests for models, serializers, permissions, and API workflows.
- Frontend component and end-to-end browser tests.
- Ticket search, filtering, sorting, and pagination.
- Ticket priority, SLA tracking, and escalation rules.
- Email notifications when a ticket is created or updated.
- More detailed analytics and date-range filters.
- FAQ management screens for administrators.
- Better audit logging and agent activity history.
- Production deployment, HTTPS, monitoring, and automated backups.
- Improved accessibility and responsive UI review across devices.

These are suggestions, not features claimed to be implemented in the current version.

---

## Contributing

1. Create a branch for the change.
2. Make a focused update.
3. Run the applicable backend or frontend checks.
4. Review the diff and ensure no credentials or local files are included.
5. Commit with a clear message.
6. Push the branch and open a pull request if the repository uses pull requests.

---

## License

No license has been specified in this repository documentation. Add a `LICENSE` file and update this section before allowing others to reuse or redistribute the project.

---

## Maintainer notes

Before submitting this README as the final public project description, verify the following against the current repository:

- [ ] Confirm the actual GitHub repository URL and add it to the clone instructions.
- [ ] Confirm that `requirements.txt` is present and up to date; add it if missing.
- [ ] Confirm exact Google OAuth setting names and the HTTP methods of account endpoints.
- [ ] Confirm the exact response schemas of all listed APIs against serializers and views.
- [ ] Confirm the deployed/production configuration separately from local development settings.
- [ ] Add screenshots of the Customer, Agent, and Admin dashboards if desired.
- [ ] Add the project owner, institution, guide, and contact details only if appropriate for the public repository.
