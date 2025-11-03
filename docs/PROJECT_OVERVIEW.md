# CODEV-Edu Project Overview

## 📖 Table of Contents
- [Introduction](#introduction)
- [Project Vision](#project-vision)
- [Core Concepts](#core-concepts)
- [Key Features Summary](#key-features-summary)
- [User Roles](#user-roles)
- [Technology Overview](#technology-overview)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)

## Introduction

**CODEV-Edu** is a modern, full-stack educational platform designed to revolutionize interactive coding instruction. It provides a comprehensive ecosystem for teachers and students to collaborate in real-time, featuring AI-powered assistance, live code execution, and sophisticated classroom management tools.

### What Problem Does It Solve?

CODEV-Edu addresses several critical challenges in coding education:

1. **Remote Learning Barriers**: Provides a unified platform for virtual coding classes with real-time interaction
2. **Feedback Delays**: Offers instant code execution and AI-powered feedback, eliminating waiting periods
3. **Classroom Management**: Simplifies assignment creation, submission tracking, and grading workflows
4. **Individual Attention**: Enables teachers to monitor all students simultaneously and provide personalized guidance
5. **Learning Support**: Provides 24/7 AI assistance for students working independently

## Project Vision

CODEV-Edu aims to create an accessible, engaging, and effective platform where:
- **Teachers** can efficiently manage classrooms and provide quality education at scale
- **Students** can learn programming in an interactive, supportive environment
- **AI assistance** supplements (not replaces) human instruction
- **Collaboration** happens naturally through real-time features
- **Progress** is tracked comprehensively and transparently

## Core Concepts

### 1. Classroom-Centric Design
Everything revolves around virtual classrooms. Teachers create classrooms, students join them, and all activities (assignments, submissions, communication) happen within this context.

### 2. Real-Time Collaboration
WebSocket technology (Socket.IO) enables:
- Live code updates during sessions
- Instant messaging between teachers and students
- Real-time submission notifications
- Active session monitoring

### 3. AI-Enhanced Learning
Google Gemini AI integration provides:
- Intelligent code review and suggestions
- Bug detection and explanation
- Concept explanations tailored to the assignment context
- Performance optimization recommendations

### 4. Language-Agnostic Code Execution
The platform supports multiple programming languages:
- JavaScript/Node.js
- Python
- Java
- C++
- And more...

Code executes safely in isolated environments with timeout protection and resource limits.

### 5. Progressive Learning
Features support scaffolded learning:
- Difficulty levels for assignments
- Starter code templates
- Test case validation
- Progress tracking and analytics

## Key Features Summary

### For Teachers 👨‍🏫

**Classroom Management**
- Create unlimited virtual classrooms
- Generate unique join codes for student enrollment
- Manage student rosters and access control
- Monitor active sessions in real-time

**Assignment Creation & Management**
- Rich assignment editor with markdown support
- Multiple programming language support
- Custom test cases for automatic grading
- Starter code templates for guided learning
- Difficulty level classification
- Due date management

**Student Monitoring & Assessment**
- Live code viewing during active sessions
- Real-time submission tracking
- Comprehensive analytics dashboard
- Manual review and grading interface
- AI-generated code quality reports
- Progress tracking across assignments

**Communication**
- Direct messaging with students
- Class announcements
- Real-time chat during sessions

### For Students 👨‍🎓

**Learning Environment**
- Monaco-based code editor with:
  - Syntax highlighting
  - Auto-completion
  - Multi-language support
  - Dark/light themes
- In-browser code execution
- Assignment instructions side-by-side with code
- Test case validation feedback

**AI Assistant**
- Context-aware help based on current assignment
- Code explanation and debugging assistance
- Concept clarification
- Performance improvement suggestions
- Available 24/7

**Progress Tracking**
- Assignment completion status
- Submission history
- Test case pass rates
- Performance analytics
- Achievement tracking

**Collaboration**
- Join multiple classrooms
- Real-time messaging with teachers
- View assignment due dates
- Access to class announcements

## User Roles

### Teacher Role
**Responsibilities:**
- Create and manage classrooms
- Design coding assignments with test cases
- Monitor student progress in real-time
- Review and grade submissions
- Provide feedback and guidance
- Analyze class performance

**Access Rights:**
- Full control over their classrooms
- Create, edit, and delete assignments
- View all student submissions
- Access detailed analytics
- Launch and manage live sessions

### Student Role
**Responsibilities:**
- Join classrooms using join codes
- Complete assignments by deadlines
- Write and test code solutions
- Submit work for review
- Seek help from AI assistant
- Track personal progress

**Access Rights:**
- View enrolled classrooms
- Access assigned work
- Submit solutions
- View own grades and feedback
- Use AI assistant for learning
- Participate in live sessions

## Technology Overview

### Frontend Architecture
**Framework:** React 18+ with modern hooks
**Key Libraries:**
- `react-router-dom`: Client-side routing
- `@monaco-editor/react`: Code editor component
- `socket.io-client`: Real-time WebSocket communication
- `axios`: HTTP requests
- `react-hot-toast`: User notifications
- `recharts`: Data visualization
- `Material-UI`: UI components
- `Tailwind CSS`: Utility-first styling

**Architecture Pattern:** Component-based with Context API for state management
- `AuthContext`: User authentication state
- `SocketContext`: Real-time connection management
- `ThemeContext`: Dark/light mode preferences

### Backend Architecture
**Runtime:** Node.js 18+
**Framework:** Express.js
**Key Libraries:**
- `socket.io`: WebSocket server
- `mongoose`: MongoDB ODM
- `jsonwebtoken`: JWT authentication
- `bcryptjs`: Password hashing
- `express-validator`: Input validation
- `helmet`: Security headers
- `express-rate-limit`: Rate limiting
- `morgan`: HTTP logging

**Architecture Pattern:** MVC (Model-View-Controller)
- **Models**: Database schemas (User, Classroom, Assignment, etc.)
- **Controllers**: Business logic handlers
- **Routes**: API endpoint definitions
- **Services**: Reusable business logic (AI, code execution, sockets)
- **Middleware**: Authentication, validation, error handling

### Database
**System:** MongoDB (NoSQL document database)
**Key Collections:**
- `users`: Teacher and student accounts
- `classrooms`: Virtual classroom metadata
- `assignments`: Coding assignments with test cases
- `sessions`: Live learning sessions
- `messages`: Communication between users
- `submissionreviews`: Assignment submissions and grades

**Relationships:**
- User → Classrooms (many-to-many)
- Classroom → Assignments (one-to-many)
- Assignment → Submissions (one-to-many)
- User → Messages (one-to-many)

### External Services
1. **Google Gemini AI**: Intelligent code assistance and analysis
2. **Docker**: Containerization for consistent deployment
3. **MongoDB Atlas**: Optional cloud database hosting

## Project Structure

```
Codev_EDU/
├── client/                          # React frontend application
│   ├── public/                      # Static assets
│   │   └── index.html              # HTML template
│   ├── src/
│   │   ├── components/             # Reusable React components
│   │   │   ├── common/            # Shared components
│   │   │   │   ├── Header.js      # Navigation header
│   │   │   │   ├── Layout.js      # Page layout wrapper
│   │   │   │   ├── ProtectedRoute.js  # Auth guard
│   │   │   │   ├── CodeEditor/    # Code editor components
│   │   │   │   └── AiAssistant/   # AI helper interface
│   │   │   ├── student/           # Student-specific components
│   │   │   └── teacher/           # Teacher-specific components
│   │   ├── pages/                  # Page components (routes)
│   │   │   ├── HomePage.js        # Landing page
│   │   │   ├── LoginPage.js       # Authentication
│   │   │   ├── RegisterPage.js    # User registration
│   │   │   ├── DashboardPage.js   # User dashboard
│   │   │   ├── ClassroomPage.js   # Classroom view
│   │   │   ├── AssignmentPage.js  # Assignment details
│   │   │   ├── StudentWorkspacePage.js  # Student coding workspace
│   │   │   └── teacher/           # Teacher-specific pages
│   │   │       ├── TeacherDashboard.js
│   │   │       ├── ClassroomMonitor.js
│   │   │       └── SubmissionReviewPage.js
│   │   ├── contexts/              # React Context providers
│   │   │   ├── AuthContext.js     # Authentication state
│   │   │   ├── SocketContext.js   # WebSocket connection
│   │   │   └── ThemeContext.js    # Theme preferences
│   │   ├── services/              # API service layer
│   │   │   ├── api.js            # HTTP client configuration
│   │   │   ├── authService.js    # Authentication APIs
│   │   │   ├── classroomService.js
│   │   │   ├── assignmentService.js
│   │   │   └── aiService.js
│   │   ├── utils/                 # Utility functions
│   │   ├── styles/                # Global CSS and themes
│   │   ├── App.js                 # Root component
│   │   └── index.js              # Entry point
│   ├── package.json               # Frontend dependencies
│   └── tailwind.config.js         # Tailwind CSS configuration
│
├── server/                         # Node.js backend application
│   ├── models/                    # Mongoose schemas
│   │   ├── User.js               # User model
│   │   ├── Classroom.js          # Classroom model
│   │   ├── Assignment.js         # Assignment model
│   │   ├── Session.js            # Session model
│   │   ├── Message.js            # Message model
│   │   └── SubmissionReview.js   # Submission model
│   ├── controllers/               # Request handlers
│   │   ├── authController.js     # Authentication logic
│   │   ├── userController.js     # User management
│   │   ├── classroomController.js
│   │   ├── assignmentController.js
│   │   ├── sessionController.js
│   │   ├── messageController.js
│   │   ├── aiController.js       # AI integration
│   │   └── analyticsController.js
│   ├── routes/                    # API route definitions
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── classroomRoutes.js
│   │   ├── assignmentRoutes.js
│   │   ├── sessionRoutes.js
│   │   ├── messageRoutes.js
│   │   ├── aiRoutes.js
│   │   └── analyticsRoutes.js
│   ├── services/                  # Business logic services
│   │   ├── aiService.js          # Gemini AI integration
│   │   ├── codeExecutionService.js  # Code runner
│   │   └── socketHandler.js      # WebSocket logic
│   ├── middleware/                # Express middleware
│   │   ├── auth.js               # JWT verification
│   │   ├── errorHandler.js       # Error handling
│   │   ├── logger.js             # Request logging
│   │   └── validation.js         # Input validation
│   ├── config/                    # Configuration files
│   │   └── database.js           # MongoDB connection
│   ├── utils/                     # Utility functions
│   │   ├── catchAsync.js         # Async error wrapper
│   │   └── appError.js           # Custom error class
│   ├── server.js                  # Express app entry point
│   ├── package.json               # Backend dependencies
│   └── .env.example              # Environment variables template
│
├── docs/                          # Documentation (you are here!)
│   ├── PROJECT_OVERVIEW.md       # This file
│   ├── ARCHITECTURE.md           # System architecture details
│   ├── FEATURES.md               # Feature documentation
│   └── API_DOCUMENTATION.md      # API endpoint reference
│
├── docker-compose.yml             # Docker orchestration
├── .gitignore                     # Git ignore patterns
├── README.md                      # Quick start guide
├── CONTRIBUTING.md                # Contribution guidelines
├── GEMINI_API_SETUP.md           # AI setup instructions
└── LICENSE                        # MIT License

```

### Key Directories Explained

**`/client/src/components/`**: Houses all reusable UI components
- `common/`: Components used across both roles (headers, layouts, editors)
- `student/`: Student-specific UI elements
- `teacher/`: Teacher-specific UI elements

**`/client/src/pages/`**: Full-page components mapped to routes
- Each page represents a distinct view in the application
- Teacher pages are organized in a subdirectory

**`/client/src/contexts/`**: Global state management
- Provides data and functions to components via React Context API
- Prevents prop drilling

**`/server/models/`**: Database schema definitions
- Uses Mongoose for MongoDB modeling
- Includes validation and middleware hooks

**`/server/controllers/`**: Business logic implementation
- Handles requests from routes
- Interacts with models and services
- Returns responses

**`/server/services/`**: Reusable business logic
- Complex operations abstracted from controllers
- AI integration, code execution, WebSocket handling

## Getting Started

### Quick Start for Developers

1. **Clone the repository**
   ```bash
   git clone https://github.com/akkkshat07/Codev_EDU.git
   cd Codev_EDU
   ```

2. **Set up environment variables**
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   # Edit .env files with your configuration
   ```

3. **Start with Docker (Recommended)**
   ```bash
   docker-compose up -d --build
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000
   - MongoDB: localhost:27017

### Quick Start for Users

1. **Register an account** at http://localhost:3000/register
2. **Choose your role**: Teacher or Student
3. **Teachers**: Create a classroom and share the join code
4. **Students**: Join a classroom using the provided code
5. **Start learning/teaching** with real-time collaboration!

## Next Steps

- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for technical architecture details
- Check [FEATURES.md](./FEATURES.md) for comprehensive feature documentation
- Review [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API endpoint reference
- See [CONTRIBUTING.md](../CONTRIBUTING.md) to contribute to the project
- Visit [README.md](../README.md) for installation and deployment guides

## Project Statistics

- **Languages Supported**: 8+ (JavaScript, Python, Java, C++, C, Ruby, Go, PHP)
- **Real-time Features**: WebSocket-based instant updates
- **AI Integration**: Google Gemini Pro for intelligent assistance
- **Database**: MongoDB for flexible, scalable data storage
- **Security**: JWT authentication, bcrypt password hashing, rate limiting
- **Containerization**: Full Docker support for easy deployment

## License

This project is licensed under the MIT License. See [LICENSE](../LICENSE) for details.

---

**Made with ❤️ for the coding education community**
