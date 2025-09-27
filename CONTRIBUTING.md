# Contributing to Codev_EDU

First off, thank you for considering contributing to Codev_EDU! 🎉 It's people like you that make the coding education community better.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Community](#community)

## Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

### Our Standards

**Examples of behavior that contributes to creating a positive environment:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Examples of unacceptable behavior:**
- The use of sexualized language or imagery and unwelcome sexual attention or advances
- Trolling, insulting/derogatory comments, and personal or political attacks
- Public or private harassment
- Publishing others' private information without explicit permission
- Other conduct which could reasonably be considered inappropriate in a professional setting

## Getting Started

### Prerequisites

- Node.js (v16+ recommended)
- Docker and Docker Compose
- Git
- MongoDB (if running locally)
- Google Gemini API key

### Setting up the Development Environment

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/your-username/Codev_EDU.git
   cd Codev_EDU
   ```

3. **Set up environment variables**:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   # Edit the files with your configuration
   ```

4. **Start the development environment**:
   ```bash
   docker-compose up -d --build
   ```

5. **Verify everything works**:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000
   - Health check: http://localhost:5000/health

## How Can I Contribute?

### 🐛 Reporting Bugs

Before creating bug reports, please check the issue list as the bug might already be reported. When you are creating a bug report, please include as many details as possible:

**Bug Report Template:**
```markdown
**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear and concise description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment:**
- OS: [e.g. iOS]
- Browser [e.g. chrome, safari]
- Version [e.g. 22]

**Additional context**
Add any other context about the problem here.
```

### 💡 Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

- **Use a clear and descriptive title**
- **Provide a step-by-step description** of the suggested enhancement
- **Provide specific examples** to demonstrate the steps
- **Describe the current behavior** and **explain the behavior you expected**
- **Explain why this enhancement would be useful**

### 🔧 Code Contributions

#### Areas We Need Help With

- **Frontend Development**: React components, UI/UX improvements, responsive design
- **Backend Development**: API endpoints, database optimization, security improvements
- **AI Integration**: Enhancing the Gemini AI features, adding new AI capabilities
- **Testing**: Unit tests, integration tests, end-to-end tests
- **Documentation**: Code comments, API documentation, user guides
- **Performance**: Optimization, caching, bundle size reduction
- **Accessibility**: Making the platform more accessible to all users
- **Internationalization**: Adding support for multiple languages

## Development Workflow

### Branch Strategy

We use a feature branch workflow:

```
main (production-ready code)
├── develop (integration branch)
├── feature/awesome-new-feature
├── bugfix/fix-assignment-creation
└── hotfix/critical-security-patch
```

### Step-by-Step Process

1. **Create a new branch** from `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following our coding standards

3. **Write or update tests** for your changes

4. **Test your changes thoroughly**:
   ```bash
   # Run tests
   npm test
   
   # Test with Docker
   docker-compose up -d --build
   
   # Manual testing in browser
   ```

5. **Commit your changes** using conventional commits:
   ```bash
   git add .
   git commit -m "feat(editor): add syntax highlighting for Python"
   ```

6. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request** to the `develop` branch

### Local Development Tips

**Backend Development:**
```bash
cd server
npm run dev          # Start with nodemon
npm run test         # Run tests
npm run lint         # Run ESLint
npm run lint:fix     # Fix linting issues
```

**Frontend Development:**
```bash
cd client
npm start            # Start development server
npm test             # Run tests
npm run lint         # Run ESLint
npm run build        # Create production build
```

**Database Management:**
```bash
# Access MongoDB shell
docker exec -it codev_edu_mongodb mongosh -u admin -p password123

# Reset database (development only)
docker-compose down -v
docker-compose up -d
```

## Coding Standards

### JavaScript/Node.js (Backend)

- **ES6+ features** preferred
- **Async/await** over promises when possible
- **Destructuring** for cleaner code
- **Arrow functions** for short functions
- **Proper error handling** with try-catch blocks

```javascript
// Good
const { name, email } = req.body;
try {
  const user = await User.findById(userId);
  return res.json({ success: true, user });
} catch (error) {
  console.error('Error fetching user:', error);
  return res.status(500).json({ error: 'Internal server error' });
}

// Avoid
User.findById(userId).then(function(user) {
  res.json({success: true, user: user});
}).catch(function(error) {
  res.status(500).json({error: error.message});
});
```

### React/JSX (Frontend)

- **Functional components** with hooks
- **PropTypes** for type checking
- **Meaningful component names**
- **Custom hooks** for reusable logic
- **Conditional rendering** patterns

```jsx
// Good
const AssignmentCard = ({ assignment, onEdit, onDelete }) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await onDelete(assignment.id);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="assignment-card">
      <h3>{assignment.title}</h3>
      {isLoading ? (
        <Spinner />
      ) : (
        <button onClick={handleDelete}>Delete</button>
      )}
    </div>
  );
};

