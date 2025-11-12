# Social Media Management System

**Project ID:** P12  
**Course:** UE23CS341A  
**Academic Year:** 2025  
**Semester:** 5th Sem  
**Campus:** RR  
**Branch:** AIML  
**Section:** D  
**Team:** SocialSync

## 📋 Project Description

A Social Media Management System is a web-based platform that enables users to create, schedule, manage, and analyze posts across multiple social media platforms efficiently.

This repository contains the source code and documentation for the Automated Leave Management System project, developed as part of the UE23CS341A course at PES University.

## 🧑‍💻 Development Team (SocialSync)

- [@pes1ug23am199](https://github.com/pes1ug23am199) - Scrum Master
- [@pes1ug23am210](https://github.com/pes1ug23am210) - Developer Team
- [@pes1ug23am221](https://github.com/pes1ug23am221) - Developer Team
- [@pes1ug23am232](https://github.com/pes1ug23am232) - Developer Team

## 👨‍🏫 Teaching Assistant

- [@Amrutha-PES](https://github.com/Amrutha-PES)
- [@VenomBlood1207](https://github.com/VenomBlood1207)

## 👨‍⚖️ Faculty Supervisor

- [@Arpitha035](https://github.com/Arpitha035)


## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- npm 10+

### Installation
1. Clone the repository
   ```bash
   git clone https://github.com/pestechnology/PESU_RR_AIML_D_P12_Automated_Leave_Management_System_SocialSync.git
   cd PESU_RR_AIML_D_P12_Automated_Leave_Management_System_SocialSync
   ```

2. Install dependencies
   ```bash
   npm ci
   npm install
   ```

3. Run the application
   ```bash
   # start API and Web concurrently
   npm run dev

   # or run individually
   npm --workspace server run dev
   npm --workspace client run dev
   ```

## 📁 Project Structure

```
PESU_RR_AIML_D_P12_Social_Media_Management_Software_SocialSync/
├── client/                          # Frontend - React-based user interface
│   ├── public/                      # Static assets (HTML template, icons, manifest)
│   │   ├── index.html               # Main HTML template for React
│   │   ├── favicon.ico              # Website favicon
│   │   └── manifest.json            # Web app manifest for PWA setup
│   │
│   ├── src/                         # Core React source files
│   │   ├── components/              # Reusable UI components (Navbar, Sidebar, Buttons, etc.)
│   │   ├── pages/                   # Page-level components (Dashboard, Analytics, Reports, etc.)
│   │   ├── hooks/                   # Custom React hooks for state and API handling
│   │   ├── context/                 # Context providers for global state (Auth, Theme, etc.)
│   │   ├── services/                # API service functions (Axios calls to backend)
│   │   ├── assets/                  # Local images, CSS, and other static assets
│   │   ├── App.js                   # Root application component
│   │   ├── index.js                 # React entry point (renders App to DOM)
│   │   └── routes.js                # Frontend routing configuration
│   │
│   ├── package.json                 # Frontend dependencies and npm scripts
│   ├── .env                         # Environment variables (API base URL, keys)
│   ├── vite.config.js               # Build configuration (depending on setup)
│   ├── .eslintrc.js                 # Linting configuration
│   └── README.md                    # Frontend-specific documentation
│
├── server/                          # Backend - Node.js + Express + MongoDB
│   ├── src/                         # Core backend source code
│   │   ├── routes/                  # API route handlers (auth, posts, reports, engagement, etc.)
│   │   ├── models/                  # Mongoose models (User, Post, Message, AuditLog)
│   │   ├── middleware/              # Authentication, role-checking, error handling
│   │   ├── config/                  # Database connection and environment setup
│   │   ├── utils/                   # Helper utilities (crypto, encryption, JWT helpers)
│   │   └── index.js                 # Entry point for the Express app
│   │
│   ├── tests/                       # Automated test suites
│   │   ├── unit/                    # Unit tests (auth, crypto, utils)
│   │   ├── integration/             # Integration tests (routes, reports, system)
│   │   └── reporters/               # Custom Jest reporters for CI/CD output
│   │
│   ├── jest.config.cjs              # Jest multi-project configuration
│   ├── package.json                 # Server dependencies, scripts, metadata
│   ├── coverage/                    # Generated coverage reports (after tests)
│   └── .env                         # Backend environment variables
│
├── docs/                            # Project documentation
│   ├── design/                      # UML diagrams, wireframes, and architecture designs
│   ├── reports/                     # Project reports and documentation deliverables
│   └── requirements/                # Requirement specifications and analysis
│
├── .github/                         # GitHub Actions (CI/CD) configurations
│   └── workflows/                   # YAML files for test automation and deployment
│
├── .gitignore                       # Files and directories to ignore in Git
├── README.md                        # Project overview, setup, and documentation
└── ...                              # Other configuration or metadata files

```

## 🛠️ Development Guidelines

### Branching Strategy
- `main`: Production-ready code
- `develop`: Development branch
- `feature/*`: Feature branches
- `bugfix/*`: Bug fix branches

### Commit Messages
Follow conventional commit format:
- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test-related changes

### Code Review Process
1. Create feature branch from `develop`
2. Make changes and commit
3. Create Pull Request to `develop`
4. Request review from team members
5. Merge after approval

## 📚 Documentation

- [API Documentation](docs/api.md)
- [User Guide](docs/user-guide.md)
- [Developer Guide](docs/developer-guide.md)

## 🧪 Testing

```bash
# Unit only
cmd.exe /c "cd /d server && set NODE_OPTIONS=--experimental-vm-modules && node node_modules\jest\bin\jest.js --config jest.config.cjs --selectProjects unit --runInBand --verbose"

# Integration only
cmd.exe /c "cd /d server && set NODE_OPTIONS=--experimental-vm-modules && node node_modules\jest\bin\jest.js --config jest.config.cjs --selectProjects integration --runInBand --verbose"

# All with coverage
cmd.exe /c "cd /d server && set NODE_OPTIONS=--experimental-vm-modules && node node_modules\jest\bin\jest.js --config jest.config.cjs --coverage --runInBand"

# Minimal output (single line) reporter:
# prints "test case passed" / "test case failed"
cmd.exe /c "cd /d server && set NODE_OPTIONS=--experimental-vm-modules && node node_modules\jest\bin\jest.js --config jest.config.cjs --coverage --runInBand --silent --reporters=tests\reporters\passed-reporter.cjs"
```

## 📄 License

This project is developed for educational purposes as part of the PES University UE23CS341A curriculum.

---

**Course:** UE23CS341A  
**Institution:** PES University  
**Academic Year:** 2025  
**Semester:** 5th Sem
