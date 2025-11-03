# CODEV-Edu API Documentation

## 📡 Table of Contents
- [Overview](#overview)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
  - [Authentication Endpoints](#authentication-endpoints)
  - [User Endpoints](#user-endpoints)
  - [Classroom Endpoints](#classroom-endpoints)
  - [Assignment Endpoints](#assignment-endpoints)
  - [Session Endpoints](#session-endpoints)
  - [Message Endpoints](#message-endpoints)
  - [AI Endpoints](#ai-endpoints)
  - [Analytics Endpoints](#analytics-endpoints)
  - [Submission Review Endpoints](#submission-review-endpoints)
- [WebSocket Events](#websocket-events)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)

## Overview

The CODEV-Edu API is a RESTful API built with Node.js and Express. All endpoints return JSON responses and require authentication via JWT tokens (except public endpoints).

**Base URL**: `http://localhost:5000/api` (development)

**Content Type**: `application/json`

**Authentication**: Bearer token in Authorization header

## Authentication

### JWT Token Format

All authenticated requests must include a JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

### Token Lifecycle

- **Access Token**: Valid for 7 days (configurable)
- **Refresh Token**: Valid for 30 days (configurable)
- Tokens are returned on successful login/registration

## API Endpoints

### Authentication Endpoints

#### Register User

Create a new user account.

```http
POST /api/auth/register
```

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "teacher"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "token": "jwt_token_here",
  "refreshToken": "refresh_token_here",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "teacher",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Validation Rules**:
- Name: Required, max 50 characters
- Email: Required, valid email format, unique
- Password: Required, min 6 characters
- Role: Required, must be "teacher" or "student"

---

#### Login User

Authenticate and receive JWT token.

```http
POST /api/auth/login
```

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "token": "jwt_token_here",
  "refreshToken": "refresh_token_here",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "teacher",
    "lastLogin": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Response** (401 Unauthorized):
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

---

#### Refresh Token

Get a new access token using refresh token.

```http
POST /api/auth/refresh
```

**Request Body**:
```json
{
  "refreshToken": "refresh_token_here"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "token": "new_jwt_token_here"
}
```

---

#### Get Current User

Get authenticated user's profile.

```http
GET /api/auth/me
```

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Response** (200 OK):
```json
{
  "success": true,
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "teacher",
    "isActive": true,
    "lastLogin": "2024-01-01T00:00:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### User Endpoints

#### Update Profile

Update user profile information.

```http
PUT /api/users/profile
```

**Request Body**:
```json
{
  "name": "John Smith"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "user": {
    "_id": "user_id",
    "name": "John Smith",
    "email": "john@example.com",
    "role": "teacher"
  }
}
```

---

#### Change Password

Change user password.

```http
PUT /api/users/password
```

**Request Body**:
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

---

### Classroom Endpoints

#### List Classrooms

Get all classrooms for authenticated user.

```http
GET /api/classrooms
```

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response** (200 OK):
```json
{
  "success": true,
  "classrooms": [
    {
      "_id": "classroom_id",
      "name": "Introduction to JavaScript",
      "description": "Learn JS fundamentals",
      "teacher": {
        "_id": "teacher_id",
        "name": "John Doe"
      },
      "students": ["student_id_1", "student_id_2"],
      "joinCode": "ABC123",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

---

#### Create Classroom

Create a new classroom (teacher only).

```http
POST /api/classrooms
```

**Request Body**:
```json
{
  "name": "Advanced Python",
  "description": "Master Python programming"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "classroom": {
    "_id": "classroom_id",
    "name": "Advanced Python",
    "description": "Master Python programming",
    "teacher": "teacher_id",
    "students": [],
    "joinCode": "XYZ789",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

#### Get Classroom

Get classroom details by ID.

```http
GET /api/classrooms/:id
```

**Response** (200 OK):
```json
{
  "success": true,
  "classroom": {
    "_id": "classroom_id",
    "name": "Advanced Python",
    "description": "Master Python programming",
    "teacher": {
      "_id": "teacher_id",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "students": [
      {
        "_id": "student_id",
        "name": "Jane Smith",
        "email": "jane@example.com"
      }
    ],
    "joinCode": "XYZ789",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

#### Update Classroom

Update classroom information (teacher only).

```http
PUT /api/classrooms/:id
```

**Request Body**:
```json
{
  "name": "Advanced Python Programming",
  "description": "Updated description",
  "isActive": true
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "classroom": {
    "_id": "classroom_id",
    "name": "Advanced Python Programming",
    "description": "Updated description",
    "isActive": true
  }
}
```

---

#### Delete Classroom

Delete a classroom (teacher only).

```http
DELETE /api/classrooms/:id
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Classroom deleted successfully"
}
```

---

#### Join Classroom

Join a classroom using join code (student only).

```http
POST /api/classrooms/join
```

**Request Body**:
```json
{
  "joinCode": "ABC123"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Successfully joined classroom",
  "classroom": {
    "_id": "classroom_id",
    "name": "Introduction to JavaScript",
    "teacher": {
      "name": "John Doe"
    }
  }
}
```

---

### Assignment Endpoints

#### List Assignments

Get all assignments for a classroom.

```http
GET /api/assignments/classroom/:classroomId
```

**Query Parameters**:
- `status` (optional): Filter by status ("published", "draft")
- `language` (optional): Filter by programming language

**Response** (200 OK):
```json
{
  "success": true,
  "assignments": [
    {
      "_id": "assignment_id",
      "classroom": "classroom_id",
      "title": "Binary Search Implementation",
      "instructions": "Implement binary search algorithm",
      "language": "javascript",
      "difficulty": "medium",
      "starterCode": "function binarySearch(arr, target) {\n  // Your code here\n}",
      "testCases": [
        {
          "input": "[1,2,3,4,5], 3",
          "expectedOutput": "2",
          "points": 10
        }
      ],
      "dueDate": "2024-02-01T00:00:00.000Z",
      "createdBy": "teacher_id",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

#### Create Assignment

Create a new assignment (teacher only).

```http
POST /api/assignments
```

**Request Body**:
```json
{
  "classroom": "classroom_id",
  "title": "Binary Search Implementation",
  "instructions": "Implement binary search algorithm",
  "language": "javascript",
  "difficulty": "medium",
  "starterCode": "function binarySearch(arr, target) {\n  // Your code here\n}",
  "testCases": [
    {
      "input": "[1,2,3,4,5], 3",
      "expectedOutput": "2",
      "points": 10
    }
  ],
  "dueDate": "2024-02-01T00:00:00.000Z"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "assignment": {
    "_id": "assignment_id",
    "classroom": "classroom_id",
    "title": "Binary Search Implementation",
    "language": "javascript",
    "difficulty": "medium",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

#### Get Assignment

Get assignment details by ID.

```http
GET /api/assignments/:id
```

**Response** (200 OK):
```json
{
  "success": true,
  "assignment": {
    "_id": "assignment_id",
    "title": "Binary Search Implementation",
    "instructions": "Implement binary search algorithm",
    "language": "javascript",
    "difficulty": "medium",
    "starterCode": "function binarySearch(arr, target) {...}",
    "testCases": [...],
    "dueDate": "2024-02-01T00:00:00.000Z"
  }
}
```

---

#### Update Assignment

Update assignment (teacher only).

```http
PUT /api/assignments/:id
```

**Request Body**: Same as create assignment

**Response** (200 OK):
```json
{
  "success": true,
  "assignment": {
    "_id": "assignment_id",
    "title": "Updated Title",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  }
}
```

---

#### Delete Assignment

Delete an assignment (teacher only).

```http
DELETE /api/assignments/:id
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Assignment deleted successfully"
}
```

---

#### Submit Assignment

Submit assignment solution (student only).

```http
POST /api/assignments/:id/submit
```

**Request Body**:
```json
{
  "code": "function binarySearch(arr, target) {\n  let left = 0;\n  let right = arr.length - 1;\n  ...\n}",
  "language": "javascript"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "submission": {
    "_id": "submission_id",
    "assignment": "assignment_id",
    "student": "student_id",
    "code": "...",
    "testResults": [
      {
        "passed": true,
        "input": "[1,2,3,4,5], 3",
        "output": "2",
        "expectedOutput": "2"
      }
    ],
    "grade": 100,
    "aiAnalysis": "Well-structured implementation...",
    "submittedAt": "2024-01-01T12:00:00.000Z"
  }
}
```

---

### Session Endpoints

#### List Sessions

Get all sessions for a classroom.

```http
GET /api/sessions?classroomId=<classroom_id>
```

**Response** (200 OK):
```json
{
  "success": true,
  "sessions": [
    {
      "_id": "session_id",
      "classroom": "classroom_id",
      "teacher": "teacher_id",
      "title": "Live Coding Session",
      "startTime": "2024-01-01T10:00:00.000Z",
      "endTime": "2024-01-01T11:00:00.000Z",
      "isActive": false,
      "participants": ["student_id_1", "student_id_2"]
    }
  ]
}
```

---

#### Create Session

Start a new live session (teacher only).

```http
POST /api/sessions
```

**Request Body**:
```json
{
  "classroom": "classroom_id",
  "title": "Live Coding Session",
  "description": "Practice algorithms together"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "session": {
    "_id": "session_id",
    "classroom": "classroom_id",
    "teacher": "teacher_id",
    "title": "Live Coding Session",
    "startTime": "2024-01-01T10:00:00.000Z",
    "isActive": true,
    "participants": []
  }
}
```

---

#### End Session

End an active session (teacher only).

```http
PUT /api/sessions/:id/end
```

**Response** (200 OK):
```json
{
  "success": true,
  "session": {
    "_id": "session_id",
    "endTime": "2024-01-01T11:00:00.000Z",
    "isActive": false,
    "duration": 3600
  }
}
```

---

### Message Endpoints

#### Get Messages

Get messages for a classroom.

```http
GET /api/messages/classroom/:classroomId
```

**Query Parameters**:
- `limit` (optional): Number of messages (default: 50)
- `before` (optional): Get messages before timestamp

**Response** (200 OK):
```json
{
  "success": true,
  "messages": [
    {
      "_id": "message_id",
      "classroom": "classroom_id",
      "sender": {
        "_id": "user_id",
        "name": "John Doe",
        "role": "teacher"
      },
      "content": "Welcome to the class!",
      "type": "announcement",
      "createdAt": "2024-01-01T10:00:00.000Z"
    }
  ]
}
```

---

#### Send Message

Send a message to classroom.

```http
POST /api/messages
```

**Request Body**:
```json
{
  "classroom": "classroom_id",
  "content": "Hello everyone!",
  "type": "text"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": {
    "_id": "message_id",
    "classroom": "classroom_id",
    "sender": "user_id",
    "content": "Hello everyone!",
    "type": "text",
    "createdAt": "2024-01-01T10:00:00.000Z"
  }
}
```

---

### AI Endpoints

#### Ask AI

Ask AI a general question.

```http
POST /api/ai/ask
```

**Request Body**:
```json
{
  "question": "How do I implement a linked list in JavaScript?",
  "context": {
    "assignment": "assignment_id",
    "code": "current code here"
  }
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "answer": "A linked list in JavaScript can be implemented using classes...",
  "examples": ["..."]
}
```

---

#### Find Bugs

Analyze code for bugs.

```http
POST /api/ai/find-bug
```

**Request Body**:
```json
{
  "code": "function example() {...}",
  "language": "javascript"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "bugs": [
    {
      "line": 5,
      "description": "Variable 'x' is used before declaration",
      "severity": "error",
      "suggestion": "Declare 'x' before using it"
    }
  ]
}
```

---

#### Explain Code

Get code explanation.

```http
POST /api/ai/explain
```

**Request Body**:
```json
{
  "code": "function binarySearch(arr, target) {...}",
  "language": "javascript"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "explanation": "This function implements the binary search algorithm..."
}
```

---

#### Improve Code

Get code improvement suggestions.

```http
POST /api/ai/improve
```

**Request Body**:
```json
{
  "code": "function example() {...}",
  "language": "javascript"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "improvements": [
    {
      "category": "performance",
      "suggestion": "Use const instead of let for immutable variables",
      "beforeCode": "let x = 5;",
      "afterCode": "const x = 5;"
    }
  ]
}
```

---

### Analytics Endpoints

#### Get Classroom Analytics

Get analytics for a classroom (teacher only).

```http
GET /api/analytics/classroom/:classroomId
```

**Response** (200 OK):
```json
{
  "success": true,
  "analytics": {
    "totalStudents": 25,
    "totalAssignments": 10,
    "averageGrade": 85.5,
    "completionRate": 92,
    "performanceTrend": [...],
    "topPerformers": [...],
    "strugglingStudents": [...]
  }
}
```

---

#### Get Student Analytics

Get analytics for a specific student.

```http
GET /api/analytics/student/:studentId
```

**Response** (200 OK):
```json
{
  "success": true,
  "analytics": {
    "totalAssignments": 10,
    "completed": 8,
    "averageGrade": 88,
    "grades": [...],
    "progressTrend": [...],
    "strengths": ["algorithms", "data structures"],
    "improvements": ["error handling"]
  }
}
```

---

### Submission Review Endpoints

#### Get Submissions

Get all submissions for an assignment (teacher).

```http
GET /api/submission-reviews/assignment/:assignmentId
```

**Response** (200 OK):
```json
{
  "success": true,
  "submissions": [
    {
      "_id": "submission_id",
      "student": {
        "_id": "student_id",
        "name": "Jane Doe"
      },
      "grade": 95,
      "submittedAt": "2024-01-01T12:00:00.000Z",
      "reviewed": true
    }
  ]
}
```

---

#### Review Submission

Add manual review to submission (teacher).

```http
PUT /api/submission-reviews/:id
```

**Request Body**:
```json
{
  "grade": 95,
  "feedback": "Excellent work! Consider edge cases.",
  "reviewed": true
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "submission": {
    "_id": "submission_id",
    "grade": 95,
    "feedback": "Excellent work!",
    "reviewedAt": "2024-01-02T10:00:00.000Z"
  }
}
```

---

## WebSocket Events

### Client → Server Events

#### `join-classroom`
Join a classroom room.
```javascript
socket.emit('join-classroom', { classroomId: 'classroom_id' });
```

#### `code-update`
Send code changes during live session.
```javascript
socket.emit('code-update', { 
  classroomId: 'classroom_id',
  code: 'function example() {...}'
});
```

#### `send-message`
Send chat message.
```javascript
socket.emit('send-message', {
  classroomId: 'classroom_id',
  content: 'Hello!'
});
```

### Server → Client Events

#### `user-joined`
User joined classroom.
```javascript
socket.on('user-joined', (data) => {
  // data: { userId, userName, role }
});
```

#### `code-updated`
Code was updated by user.
```javascript
socket.on('code-updated', (data) => {
  // data: { userId, code, timestamp }
});
```

#### `new-submission`
New assignment submission.
```javascript
socket.on('new-submission', (data) => {
  // data: { assignmentId, studentId, submissionId }
});
```

---

## Error Handling

### Error Response Format

```json
{
  "success": false,
  "error": "Error message here",
  "code": "ERROR_CODE",
  "details": {}
}
```

### Common Error Codes

| Status Code | Meaning |
|------------|---------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate resource |
| 422 | Unprocessable Entity - Validation failed |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

---

## Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 per IP
- **Headers**:
  - `X-RateLimit-Limit`: Request limit
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Reset timestamp

---

For more information, see the [README.md](../README.md) or contact support.
