# CODEV-Edu System Architecture

## 📐 Table of Contents
- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Component Architecture](#component-architecture)
- [Data Flow](#data-flow)
- [Authentication & Authorization](#authentication--authorization)
- [Real-Time Communication](#real-time-communication)
- [Code Execution System](#code-execution-system)
- [AI Integration Architecture](#ai-integration-architecture)
- [Database Schema](#database-schema)
- [Security Architecture](#security-architecture)
- [Deployment Architecture](#deployment-architecture)

## Overview

CODEV-Edu follows a **three-tier architecture** with clear separation of concerns:
1. **Presentation Layer** (React Frontend)
2. **Application Layer** (Node.js Backend)
3. **Data Layer** (MongoDB Database)

The system is designed for:
- **Scalability**: Handle multiple concurrent classrooms and users
- **Real-time Performance**: WebSocket connections for instant updates
- **Security**: Multi-layered authentication and authorization
- **Maintainability**: Modular, well-structured codebase
- **Extensibility**: Easy to add new features and integrations

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Browser                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              React Application (Port 3000)                │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────┐ │  │
│  │  │   Pages    │  │ Components │  │  Contexts/State   │ │  │
│  │  └────────────┘  └────────────┘  └────────────────────┘ │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────┐ │  │
│  │  │  Services  │  │   Utils    │  │   Monaco Editor   │ │  │
│  │  └────────────┘  └────────────┘  └────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────┬───────────────────────┬─────────────────────┘
                    │ HTTP/HTTPS            │ WebSocket
                    │ (REST API)            │ (Socket.IO)
┌───────────────────▼───────────────────────▼─────────────────────┐
│              Node.js Backend (Port 5000)                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Express.js Application                       │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────┐ │  │
│  │  │   Routes   │→ │Controllers │→ │     Services      │ │  │
│  │  └────────────┘  └────────────┘  └────────────────────┘ │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────┐ │  │
│  │  │ Middleware │  │   Models   │  │  Socket Handler   │ │  │
│  │  └────────────┘  └────────────┘  └────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────┬───────────────────────┬───────────────────┬─────────┘
            │                       │                   │
            │ Mongoose ODM          │ HTTP API          │ Child Process
            │                       │                   │
┌───────────▼─────────┐  ┌─────────▼────────┐  ┌──────▼──────────┐
│   MongoDB           │  │  Google Gemini   │  │ Code Execution  │
│   (Port 27017)      │  │      AI API      │  │   Environment   │
│                     │  │                  │  │  (Sandboxed)    │
│  ┌──────────────┐   │  │ - Code Analysis  │  │                 │
│  │ Collections: │   │  │ - Bug Detection  │  │ - JavaScript    │
│  │ - users      │   │  │ - Explanations   │  │ - Python        │
│  │ - classrooms │   │  │ - Suggestions    │  │ - Java          │
│  │ - assignments│   │  └──────────────────┘  │ - C++           │
│  │ - sessions   │   │                        │ - etc.          │
│  │ - messages   │   │                        └─────────────────┘
│  └──────────────┘   │
└─────────────────────┘
```

## Component Architecture

### Frontend Component Hierarchy

```
App (Root)
├── Router
│   ├── Public Routes
│   │   ├── HomePage
│   │   ├── LoginPage
│   │   └── RegisterPage
│   └── Protected Routes (with auth guard)
│       ├── DashboardPage
│       │   ├── Student Dashboard
│       │   │   ├── ClassroomList
│       │   │   ├── UpcomingAssignments
│       │   │   └── ProgressSummary
│       │   └── Teacher Dashboard
│       │       ├── ClassroomOverview
│       │       ├── RecentActivity
│       │       └── AnalyticsPanel
│       ├── ClassroomPage
│       │   ├── ClassroomHeader
│       │   ├── AssignmentList
│       │   ├── StudentRoster
│       │   └── MessagingPanel
│       ├── AssignmentPage (Teacher)
│       │   ├── AssignmentForm
│       │   ├── TestCaseEditor
│       │   ├── LanguageSelector
│       │   └── PreviewPanel
│       ├── StudentWorkspacePage (Student)
│       │   ├── AssignmentInstructions
│       │   ├── CodeEditor (Monaco)
│       │   │   ├── EditorToolbar
│       │   │   ├── LanguageSelector
│       │   │   └── ThemeSelector
│       │   ├── CodeExecution
│       │   │   ├── RunButton
│       │   │   ├── OutputPanel
│       │   │   └── TestResults
│       │   └── AiAssistant
│       │       ├── ChatInterface
│       │       ├── QuickActions
│       │       └── Suggestions
│       ├── TeacherDashboard
│       │   ├── ClassroomSelector
│       │   ├── AnalyticsPanel
│       │   │   ├── PerformanceCharts
│       │   │   ├── SubmissionStats
│       │   │   └── AIRecommendations
│       │   ├── AssignmentsPanel
│       │   ├── ProgressPanel
│       │   ├── GradebookPanel
│       │   └── MessagingPanel
│       └── ClassroomMonitor
│           ├── LiveSessionView
│           ├── StudentCodeViewer
│           └── ActivityFeed
└── Context Providers
    ├── AuthContext (user state, login/logout)
    ├── SocketContext (WebSocket connection)
    └── ThemeContext (dark/light mode)
```

### Backend Component Architecture

```
Express Application
├── Middleware Stack
│   ├── helmet (security headers)
│   ├── cors (cross-origin requests)
│   ├── express.json (body parsing)
│   ├── morgan (HTTP logging)
│   ├── rateLimiter (rate limiting)
│   └── custom logger
├── Routes Layer
│   ├── /api/auth
│   │   ├── POST /register
│   │   ├── POST /login
│   │   ├── POST /refresh
│   │   └── GET /me
│   ├── /api/classrooms
│   │   ├── GET / (list classrooms)
│   │   ├── POST / (create classroom)
│   │   ├── GET /:id (get classroom)
│   │   ├── PUT /:id (update classroom)
│   │   ├── DELETE /:id (delete classroom)
│   │   └── POST /join (join with code)
│   ├── /api/assignments
│   │   ├── GET /classroom/:id (list assignments)
│   │   ├── POST / (create assignment)
│   │   ├── GET /:id (get assignment)
│   │   ├── PUT /:id (update assignment)
│   │   ├── DELETE /:id (delete assignment)
│   │   └── POST /:id/submit (submit solution)
│   ├── /api/ai
│   │   ├── POST /ask (general question)
│   │   ├── POST /find-bug (bug detection)
│   │   ├── POST /explain (code explanation)
│   │   ├── POST /improve (code improvement)
│   │   └── GET /status (API key status)
│   ├── /api/sessions
│   │   ├── GET / (list sessions)
│   │   ├── POST / (create session)
│   │   ├── GET /:id (get session)
│   │   └── PUT /:id/end (end session)
│   └── /api/messages
│       ├── GET /classroom/:id (list messages)
│       └── POST / (send message)
├── Controllers Layer
│   ├── authController (authentication logic)
│   ├── classroomController (classroom management)
│   ├── assignmentController (assignment CRUD)
│   ├── aiController (AI integration)
│   ├── sessionController (session management)
│   ├── messageController (messaging)
│   └── analyticsController (analytics)
├── Services Layer
│   ├── aiService
│   │   ├── analyzeCodeQuality()
│   │   ├── findBugs()
│   │   ├── explainCode()
│   │   └── suggestImprovements()
│   ├── codeExecutionService
│   │   ├── executeCodeSafely()
│   │   ├── runTestCases()
│   │   └── sanitizeOutput()
│   └── socketHandler
│       ├── handleConnection()
│       ├── handleJoinClassroom()
│       ├── handleCodeUpdate()
│       ├── handleSubmission()
│       └── handleDisconnect()
├── Models Layer (Mongoose)
│   ├── User (authentication & profiles)
│   ├── Classroom (classroom metadata)
│   ├── Assignment (assignment details)
│   ├── Session (live session tracking)
│   ├── Message (chat messages)
│   └── SubmissionReview (submissions & grades)
└── Middleware
    ├── auth (JWT verification)
    ├── validation (input validation)
    ├── errorHandler (centralized error handling)
    └── logger (request/response logging)
```

## Data Flow

### 1. User Authentication Flow

```
Client                    Backend                   Database
  |                         |                          |
  |-- POST /api/auth/register --->|                     |
  |     (name, email, password)   |                     |
  |                         |-- Hash password ---------|
  |                         |-- Create user ---------->|
  |                         |<-- User created ---------|
  |                         |-- Generate JWT ----------|
  |<-- JWT token -----------|                          |
  |-- Store token in -------|                          |
  |   localStorage          |                          |
  |                         |                          |
  |-- Subsequent requests --|                          |
  |   (Authorization header)|                          |
  |                         |-- Verify JWT ------------|
  |                         |-- Extract user ID -------|
  |                         |-- Fetch user ----------->|
  |                         |<-- User data ------------|
  |<-- Protected resource --|                          |
```

### 2. Assignment Submission Flow

```
Student Client          Backend              Database         Teacher Client
     |                     |                     |                   |
     |-- Submit code ----->|                     |                   |
     |                     |-- Validate ---------|                   |
     |                     |-- Execute code -----|                   |
     |                     |   (sandboxed)       |                   |
     |                     |-- Run test cases ---|                   |
     |                     |-- Save submission ->|                   |
     |                     |<- Submission saved -|                   |
     |<-- Results ---------|                     |                   |
     |                     |-- Emit event -------|---- WebSocket --->|
     |                     |   'new-submission'  |                   |
     |                     |                     |                   |
     |                     |<-- AI analysis ----(Gemini API)         |
     |                     |-- Save review ------>|                  |
     |                     |                     |                   |
     |<-- Final feedback --|                     |                   |
```

### 3. Real-Time Classroom Session Flow

```
Teacher                Backend (Socket.IO)         Students
  |                          |                         |
  |-- Start session -------->|                         |
  |                          |-- Create session in DB  |
  |                          |-- Emit 'session-start'->| (all in classroom)
  |                          |                         |-- Join session
  |                          |<-- 'join-session' ------|
  |                          |-- Update participants   |
  |<-- Participant list -----|                         |
  |                          |                         |
  |-- Share screen --------->|-- Emit 'screen-share'-->|
  |                          |                         |-- View shared screen
  |                          |                         |
  |                          |<-- Code update ---------|
  |<-- Live code feed -------|                         |
  |-- Monitor activity ------|                         |
  |                          |                         |
  |-- End session ---------->|-- Emit 'session-end' -->|
  |                          |-- Save session summary  |
```

### 4. AI Assistant Interaction Flow

```
Student                Backend             Gemini AI API
  |                       |                      |
  |-- Ask question ------>|                      |
  |   + Current code      |                      |
  |   + Assignment context|                      |
  |                       |-- Build prompt ------|
  |                       |   (with context)     |
  |                       |-- API request ------>|
  |                       |                      |-- Process
  |                       |<-- AI response ------|
  |                       |-- Parse & format ----|
  |<-- Formatted answer --|                      |
  |                       |-- Log interaction ---|
  |                       |   (for analytics)    |
```

## Authentication & Authorization

### JWT Token System

```javascript
// Token Structure
{
  header: {
    alg: "HS256",
    typ: "JWT"
  },
  payload: {
    id: "user_id",
    role: "teacher" | "student",
    iat: 1234567890,  // issued at
    exp: 1234567890   // expiration
  },
  signature: "..." // HMAC signature
}
```

### Authentication Middleware Flow

```
Request with JWT
      |
      v
auth.js middleware
      |
      ├─> Extract token from Authorization header
      ├─> Verify token signature
      ├─> Check expiration
      ├─> Fetch user from database
      ├─> Attach user to req.user
      |
      v
Controller (with authenticated user)
```

### Authorization Patterns

**Role-Based Access Control (RBAC):**
```javascript
// Teacher-only routes
if (req.user.role !== 'teacher') {
  return res.status(403).json({ error: 'Access denied' });
}

// Resource ownership check
if (classroom.teacher.toString() !== req.user._id.toString()) {
  return res.status(403).json({ error: 'Not authorized' });
}

// Classroom membership check
if (!classroom.students.includes(req.user._id)) {
  return res.status(403).json({ error: 'Not a member' });
}
```

## Real-Time Communication

### WebSocket Architecture (Socket.IO)

```
Client Connection Lifecycle:
1. Connect → Authenticate
2. Join Rooms (classrooms)
3. Listen for Events
4. Emit Events
5. Disconnect → Cleanup

Server-Side Socket Handling:
┌─────────────────────────────────┐
│     Socket.IO Server            │
│  ┌──────────────────────────┐   │
│  │  Authentication Middleware│   │
│  └──────────┬───────────────┘   │
│             v                    │
│  ┌──────────────────────────┐   │
│  │  Connection Handler       │   │
│  └──────────┬───────────────┘   │
│             v                    │
│  ┌──────────────────────────┐   │
│  │  Event Handlers:          │   │
│  │  - join-classroom         │   │
│  │  - code-update            │   │
│  │  - submit-assignment      │   │
│  │  - send-message           │   │
│  │  - start-session          │   │
│  └──────────┬───────────────┘   │
│             v                    │
│  ┌──────────────────────────┐   │
│  │  Broadcast to Rooms       │   │
│  └──────────────────────────┘   │
└─────────────────────────────────┘
```

### Key WebSocket Events

**Client → Server:**
- `join-classroom`: Join a classroom room
- `code-update`: Send code changes (live editing)
- `submit-assignment`: Submit assignment solution
- `send-message`: Send chat message
- `start-session`: Start live session (teacher)

**Server → Client:**
- `user-joined`: Notify when user joins classroom
- `user-left`: Notify when user leaves
- `code-updated`: Broadcast code changes
- `new-submission`: Notify about new submission
- `new-message`: Deliver chat message
- `session-started`: Notify session start

## Code Execution System

### Safe Code Execution Architecture

```
Code Submission
      |
      v
┌─────────────────────────────────┐
│  Code Execution Service         │
│  ┌──────────────────────────┐   │
│  │  1. Validate Input        │   │
│  │     - Check language      │   │
│  │     - Sanitize code       │   │
│  └──────────┬───────────────┘   │
│             v                    │
│  ┌──────────────────────────┐   │
│  │  2. Create Temp File      │   │
│  │     - Unique filename     │   │
│  │     - Write code to disk  │   │
│  └──────────┬───────────────┘   │
│             v                    │
│  ┌──────────────────────────┐   │
│  │  3. Spawn Child Process   │   │
│  │     - Set timeout (5s)    │   │
│  │     - Limit memory        │   │
│  │     - Sandbox environment │   │
│  └──────────┬───────────────┘   │
│             v                    │
│  ┌──────────────────────────┐   │
│  │  4. Capture Output        │   │
│  │     - stdout              │   │
│  │     - stderr              │   │
│  │     - exit code           │   │
│  └──────────┬───────────────┘   │
│             v                    │
│  ┌──────────────────────────┐   │
│  │  5. Cleanup               │   │
│  │     - Delete temp file    │   │
│  │     - Kill process        │   │
│  └──────────┬───────────────┘   │
│             v                    │
│  ┌──────────────────────────┐   │
│  │  6. Return Result         │   │
│  │     - output              │   │
│  │     - error               │   │
│  │     - executionTime       │   │
│  └──────────────────────────┘   │
└─────────────────────────────────┘
```

### Language-Specific Execution

```javascript
// JavaScript/Node.js
command: 'node'
args: [filePath]

// Python
command: 'python3'
args: [filePath]

// Java
command: 'java'
args: [filePath]
// (with compilation step first)

// C++
command: 'g++'
args: ['-o', outputPath, filePath]
// Then execute the compiled binary
```

## AI Integration Architecture

### Gemini AI Service Flow

```
User Request (Code + Question)
         |
         v
┌────────────────────────────────┐
│   AI Controller                │
│   ┌────────────────────────┐   │
│   │ Validate Request       │   │
│   │ - Check API key        │   │
│   │ - Validate input       │   │
│   └─────────┬──────────────┘   │
│             v                   │
│   ┌────────────────────────┐   │
│   │ Build Context Prompt   │   │
│   │ - Assignment details   │   │
│   │ - User code            │   │
│   │ - Specific question    │   │
│   │ - Language context     │   │
│   └─────────┬──────────────┘   │
└─────────────┼──────────────────┘
              v
┌────────────────────────────────┐
│   Gemini API Service           │
│   ┌────────────────────────┐   │
│   │ Make API Request       │   │
│   │ POST to Gemini API     │   │
│   └─────────┬──────────────┘   │
│             v                   │
│   ┌────────────────────────┐   │
│   │ Parse Response         │   │
│   │ - Extract text         │   │
│   │ - Format markdown      │   │
│   └─────────┬──────────────┘   │
└─────────────┼──────────────────┘
              v
        Return to User
```

### AI Prompt Templates

**Code Quality Analysis:**
```
As an experienced programming educator, analyze this {language} code:

Assignment: {title}
Instructions: {instructions}

Code:
```{language}
{code}
```

Provide feedback on:
1. Code organization
2. Best practices
3. Performance
4. Error handling
```

**Bug Detection:**
```
Find bugs and issues in this {language} code:

Code:
```{language}
{code}
```

For each issue, explain:
1. What the problem is
2. Why it's a problem
3. How to fix it
```

## Database Schema

### MongoDB Collections

**users**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (hashed),
  role: "teacher" | "student",
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
Indexes: email, role
```

**classrooms**
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  teacher: ObjectId (ref: User, indexed),
  students: [ObjectId] (ref: User),
  joinCode: String (unique, indexed),
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
Indexes: teacher, joinCode
```

**assignments**
```javascript
{
  _id: ObjectId,
  classroom: ObjectId (ref: Classroom, indexed),
  title: String,
  instructions: String,
  language: String,
  difficulty: "easy" | "medium" | "hard",
  starterCode: String,
  testCases: [{
    input: String,
    expectedOutput: String,
    points: Number
  }],
  dueDate: Date,
  createdBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
Indexes: classroom, createdBy, dueDate
```

**submissionreviews**
```javascript
{
  _id: ObjectId,
  assignment: ObjectId (ref: Assignment, indexed),
  student: ObjectId (ref: User, indexed),
  code: String,
  language: String,
  testResults: [{
    passed: Boolean,
    input: String,
    output: String,
    expectedOutput: String
  }],
  grade: Number,
  feedback: String,
  aiAnalysis: String,
  submittedAt: Date,
  reviewedAt: Date,
  reviewedBy: ObjectId (ref: User)
}
Indexes: assignment, student, submittedAt
Compound Index: (assignment, student) for uniqueness per student
```

**sessions**
```javascript
{
  _id: ObjectId,
  classroom: ObjectId (ref: Classroom, indexed),
  teacher: ObjectId (ref: User),
  title: String,
  description: String,
  startTime: Date,
  endTime: Date,
  participants: [ObjectId] (ref: User),
  isActive: Boolean,
  createdAt: Date
}
Indexes: classroom, teacher, startTime
```

**messages**
```javascript
{
  _id: ObjectId,
  classroom: ObjectId (ref: Classroom, indexed),
  sender: ObjectId (ref: User, indexed),
  content: String,
  type: "text" | "announcement",
  createdAt: Date (indexed)
}
Indexes: classroom, sender, createdAt
```

## Security Architecture

### Multi-Layer Security

```
┌──────────────────────────────────────┐
│  1. Network Layer                    │
│     - HTTPS/TLS encryption           │
│     - CORS configuration             │
│     - Rate limiting                  │
└──────────────┬───────────────────────┘
               v
┌──────────────────────────────────────┐
│  2. Application Layer                │
│     - Helmet.js security headers     │
│     - Input validation & sanitization│
│     - JWT authentication             │
│     - Role-based authorization       │
└──────────────┬───────────────────────┘
               v
┌──────────────────────────────────────┐
│  3. Data Layer                       │
│     - Password hashing (bcrypt)      │
│     - Mongoose schema validation     │
│     - Database access control        │
└──────────────┬───────────────────────┘
               v
┌──────────────────────────────────────┐
│  4. Code Execution Layer             │
│     - Sandboxed environment          │
│     - Timeout limits (5s)            │
│     - Resource constraints           │
│     - Process isolation              │
└──────────────────────────────────────┘
```

### Security Features

1. **Authentication**: JWT with secure secret keys
2. **Authorization**: Role-based + resource ownership checks
3. **Password Security**: bcrypt with salt rounds
4. **Input Validation**: express-validator for all inputs
5. **Rate Limiting**: Prevent brute force attacks
6. **CORS**: Restrict cross-origin requests
7. **Security Headers**: Helmet.js protections
8. **Code Execution**: Isolated, time-limited processes

## Deployment Architecture

### Docker Containerization

```
┌─────────────────────────────────────────────────┐
│              Docker Compose                     │
│  ┌─────────────────────────────────────────┐   │
│  │  Frontend Container (codev_frontend)    │   │
│  │  - Node.js + React                      │   │
│  │  - Port 3000                            │   │
│  │  - nginx (production)                   │   │
│  └─────────────────────────────────────────┘   │
│                     │                           │
│  ┌─────────────────────────────────────────┐   │
│  │  Backend Container (codev_backend)      │   │
│  │  - Node.js + Express                    │   │
│  │  - Port 5000                            │   │
│  │  - Socket.IO server                     │   │
│  └─────────────────────────────────────────┘   │
│                     │                           │
│  ┌─────────────────────────────────────────┐   │
│  │  MongoDB Container (codev_mongodb)      │   │
│  │  - MongoDB 6+                           │   │
│  │  - Port 27017                           │   │
│  │  - Persistent volume                    │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Network: codev_network (bridge)               │
└─────────────────────────────────────────────────┘
```

### Production Considerations

1. **Load Balancing**: Multiple backend instances behind load balancer
2. **Database**: MongoDB Atlas or managed MongoDB cluster
3. **Caching**: Redis for session management and caching
4. **CDN**: Static asset delivery
5. **Monitoring**: Application performance monitoring
6. **Logging**: Centralized logging system
7. **Backups**: Automated database backups
8. **SSL/TLS**: HTTPS for all connections

---

This architecture is designed to be **scalable**, **secure**, and **maintainable** while providing **real-time** capabilities for an engaging educational experience.
