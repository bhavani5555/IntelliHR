# IntelliHR – Enterprise HR Management System

IntelliHR is a full-stack Human Resource Management System developed to simplify and centralize organizational HR operations. It provides role-based access for Administrators, HR professionals, Managers, Employees, and external Job Candidates.

Built using React, Java Spring Boot, MySQL, and Spring AI, IntelliHR integrates employee management, attendance, leave management, payroll, recruitment, onboarding, performance management, and AI-powered HR assistance into one platform.

## Key Features

### 1. Role-Based Dashboards
- Dedicated dashboards based on user roles.
- Role-specific navigation and permissions.
- Centralized access to HR operations.

### 2. Employee Management
- Create and manage employee records.
- Maintain employee profiles and employment information.
- Manage departments and employee assignments.
- Configure manager-to-employee reporting relationships.

### 3. Manager Dashboard
- View assigned team members.
- Monitor team attendance.
- Review and approve or reject team leave requests.
- Create and monitor performance reviews for direct reports.
- Access restricted team-level information.

### 4. Attendance Management
- Employee check-in and check-out.
- Attendance history and summaries.
- HR/Admin attendance management.
- Manager access restricted to direct reports.

### 5. Leave Management
- Employee leave applications.
- Leave balance management.
- HR/Admin leave administration.
- Manager approval and rejection of direct-report leave requests.
- Role-based notifications.

### 6. Payroll Management
- Create and manage monthly payroll records.
- Gross and net salary calculations.
- Payroll processing and payment tracking.
- Payroll history and dashboard summaries.
- Employee access restricted to personal payroll records.

### 7. Recruitment Management
- Create and manage job openings.
- Candidate and application management.
- Interview scheduling.
- Interview questions and feedback.
- Recruitment statistics and application tracking.

### 8. Candidate Portal
- Candidate registration and login.
- Candidate profile management.
- PDF resume upload.
- Browse available job opportunities.
- Apply for jobs and track application status.

### 9. Onboarding Management
- Create and assign onboarding tasks.
- Track employee onboarding progress.
- Manage task statuses.

### 10. Performance Management
- Create and manage employee performance reviews.
- Manager-specific team reviews.
- Employee performance acknowledgement.
- Role-based review access.

### 11. AI-Powered HR Assistant
- AI-powered HR policy question answering.
- HR policy document upload and management for Admin/HR.
- Document processing and text extraction.
- Retrieval-Augmented Generation (RAG).
- Semantic search using embeddings.
- Conversation history.
- Google Gemini integration through Spring AI.

### 12. Additional Features
- Employee document management.
- Notifications.
- Audit logs.
- User settings and theme preferences.

## User Roles and Access

| Role | Responsibilities |
|---|---|
| ADMIN | System administration and overall management. |
| HR | Employee management, recruitment, payroll, onboarding, and HR operations. |
| MANAGER | Direct-report attendance, leave approvals, and performance management. |
| EMPLOYEE | Personal profile, attendance, leave, payroll, and self-service features. |
| CANDIDATE | Careers portal, profile, resume, and job applications. |

Backend resources are protected using authentication and role-based authorization. Managers can access only their assigned team data.

## Technology Stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend development |
| Spring Boot | Backend framework |
| Spring MVC | REST API development |
| Spring Security | Authentication and authorization |
| JWT | Token-based authentication |
| Spring Data JPA | Database persistence |
| Hibernate | ORM |
| Spring AI | AI integration |
| Google Gemini | Generative AI |
| React | Frontend development |
| JavaScript | Frontend functionality |
| HTML5 & CSS3 | UI and styling |
| Vite | Frontend build tool |
| MySQL 8 | Relational database |
| Maven | Build management |
| Postman | API testing |
| Git & GitHub | Version control |

## Project Structure

```text
IntelliHR/
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   └── mvnw.cmd
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── images/
└── README.md
```

## Prerequisites

- Java 21
- MySQL 8
- Node.js and npm
- Git
- MySQL Workbench (recommended)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/bhavani5555/IntelliHR.git
cd IntelliHR
```

### 2. Database Configuration

Create a MySQL database:

```sql
CREATE DATABASE intellihr_db;
```

Configure the database connection and required environment variables:

- `DB_PASSWORD`
- `JWT_SECRET`
- Gemini API key environment variable.

Never commit database passwords, JWT secrets, or API keys to GitHub.

### 3. Run the Backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend default address:

`http://localhost:8080`

### 4. Run the Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## Security

- JWT-based authentication.
- Spring Security authorization.
- Role-based endpoint restrictions.
- Manager access restricted to assigned team members.
- Employee access restricted to personal records where applicable.
- Protected candidate and HR workflows.
- Sensitive credentials managed through environment variables.

## Testing

Backend APIs are tested using Postman.

Important workflows verified include:
- Authentication and authorization.
- Role-specific API access.
- Employee and manager data isolation.
- Attendance and leave workflows.
- Payroll processing and payment workflows.
- Recruitment and candidate operations.
- Manager team management and performance reviews.

## Future Enhancements

- Employee grievance and complaint management.
- Advanced HR analytics and reporting.
- Additional workflow automation.
- Enhanced AI-powered HR capabilities.

## Developer

Developed as a full-stack portfolio project to demonstrate practical skills in Java, Spring Boot, React, MySQL, Spring Security, REST APIs, and Generative AI integration.

**IntelliHR – Enterprise HR Management System**