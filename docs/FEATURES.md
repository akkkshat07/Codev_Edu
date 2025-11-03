# CODEV-Edu Features Documentation

## 📚 Table of Contents
- [Overview](#overview)
- [Authentication & User Management](#authentication--user-management)
- [Classroom Management](#classroom-management)
- [Assignment System](#assignment-system)
- [Code Editor & Execution](#code-editor--execution)
- [AI-Powered Features](#ai-powered-features)
- [Real-Time Collaboration](#real-time-collaboration)
- [Analytics & Progress Tracking](#analytics--progress-tracking)
- [Communication System](#communication-system)
- [User Interface Features](#user-interface-features)

## Overview

CODEV-Edu is packed with features designed to make coding education interactive, engaging, and effective. This document provides detailed information about each feature, how it works, and how to use it.

## Authentication & User Management

### User Registration
**Description**: New users can register as either teachers or students with email-based authentication.

**Features**:
- Email validation
- Strong password requirements (minimum 6 characters)
- Role selection (teacher/student)
- Automatic profile creation
- Email uniqueness enforcement

**How to Use**:
1. Navigate to `/register`
2. Fill in name, email, password
3. Select role (teacher or student)
4. Submit the form
5. Automatically logged in upon successful registration

**Technical Details**:
- Passwords hashed with bcrypt (10 salt rounds)
- JWT token generated upon registration
- Token stored in localStorage
- User document created in MongoDB

### User Login
**Description**: Secure login system with JWT token-based authentication.

**Features**:
- Email and password validation
- JWT token generation
- Refresh token support
- "Remember me" functionality
- Automatic token refresh

**How to Use**:
1. Navigate to `/login`
2. Enter email and password
3. (Optional) Check "Remember me"
4. Submit credentials
5. Redirected to dashboard

**Technical Details**:
- JWT tokens with configurable expiration (default 7 days)
- Refresh tokens for extended sessions (30 days)
- Secure token storage
- Automatic logout on token expiration

### Profile Management
**Description**: Users can view and update their profile information.

**Features**:
- View profile details
- Update name
- Change password
- View last login time
- Account activity history

**API Endpoints**:
```
GET /api/auth/me - Get current user profile
PUT /api/users/profile - Update profile
PUT /api/users/password - Change password
```

## Classroom Management

### Classroom Creation (Teacher Only)
**Description**: Teachers can create virtual classrooms for organizing students and assignments.

**Features**:
- Unlimited classroom creation
- Custom classroom names and descriptions
- Automatic join code generation (6-character unique code)
- Classroom activation/deactivation
- Student enrollment management

**How to Use**:
1. Navigate to teacher dashboard
2. Click "Create Classroom"
3. Enter classroom name and description
4. Submit the form
5. Share the generated join code with students

**Technical Details**:
- Unique join codes generated using UUID
- Teacher automatically assigned as classroom owner
- Indexed for fast lookups
- Soft delete support

### Joining Classrooms (Student)
**Description**: Students can join classrooms using unique join codes.

**Features**:
- Join code validation
- Duplicate enrollment prevention
- Instant classroom access
- Automatic enrollment notification
- Multiple classroom membership

**How to Use**:
1. Get join code from teacher
2. Navigate to dashboard
3. Click "Join Classroom"
4. Enter the join code
5. Submit to join the classroom

**Technical Details**:
- Case-insensitive join code matching
- Real-time notification to teacher
- Student added to classroom roster
- Immediate access to assignments

### Classroom Dashboard
**Description**: Comprehensive view of classroom information and activities.

**Features**:
- Student roster with avatars
- Assignment list with status
- Recent activity feed
- Quick actions menu
- Classroom statistics

**Teacher View**:
- All enrolled students
- All assignments (published and drafts)
- Student submission status
- Performance metrics
- Classroom settings

**Student View**:
- Assigned work
- Due dates
- Submission status
- Grades and feedback
- Class announcements

## Assignment System

### Assignment Creation (Teacher)
**Description**: Rich assignment creation interface for designing coding challenges.

**Features**:
- **Basic Information**:
  - Title and description
  - Instructions with markdown support
  - Due date selection
  - Difficulty level (Easy/Medium/Hard)
  
- **Technical Configuration**:
  - Programming language selection
  - Starter code templates
  - Custom test cases
  - Point allocation
  - Auto-grading setup

- **Test Cases**:
  - Input/output pairs
  - Expected results
  - Point values
  - Hidden test cases (optional)

**How to Use**:
1. Navigate to classroom
2. Click "Create Assignment"
3. Fill in assignment details
4. Set programming language
5. Add starter code (optional)
6. Define test cases
7. Set due date
8. Publish or save as draft

**Technical Details**:
- Rich text editor for instructions
- Syntax highlighting in code areas
- Test case validation
- Auto-save drafts
- Version history

**API Endpoints**:
```
POST /api/assignments - Create assignment
PUT /api/assignments/:id - Update assignment
DELETE /api/assignments/:id - Delete assignment
GET /api/assignments/:id - Get assignment details
```

### Assignment Viewing (Student)
**Description**: Students can view assignment details and requirements.

**Features**:
- Clear instruction display
- Syntax-highlighted starter code
- Test case visibility (public only)
- Due date countdown
- Submission status indicator
- Previous submission history

**How to Use**:
1. Navigate to classroom
2. Click on assignment
3. Review instructions
4. View test cases
5. Click "Start Working" to open workspace

### Assignment Submission
**Description**: Students submit code solutions for teacher review and grading.

**Features**:
- Code editor integration
- Real-time code execution
- Test case validation
- Multiple submission attempts
- Submission history
- Late submission tracking

**Submission Process**:
1. Write code in editor
2. Test code with "Run Code"
3. Verify test case results
4. Click "Submit Assignment"
5. Confirm submission
6. View submission receipt

**Technical Details**:
- Code stored with timestamp
- Test results recorded
- AI analysis triggered automatically
- Teacher notified in real-time
- Submission immutable after creation

### Auto-Grading System
**Description**: Automatic grading based on test case results.

**Features**:
- Instant feedback
- Test case pass/fail tracking
- Percentage calculation
- Partial credit support
- Detailed test results
- Performance metrics

**Grading Logic**:
```
Grade = (Passed Test Cases / Total Test Cases) × 100
Points = Sum of points for passed test cases
```

**Test Case Execution**:
1. Run student code with test input
2. Capture output
3. Compare with expected output
4. Calculate points earned
5. Generate detailed report

## Code Editor & Execution

### Monaco Code Editor
**Description**: Professional-grade code editor powered by Monaco (VS Code's editor).

**Features**:
- **Syntax Highlighting**: 50+ languages
- **IntelliSense**: Auto-completion
- **Error Detection**: Real-time linting
- **Code Folding**: Collapse/expand blocks
- **Find & Replace**: Search functionality
- **Multiple Cursors**: Edit multiple lines
- **Bracket Matching**: Auto-closing brackets
- **Theme Support**: Light and dark themes

**Supported Languages**:
- JavaScript/Node.js
- Python
- Java
- C++
- C
- Ruby
- Go
- PHP
- TypeScript
- And more...

**Editor Configuration**:
```javascript
{
  fontSize: 14,
  minimap: { enabled: true },
  automaticLayout: true,
  scrollBeyondLastLine: false,
  wordWrap: 'on',
  theme: 'vs-dark' | 'vs-light'
}
```

### Code Execution Engine
**Description**: Safe, sandboxed code execution environment.

**Features**:
- **Multi-Language Support**: Execute code in various languages
- **Sandbox Environment**: Isolated execution
- **Timeout Protection**: 5-second limit
- **Input Support**: Provide stdin input
- **Output Capture**: stdout and stderr
- **Error Handling**: Graceful error messages
- **Execution Time Tracking**: Performance metrics

**Execution Flow**:
```
1. Validate code and language
2. Create temporary file
3. Spawn isolated child process
4. Set timeout and resource limits
5. Execute code
6. Capture output
7. Clean up temporary files
8. Return results
```

**Safety Features**:
- Process isolation
- Time limits (5 seconds)
- Memory constraints
- File system restrictions
- Network access disabled

**API Endpoint**:
```
POST /api/code/execute
Body: {
  code: string,
  language: string,
  input?: string
}
Response: {
  output: string,
  error?: string,
  executionTime: number
}
```

### Test Case Runner
**Description**: Automated test execution for assignment validation.

**Features**:
- Multiple test case execution
- Parallel test running (optional)
- Input/output comparison
- Timeout per test case
- Detailed result reporting
- Pass/fail statistics

**Test Result Format**:
```javascript
{
  passed: boolean,
  input: string,
  output: string,
  expectedOutput: string,
  executionTime: number,
  error?: string
}
```

## AI-Powered Features

### AI Code Assistant
**Description**: Intelligent coding assistant powered by Google Gemini AI.

**Core Capabilities**:
1. **Code Explanation**: Understand what code does
2. **Bug Detection**: Find and fix errors
3. **Code Improvement**: Performance optimization
4. **Concept Learning**: Understand programming concepts
5. **Debugging Help**: Step-by-step problem solving

### Ask AI Feature
**Description**: General-purpose AI assistant for coding questions.

**Use Cases**:
- "How do I implement a binary search?"
- "Explain recursion with an example"
- "What's the difference between let and const?"
- "How do I handle errors in async functions?"

**How to Use**:
1. Open AI Assistant panel
2. Type your question
3. Click "Ask AI"
4. Receive contextual answer
5. Follow-up questions supported

**Technical Details**:
- Context-aware responses
- Assignment-specific guidance
- Code examples included
- Markdown formatting
- Response caching

**API Endpoint**:
```
POST /api/ai/ask
Body: {
  question: string,
  context?: {
    assignment: object,
    code: string
  }
}
```

### Find Bugs Feature
**Description**: AI-powered bug detection and explanation.

**Features**:
- Syntax error detection
- Logic error identification
- Common mistake recognition
- Fix suggestions
- Best practice recommendations

**How to Use**:
1. Write/paste code in editor
2. Click "Find Bugs" in AI panel
3. AI analyzes code
4. Receive list of issues
5. Apply suggested fixes

**Bug Report Format**:
```javascript
{
  bugs: [
    {
      line: number,
      description: string,
      severity: "error" | "warning" | "info",
      suggestion: string,
      example?: string
    }
  ],
  summary: string
}
```

### Explain Code Feature
**Description**: Get detailed explanations of code functionality.

**Features**:
- Line-by-line explanations
- Function purpose description
- Algorithm explanation
- Complexity analysis
- Use case examples

**How to Use**:
1. Select code to explain
2. Click "Explain Code"
3. AI provides explanation
4. Includes examples
5. Links to documentation

### Improve Code Feature
**Description**: Suggestions for code quality and performance improvements.

**Analysis Areas**:
- **Performance**: Algorithm optimization
- **Readability**: Naming and structure
- **Best Practices**: Language-specific conventions
- **Error Handling**: Exception management
- **Security**: Common vulnerabilities

**Improvement Report**:
```javascript
{
  improvements: [
    {
      category: string,
      issue: string,
      suggestion: string,
      beforeCode: string,
      afterCode: string,
      impact: "high" | "medium" | "low"
    }
  ],
  overallScore: number
}
```

### AI Code Review (Teacher Feature)
**Description**: Automated code quality assessment for submissions.

**Review Criteria**:
1. Code organization and structure
2. Variable naming and consistency
3. Algorithm efficiency
4. Error handling
5. Code comments and documentation
6. Best practices adherence
7. Security considerations

**How It Works**:
1. Student submits assignment
2. AI automatically reviews code
3. Generates detailed feedback
4. Teacher receives AI report
5. Teacher adds manual feedback
6. Combined review sent to student

**AI Review Report**:
- Overall quality score (0-100)
- Strengths identified
- Areas for improvement
- Specific suggestions
- Code examples
- Learning resources

## Real-Time Collaboration

### Live Sessions
**Description**: Real-time interactive learning sessions.

**Features**:
- Live code sharing
- Real-time updates
- Participant tracking
- Session recording
- Screen sharing (teacher)
- Live chat

**Teacher Capabilities**:
- Start/end sessions
- View all student code
- Monitor student activity
- Send real-time messages
- Share screen/code
- Take attendance

**Student Capabilities**:
- Join active sessions
- View shared content
- Live code editing
- Real-time chat
- Ask questions
- View peers (optional)

**Session Flow**:
```
1. Teacher starts session
2. Students receive notification
3. Students join session
4. Real-time collaboration begins
5. Teacher monitors progress
6. Session ends
7. Summary generated
```

### WebSocket Events
**Description**: Real-time communication events.

**Key Events**:
- `session-started`: Session begins
- `user-joined`: Participant joins
- `user-left`: Participant leaves
- `code-updated`: Code changes
- `message-sent`: Chat message
- `submission-created`: New submission
- `session-ended`: Session ends

### Live Code Monitoring (Teacher)
**Description**: Real-time view of student code during sessions.

**Features**:
- View all student code
- Live syntax highlighting
- Update notifications
- Filter by student
- Code comparison
- Activity timestamps

**Use Cases**:
- Identify struggling students
- Provide immediate help
- Monitor progress
- Detect plagiarism
- Track engagement

## Analytics & Progress Tracking

### Student Analytics
**Description**: Comprehensive student performance metrics.

**Metrics Tracked**:
- Assignment completion rate
- Average grades
- Test case pass rate
- Time spent coding
- Submission frequency
- Improvement trends
- Skill progression

**Dashboard Widgets**:
- Performance chart (line graph)
- Assignment status (pie chart)
- Recent submissions (table)
- Grade distribution
- Time analytics
- Strengths/weaknesses

### Classroom Analytics (Teacher)
**Description**: Class-wide performance insights.

**Analytics Provided**:
- **Overview**:
  - Total students
  - Total assignments
  - Average completion rate
  - Average class grade
  
- **Performance Trends**:
  - Submission timeline
  - Grade distribution
  - Difficulty analysis
  - Topic performance
  
- **Student Insights**:
  - Top performers
  - Students needing help
  - Engagement metrics
  - Progress tracking

**Visual Reports**:
- Line charts for trends
- Bar charts for comparisons
- Pie charts for distribution
- Heat maps for activity
- Tables for detailed data

### AI-Powered Recommendations
**Description**: Intelligent teaching suggestions based on analytics.

**Recommendation Types**:
- Students needing attention
- Topic reinforcement suggestions
- Pacing recommendations
- Resource suggestions
- Intervention strategies

**How It Works**:
1. Analyze class performance data
2. Identify patterns and trends
3. Generate actionable insights
4. Provide specific recommendations
5. Update based on new data

## Communication System

### In-App Messaging
**Description**: Real-time chat system within classrooms.

**Features**:
- Direct messaging
- Group announcements
- File sharing (limited)
- Message history
- Read receipts
- Typing indicators
- Emoji support

**Message Types**:
- **Text**: Standard messages
- **Announcement**: Teacher broadcasts
- **System**: Automated notifications

**How to Use**:
1. Navigate to Messages panel
2. Select recipient/classroom
3. Type message
4. Send (Enter or button)
5. View in conversation thread

### Notifications
**Description**: Real-time notification system for important events.

**Notification Types**:
- New assignment posted
- Assignment due soon
- Submission received
- Grade published
- Session starting
- New message
- Classroom updates

**Delivery Methods**:
- In-app toast notifications
- Notification center
- WebSocket push
- Email (configurable)

### Teacher-Student Communication
**Description**: Direct communication channels.

**Features**:
- One-on-one messaging
- Submission comments
- Feedback threads
- Office hours scheduling
- Help requests

## User Interface Features

### Dashboard
**Description**: Personalized home page for users.

**Student Dashboard**:
- Enrolled classrooms
- Upcoming assignments
- Recent grades
- Progress overview
- Quick actions

**Teacher Dashboard**:
- Managed classrooms
- Recent submissions
- Analytics overview
- Quick classroom access
- Pending reviews

### Theme Support
**Description**: Dark and light mode themes.

**Features**:
- Toggle between themes
- Persistent preference
- Automatic editor theme sync
- System theme detection
- Smooth transitions

**How to Use**:
1. Click theme toggle icon
2. Theme changes immediately
3. Preference saved
4. All views updated
5. Editor syncs automatically

### Responsive Design
**Description**: Mobile-friendly interface.

**Features**:
- Mobile-optimized layouts
- Touch-friendly controls
- Responsive breakpoints
- Progressive Web App support
- Offline capabilities (limited)

**Breakpoints**:
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Accessibility Features
**Description**: Inclusive design for all users.

**Features**:
- Keyboard navigation
- Screen reader support
- High contrast mode
- Adjustable font sizes
- Focus indicators
- ARIA labels

### Search & Filtering
**Description**: Find content quickly.

**Search Capabilities**:
- Classroom search
- Assignment search
- Student search
- Submission search
- Message search

**Filters**:
- Date ranges
- Status (completed, pending)
- Difficulty levels
- Languages
- Tags

---

## Feature Roadmap

### Coming Soon
- Video call integration
- Plagiarism detection
- Advanced analytics
- Mobile apps (iOS/Android)
- LMS integration
- Gamification features
- Multi-language support
- Code templates library

### Under Consideration
- Peer code review
- Collaborative coding
- Version control integration
- Advanced AI tutoring
- Virtual whiteboards
- Screen recording
- Auto-save drafts
- Export functionality

---

For more information on how to use these features, see the [README.md](../README.md) or visit our documentation site.
