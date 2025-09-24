# CODEV-Edu

A comprehensive pedagogical platform for programming education, designed to create an effective virtual classroom experience for both teachers and students.

## 🎯 Project Vision

CODEV-Edu is a strategic evolution from a general-purpose collaborative editor into a specialized platform that addresses specific pain points in programming education. It provides teachers with powerful monitoring and assistance tools while giving students a focused, confidence-building environment with intelligent, on-demand support.

## 🌟 Features

### For Educators
- **Intelligent Classroom Dashboard**: Real-time view of all student code
- **Struggle Detection**: Automatic flagging of students who may be stuck
- **Observe & Assist Mode**: Seamlessly join student sessions to provide help
- **Smart Assignment Management**: Create and distribute assignments with starter code
- **Automated Testing**: Define test cases for instant feedback

### For Students
- **AI Teaching Assistant**: Socratic method-based help system
- **Focused Workspace**: Isolated coding environment with direct teacher support
- **Virtual Hand Raise**: Discreet assistance requests
- **Real-time Collaboration**: Seamless teacher-student interaction

## 🏗️ Tech Stack

- **Frontend**: React, Socket.IO-client, Monaco Editor
- **Backend**: Node.js, Express, Socket.IO
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with bcrypt
- **AI Integration**: Google Gemini API
- **Deployment**: Docker & Docker Compose

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or later)
- MongoDB
- Git

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd codev-edu
```

2. Install backend dependencies
```bash
cd server
npm install
```

3. Install frontend dependencies
```bash
cd ../client
npm install
```

4. Set up environment variables
```bash
# Create .env file in server directory
cp .env.example .env
# Edit .env with your configuration
```

5. Start the development servers
```bash
# Backend (from server directory)
npm run dev

# Frontend (from client directory)
npm start
```

## 📁 Project Structure

```
codev-edu/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   └── services/
├── server/                 # Node.js backend
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── middleware/
├── shared/                 # Shared utilities
└── docker-compose.yml      # Container orchestration
```

## 🔧 Development

### Running Tests
```bash
# Backend tests
cd server && npm test

# Frontend tests
cd client && npm test
```

### Docker Development
```bash
docker-compose up -d
```

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📧 Contact

For questions or support, please contact [your-email@example.com]
