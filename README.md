# 🎓 CODEV-Edu - Interactive Coding Education Platform

A modern, full-stack educational platform designed for interactive coding instruction, featuring real-time collaboration, AI-powered assistance, and comprehensive classroom management tools.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-18+-61DAFB.svg)
![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-6+-green.svg)

## 📖 Comprehensive Documentation

For detailed information about the project, please visit our **[Documentation Directory](./docs/)**:

- 📘 **[Project Overview](./docs/PROJECT_OVERVIEW.md)** - Complete project introduction, vision, and structure
- 🏗️ **[Architecture Guide](./docs/ARCHITECTURE.md)** - System architecture, data flow, and technical design
- ✨ **[Features Documentation](./docs/FEATURES.md)** - Detailed feature descriptions and usage guides
- 🔌 **[API Reference](./docs/API_DOCUMENTATION.md)** - Complete API endpoint documentation

This README provides a quick start guide. For in-depth understanding of how everything works, please refer to the documentation above.

## 🌟 Features

### 👨‍🏫 For Teachers
- **Classroom Management**: Create and manage virtual classrooms with unique join codes
- **Assignment Creation**: Build coding assignments with test cases and auto-grading
- **Real-time Monitoring**: Live view of student progress and code submissions
- **AI-Powered Feedback**: Automated code review and suggestions
- **Analytics Dashboard**: Comprehensive insights into student performance
- **Submission Review**: Manual review and grading capabilities

### 👨‍🎓 For Students
- **Interactive Code Editor**: Full-featured editor with syntax highlighting
- **Real-time Code Execution**: Run code directly in the browser
- **AI Assistant**: Get help with debugging and understanding concepts
- **Progress Tracking**: Monitor your learning journey and achievements
- **Collaborative Learning**: Join classrooms and interact with peers
- **Multiple Languages**: Support for JavaScript, Python, Java, C++, and more

### 🤖 AI Integration
- **Google Gemini AI**: Intelligent code assistance and explanations
- **Bug Detection**: Automated error identification and suggestions
- **Code Improvement**: Performance and best practice recommendations
- **Contextual Help**: Assignment-specific guidance and hints

## 🏗️ Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Frontend  │◄──►│   Backend   │◄──►│  Database   │
│   (React)   │    │  (Node.js)  │    │ (MongoDB)   │
└─────────────┘    └─────────────┘    └─────────────┘
                           │
                   ┌───────┴───────┐
                   │               │
              ┌─────▼─────┐   ┌─────▼─────┐
              │  Gemini   │   │  Docker   │
              │    AI     │   │Container  │
              └───────────┘   └───────────┘
```

## 🛠️ Technology Stack

### Frontend
- **React 18+** - UI Framework
- **Tailwind CSS** - Styling
- **Monaco Editor** - Code editing
- **Socket.IO Client** - Real-time communication
- **Axios** - HTTP client
- **React Router** - Navigation

### Backend
- **Node.js 18+** - Runtime
- **Express.js** - Web framework
- **Socket.IO** - WebSocket communication
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcrypt** - Password hashing

### DevOps & Tools
- **Docker & Docker Compose** - Containerization
- **MongoDB Atlas** - Cloud database option
- **Google Gemini API** - AI integration
- **ESLint & Prettier** - Code quality

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- **Docker** and Docker Compose
- **Git**
- **Google Gemini API Key** (for AI features)

### 1. Clone the Repository

```bash
git clone https://github.com/akkkshat07/Codev_EDU.git
cd Codev_EDU
```

### 2. Environment Setup

Create environment files:

**Backend (.env)**
```bash
# Copy the example file
cp server/.env.example server/.env

# Edit with your configuration
# server/.env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://admin:password123@mongodb:27017/codev_edu?authSource=admin

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d
REFRESH_TOKEN_SECRET=your-refresh-token-secret-here
REFRESH_TOKEN_EXPIRES_IN=30d

