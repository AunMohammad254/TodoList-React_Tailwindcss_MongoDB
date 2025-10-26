# TodoList Application

A modern, full-stack todo application built with React, Node.js, Express, and MongoDB. Features user authentication, real-time todo management, responsive design, and comprehensive testing.

## 🚀 Features

### Core Functionality
- **User Authentication**: Secure registration and login with JWT tokens
- **Todo Management**: Create, read, update, delete todos with real-time updates
- **Advanced Filtering**: Filter todos by status (all, active, completed) and search by text
- **Bulk Operations**: Mark all as complete, delete completed todos
- **Responsive Design**: Mobile-first design that works on all devices
- **Real-time Statistics**: Live count of total, active, and completed todos

### Technical Features
- **Modern React**: Built with React 18+ using hooks and functional components
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **MongoDB Integration**: NoSQL database with Mongoose ODM
- **JWT Authentication**: Secure token-based authentication
- **RESTful API**: Well-structured API endpoints with proper HTTP methods
- **Error Handling**: Comprehensive error handling on both frontend and backend
- **Loading States**: User-friendly loading indicators throughout the app
- **Form Validation**: Client-side and server-side validation
- **Testing Suite**: Comprehensive unit and integration tests

## 🛠️ Tech Stack

### Frontend
- **React 18+**: Modern React with hooks and functional components
- **Vite**: Fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API requests

### Backend
- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Tokens for authentication
- **bcrypt**: Password hashing
- **CORS**: Cross-origin resource sharing

### Development & Testing
- **Vitest**: Fast unit testing framework
- **Testing Library**: React component testing utilities
- **ESLint**: Code linting and formatting

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd TodoList-React_Tailwindcss_MongoDB/my-app
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/todolist

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=3001
NODE_ENV=development
```

### 4. Start the Application

```bash
# Terminal 1: Start backend server
npm run server

# Terminal 2: Start frontend development server
npm run dev
```

## 🌐 Application URLs

- **Frontend**: http://localhost:5174
- **Backend API**: http://localhost:3001
- **API Documentation**: See [docs/API.md](./docs/API.md)

## 📁 Project Structure

```
my-app/
├── src/                   # Frontend source code
│   ├── components/        # React components
│   ├── hooks/            # Custom React hooks
│   ├── services/         # API service layer
│   └── test/             # Test utilities
├── server/               # Backend source code
│   ├── config/           # Configuration files
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Express middleware
│   ├── models/           # Database models
│   └── routes/           # API routes
├── docs/                 # Documentation
└── package.json          # Dependencies and scripts
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## 📖 API Documentation

Detailed API documentation is available in [docs/API.md](./docs/API.md)

## 🎨 Features

- **Responsive Design**: Mobile-first approach
- **Modern UI**: Clean, intuitive interface
- **Real-time Updates**: Instant feedback on all actions
- **Error Handling**: Comprehensive error management
- **Loading States**: User-friendly loading indicators

## 🚀 Deployment

### Frontend
1. Build: `npm run build`
2. Deploy the `dist` folder to your hosting service

### Backend
1. Deploy to your preferred hosting platform
2. Set environment variables
3. Update frontend API URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes and add tests
4. Submit a pull request

## 📝 License

MIT License - see LICENSE file for details