AssignmentCard.propTypes = {
  assignment: PropTypes.object.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
```

### Database (MongoDB)

- **Meaningful collection names**
- **Proper indexing** for queries
- **Schema validation**
- **Referential integrity**

```javascript
// Good
const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  classroom: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Classroom',
    required: true,
    index: true 
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
```

### CSS/Styling

- **Tailwind CSS** classes preferred
- **Responsive design** principles
- **Consistent spacing** using Tailwind spacing scale
- **Semantic color names**

```jsx
// Good
<div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
  <h1 className="text-3xl font-bold text-gray-900 mb-4">Assignment Title</h1>
  <p className="text-gray-600 leading-relaxed">Assignment description...</p>
</div>
```

### Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

Examples:
feat(auth): add OAuth integration
fix(editor): resolve syntax highlighting bug
docs(readme): update installation instructions
style(ui): improve button styling
refactor(api): simplify user controller
test(assignments): add unit tests for creation
chore(deps): update dependencies
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

## Pull Request Process

### Before Submitting

- [ ] Code follows the style guidelines
- [ ] Self-review of the code
- [ ] Tests added/updated for changes
- [ ] Tests pass locally
- [ ] Documentation updated if needed
- [ ] No merge conflicts with target branch

### Pull Request Template

```markdown
## Description
Brief description of changes made

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## How Has This Been Tested?
- [ ] Unit tests
- [ ] Integration tests
- [ ] Manual testing

## Screenshots (if applicable)
Add screenshots or GIFs for UI changes

## Checklist:
- [ ] My code follows the style guidelines of this project
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes
```

### Review Process

1. **Automated checks** must pass (tests, linting, build)
2. **At least one maintainer** must approve
3. **All conversations** must be resolved
4. **No merge conflicts** with the target branch

## Issue Guidelines

### Creating Issues

**Good Issue Title Examples:**
- "Bug: Assignment creation fails with 'Access denied' error"
- "Feature: Add dark mode toggle to the editor"
- "Enhancement: Improve loading performance for large classrooms"

**Issue Labels:**
- `bug`: Something isn't working
- `enhancement`: New feature or request
- `good first issue`: Good for newcomers
- `help wanted`: Extra attention is needed
- `documentation`: Improvements or additions to documentation
- `question`: Further information is requested

### Working on Issues

1. **Comment on the issue** to let others know you're working on it
2. **Reference the issue** in your commits and PR
3. **Update the issue** with progress or blockers

## Testing Guidelines

### Backend Tests
```bash
cd server
npm test                    # Run all tests
npm run test:watch         # Run tests in watch mode
npm run test:coverage      # Generate coverage report
```

### Frontend Tests
```bash
cd client
npm test                   # Run tests
npm run test:coverage      # Generate coverage report
```

### Writing Tests

**Backend Example:**
```javascript
describe('Assignment Controller', () => {
  describe('POST /api/assignments', () => {
    it('should create assignment with valid data', async () => {
      const assignmentData = {
        title: 'Test Assignment',
        description: 'Test Description',
        classroom: classroomId
      };
      
      const response = await request(app)
        .post('/api/assignments')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send(assignmentData)
        .expect(201);
        
      expect(response.body.assignment.title).toBe('Test Assignment');
    });
  });
});
```

**Frontend Example:**
```javascript
describe('AssignmentCard Component', () => {
  it('renders assignment information correctly', () => {
    const assignment = {
      title: 'Test Assignment',
      description: 'Test Description',
      dueDate: '2024-12-31'
    };
    
    render(<AssignmentCard assignment={assignment} />);
    
    expect(screen.getByText('Test Assignment')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });
});
```

## Documentation

### Code Documentation

- **JSDoc comments** for functions and classes
- **Inline comments** for complex logic
- **README files** for modules/features

```javascript
/**
 * Creates a new assignment for a classroom
 * @param {Object} assignmentData - The assignment data
 * @param {string} assignmentData.title - Assignment title
 * @param {string} assignmentData.description - Assignment description
 * @param {string} assignmentData.classroom - Classroom ID
 * @returns {Promise<Object>} Created assignment object
 */
const createAssignment = async (assignmentData) => {
  // Implementation
};
```

### API Documentation

Update API documentation when adding/modifying endpoints:

```javascript
/**
 * @swagger
 * /api/assignments:
 *   post:
 *     summary: Create a new assignment
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Assignment'
 *     responses:
 *       201:
 *         description: Assignment created successfully
 */
```

## Performance Guidelines

### Frontend Performance

- **Code splitting** for large components
- **Lazy loading** for routes
- **Memoization** for expensive calculations
- **Image optimization**

```jsx
// Lazy loading
const AssignmentEditor = lazy(() => import('./AssignmentEditor'));

// Memoization
const expensiveValue = useMemo(() => {
  return calculateComplexValue(data);
}, [data]);
```

### Backend Performance

- **Database indexing** for frequent queries
- **Caching** for repeated requests
- **Pagination** for large datasets
- **Connection pooling**

```javascript
// Indexing
assignmentSchema.index({ classroom: 1, createdAt: -1 });

// Pagination
const assignments = await Assignment.find({ classroom: classroomId })
  .skip((page - 1) * limit)
  .limit(limit)
  .sort({ createdAt: -1 });
```

## Security Guidelines

- **Input validation** for all user inputs
- **Authentication** for protected routes
- **Authorization** checks for resource access
- **Rate limiting** for API endpoints
- **HTTPS** in production

```javascript
// Input validation
const { error } = assignmentSchema.validate(req.body);
if (error) {
  return res.status(400).json({ error: error.details[0].message });
}

// Authorization
if (classroom.teacher.toString() !== req.user._id.toString()) {
  return res.status(403).json({ error: 'Access denied to this classroom' });
}
```

## Community

### Getting Help

- **GitHub Discussions**: For questions and general discussion
- **GitHub Issues**: For bug reports and feature requests
- **Discord** (if available): For real-time chat

### Recognition

Contributors will be recognized in:
- **README.md** contributors section
- **Release notes** for significant contributions
- **GitHub contributors** page

## License

By contributing to Codev_EDU, you agree that your contributions will be licensed under the same license as the project (MIT License).

---

Thank you for contributing to Codev_EDU! Your efforts help make coding education more accessible and engaging for everyone. 🚀

Happy coding! 👩‍💻👨‍💻