# Google Gemini AI
GEMINI_API_KEY=your-gemini-api-key-here

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Frontend (.env)**
```bash
# Copy the example file
cp client/.env.example client/.env

# Edit with your configuration
# client/.env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 3. Get Google Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `server/.env` file as `GEMINI_API_KEY`

### 4. Start with Docker (Recommended)

```bash
# Build and start all services
docker-compose up -d --build

# Check logs
docker-compose logs -f
```

Services will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000
- **MongoDB**: localhost:27017

### 5. Manual Setup (Alternative)

**Backend:**
```bash
cd server
npm install
npm run dev
```

**Frontend:**
```bash
cd client
npm install
npm start
```

**MongoDB:**
```bash
# Install MongoDB locally or use MongoDB Atlas
# Update MONGODB_URI in server/.env accordingly
```

## 📋 Usage Guide

### First Time Setup

1. **Access the application** at http://localhost:3000
2. **Register as a teacher** to create classrooms
3. **Create a classroom** and get the join code
4. **Share the join code** with students
5. **Create assignments** with test cases
6. **Monitor student progress** in real-time

### Creating Your First Assignment

1. Navigate to your classroom
2. Click "New Assignment"
3. Fill in assignment details:
   - Title and description
   - Programming language
   - Difficulty level
   - Starter code (optional)
   - Test cases for auto-grading
4. Publish the assignment
5. Students can now access and submit solutions

### AI Assistant Usage

The AI assistant helps students with:
- **Code explanation**: "Explain this function"
- **Bug finding**: "Find bugs in my code"
- **Code improvement**: "How can I improve this?"
- **General help**: "How do I implement a binary search?"

## 🧪 Testing

### Backend Tests
```bash
cd server
npm test
```

### Frontend Tests  
```bash
cd client
npm test
```

### API Testing
Use the provided Postman collection or test with curl:

```bash
# Health check
curl http://localhost:5000/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Password123","role":"teacher"}'
```

## 🔧 Development

### Code Structure

```
Codev_EDU/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   └── package.json
├── server/                 # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── services/         # Business logic
│   └── package.json
├── docker-compose.yml     # Docker services
└── README.md
```

### Development Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Follow existing code patterns
   - Add tests for new features
   - Update documentation

3. **Test your changes**
   ```bash
   npm test
   docker-compose up -d --build
   ```

4. **Commit and push**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   git push origin feature/your-feature-name
   ```

### Code Style

- **ESLint** for JavaScript linting
- **Prettier** for code formatting
- **Conventional Commits** for commit messages
- **Component-first** architecture for React

Run linting:
```bash
# Frontend
cd client && npm run lint

# Backend  
cd server && npm run lint
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

### Getting Started

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/your-username/Codev_EDU.git
   ```
3. **Set up the development environment** (see Quick Start)
4. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

### Making Changes

1. **Follow coding standards**
   - Use ESLint and Prettier
   - Write meaningful commit messages
   - Add tests for new features
   - Update documentation

2. **Test thoroughly**
   - Run all tests: `npm test`
   - Test in development: `docker-compose up -d --build`
   - Test different user roles (teacher/student)

3. **Submit a Pull Request**
   - Push to your feature branch
   - Create a PR with a clear description
   - Reference any related issues

### Pull Request Guidelines

**Title Format:**
```
type(scope): brief description

Examples:
feat(auth): add OAuth integration
fix(editor): resolve syntax highlighting bug
docs(readme): update installation instructions
```

**PR Description Template:**
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Manual testing completed
- [ ] Browser compatibility checked

