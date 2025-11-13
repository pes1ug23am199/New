# Social Media Management Software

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
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── package.json
│   ├── vite.config.js
│   ├── .eslintrc.json
│   └── index.html
│
├── server/
│   ├── src/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── middleware/
│   │   ├── config/
│   │   ├── utils/
│   │   ├── seed/
│   │   └── index.js
│   │
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── reporters/
│   │
│   ├── jest.config.cjs
│   ├── package.json
│   ├── package-lock.json
│   └── .eslintrc.json
│
├── tests/
│
├── .github/
│   └── workflows/
│
├── .gitignore
├── README.md
└── ...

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

cmd.exe /c npm --prefix server install --no-audit --no-fund

# Unit only
cmd.exe /c "cd /d server && set NODE_OPTIONS=--experimental-vm-modules && node node_modules\jest\bin\jest.js --config jest.config.cjs --selectProjects unit --runInBand --verbose"

# Integration only
cmd.exe /c "cd /d server && set NODE_OPTIONS=--experimental-vm-modules && node node_modules\jest\bin\jest.js --config jest.config.cjs --selectProjects integration --runInBand --verbose"

# Code Coverage Only
cmd.exe /c "cd /d server && set NODE_OPTIONS=--experimental-vm-modules && node node_modules\jest\bin\jest.js --config jest.config.cjs --coverage --runInBand --silent"

# All with coverage
cmd.exe /c "cd /d server && set NODE_OPTIONS=--experimental-vm-modules && node node_modules\jest\bin\jest.js --config jest.config.cjs --coverage --runInBand"

```


## 📄 License

This project is developed for educational purposes as part of the PES University UE23CS341A curriculum.

---

**Course:** UE23CS341A
**Institution:** PES University
**Academic Year:** 2025
**Semester:** 5th Sem
```