## Screenshots (if applicable)
Add screenshots for UI changes
```

### Contribution Areas

We especially welcome contributions in:
- 🐛 **Bug fixes**
- ✨ **New features** (code execution, AI improvements)
- 📚 **Documentation** improvements
- 🎨 **UI/UX** enhancements
- 🧪 **Test coverage** improvements
- 🌐 **Internationalization**
- ♿ **Accessibility** improvements

## 📚 API Documentation

### Authentication Endpoints

```http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
GET /api/auth/me
```

### Classroom Management

```http
GET /api/classrooms
POST /api/classrooms
GET /api/classrooms/:id
PUT /api/classrooms/:id
DELETE /api/classrooms/:id
POST /api/classrooms/join
```

### Assignment Operations

```http
GET /api/assignments/classroom/:id
POST /api/assignments
GET /api/assignments/:id
PUT /api/assignments/:id
DELETE /api/assignments/:id
POST /api/assignments/:id/submit
```

### AI Integration

```http
POST /api/ai/ask
POST /api/ai/find-bug
POST /api/ai/explain
POST /api/ai/improve
GET /api/ai/status
```

## � Deployment

### Production Deployment

1. **Environment Variables**
   ```bash
   NODE_ENV=production
   MONGODB_URI=your-production-mongodb-uri
   JWT_SECRET=your-production-secret
   GEMINI_API_KEY=your-api-key
   ```

2. **Docker Production**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Manual Deployment**
   ```bash
   # Build frontend
   cd client && npm run build
   
   # Start backend
   cd server && npm start
   ```

### Environment Configurations

- **Development**: `docker-compose.yml`
- **Production**: `docker-compose.prod.yml`
- **Testing**: `docker-compose.test.yml`

## 🔐 Security

- **JWT Authentication** with refresh tokens
- **Password Hashing** with bcrypt
- **Rate Limiting** to prevent abuse
- **Input Validation** and sanitization
- **CORS** configuration
- **Environment Variables** for sensitive data

## 📈 Performance

- **Code Splitting** with React lazy loading
- **Database Indexing** for faster queries
- **Caching** for API responses
- **Image Optimization** for faster loading
- **Bundle Analysis** for optimization

## 🐛 Troubleshooting

### Common Issues

**1. Database Connection Issues**
```bash
# Check MongoDB status
docker-compose ps mongodb

# Check logs
docker-compose logs mongodb
```

**2. AI Features Not Working**
- Verify `GEMINI_API_KEY` in `.env`
- Check API quota limits
- Review error logs: `docker-compose logs backend`

**3. Frontend Build Issues**
```bash
# Clear cache
rm -rf client/node_modules client/package-lock.json
cd client && npm install
```

**4. Port Conflicts**
```bash
# Check what's using ports
netstat -tulpn | grep :3000
netstat -tulpn | grep :5000
```

### Debug Mode

Enable debug logging:
```bash
# Backend debug
NODE_ENV=development DEBUG=* npm run dev

# Frontend debug
REACT_APP_DEBUG=true npm start
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Akshat** - [akkkshat07](https://github.com/akkkshat07)

## 🙏 Acknowledgments

- **Google Gemini AI** for intelligent code assistance
- **Monaco Editor** for the code editing experience
- **React Community** for excellent documentation
- **Open Source Contributors** for various libraries used

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/akkkshat07/Codev_EDU/issues)
- **Discussions**: [GitHub Discussions](https://github.com/akkkshat07/Codev_EDU/discussions)
- **Email**: [Contact via GitHub](https://github.com/akkkshat07)

---

## 🎯 Roadmap

### Phase 1 (Current)
- ✅ Basic classroom management
- ✅ Code editor integration
- ✅ AI-powered assistance
- ✅ Real-time collaboration

### Phase 2 (Planned)
- 🔄 Advanced analytics
- 🔄 Mobile app support
- 🔄 Video call integration
- 🔄 Plagiarism detection

### Phase 3 (Future)
- 📋 LMS integration
- 📋 Advanced AI tutoring
- 📋 Gamification features
- 📋 Multi-language support

---

**Happy Coding! 🚀**

*Made with ❤️ for the coding education community*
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

For questions or support, please contact akshat.y@somaiya.edu
