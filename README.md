# 📝 Modern Todo App

A sleek, responsive, and accessible todo application built with Angular and FastAPI. This full-stack application provides an elegant interface for managing your daily tasks with advanced features like priority levels, due dates, custom sorting, and theme customization.

![Todo App Preview](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Angular](https://img.shields.io/badge/Angular-17+-red)
![FastAPI](https://img.shields.io/badge/FastAPI-Latest-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue)

## ✨ Features

### 🎯 Core Functionality
- **Quick Todo Management**: Add, edit, complete, and delete todos with ease
- **Smart Filtering**: Filter todos by "All", "Scheduled", and "Unscheduled" categories
- **Priority System**: Three-level priority system (A/B/C) with color-coded indicators
- **Due Date Management**: Full calendar date picker for scheduling tasks
- **Custom Sorting**: Sort by date added, priority, due date, or custom drag-and-drop order

### 🎨 User Experience
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Theme Customization**: Choose from 5 elegant pastel color themes
- **Dark/Light/Auto Mode**: Automatic theme detection based on system preferences
- **Drag & Drop**: Intuitive reordering of tasks with visual feedback
- **Accessibility**: Full ADA compliance with screen reader support and keyboard navigation

### 🔧 Technical Features
- **Real-time Updates**: Instant synchronization between frontend and backend
- **Persistent Storage**: JSON file-based storage for reliable data persistence
- **Professional UI**: Clean, modern interface with subtle animations
- **Cross-platform**: Runs on any modern web browser

## 🚀 Live Demo

- **Frontend**: [Todo App](https://your-deployed-frontend-url.com)
- **Backend API**: [API Documentation](https://app-pelflzkh.fly.dev/docs)

## 🛠️ Technology Stack

### Frontend
- **Angular 17+** - Modern web framework with signals and standalone components
- **TypeScript** - Type-safe development
- **SCSS** - Advanced styling with CSS variables
- **Angular CDK** - Drag & drop functionality
- **RxJS** - Reactive programming for HTTP requests

### Backend
- **FastAPI** - High-performance Python web framework
- **Pydantic** - Data validation and serialization
- **JSON Storage** - Simple file-based persistence
- **CORS Support** - Cross-origin resource sharing enabled

## 📋 Prerequisites

Before running this application locally, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Python** (v3.8 or higher) - [Download here](https://python.org/)
- **Poetry** (Python dependency manager) - [Installation guide](https://python-poetry.org/docs/#installation)

## 🏃‍♂️ Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd todo-app
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd todo-backend

# Install dependencies using Poetry
poetry install

# Start the development server
poetry run fastapi dev app/main.py
```

The backend will be available at `http://localhost:8000`
- API Documentation: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/healthz`

### 3. Frontend Setup
```bash
# Navigate to frontend directory (from project root)
cd todo-frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will be available at `http://localhost:4200`

### 4. Access the Application
Open your web browser and navigate to `http://localhost:4200` to start using the Todo App!

## 📖 Usage Guide

### Adding Todos
1. Type your task in the input field at the bottom
2. Optionally set a due date using the calendar picker
3. Choose a priority level (A=High/Red, B=Medium/Amber, C=Low/Blue)
4. Press Enter or click the Add button

### Managing Todos
- **Complete**: Click the checkbox to mark as complete
- **Delete**: Click the delete button (trash icon)
- **Reorder**: Drag and drop todos to create custom ordering
- **Filter**: Use the left sidebar to filter by scheduled/unscheduled todos

### Customization
- **Themes**: Click your profile → Settings → Choose from 5 color themes
- **Sorting**: Use the sort dropdown to organize by date, priority, or due date
- **View Options**: Toggle completed items visibility

### Keyboard Shortcuts
- **Enter**: Add new todo (when input is focused)
- **Escape**: Close modals and dropdowns
- **Space/Enter**: Toggle todo completion (when todo is focused)
- **Delete**: Remove todo (when todo is focused)

## 🏗️ Project Structure

```
todo-app/
├── todo-backend/           # FastAPI backend
│   ├── app/
│   │   └── main.py        # Main application file
│   ├── pyproject.toml     # Python dependencies
│   └── todos.json         # Data storage file
├── todo-frontend/         # Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── app.ts     # Main component logic
│   │   │   ├── app.html   # Template
│   │   │   └── app.scss   # Styles
│   │   └── environments/  # Environment configs
│   ├── package.json       # Node dependencies
│   └── angular.json       # Angular configuration
└── README.md             # This file
```

## 🔧 Development

### Backend Development
```bash
cd todo-backend

# Run with auto-reload
poetry run fastapi dev app/main.py

# Run tests (if available)
poetry run pytest

# Add new dependencies
poetry add package-name
```

### Frontend Development
```bash
cd todo-frontend

# Run development server
npm start

# Build for production
npm run build

# Run linting
npm run lint

# Add new dependencies
npm install package-name
```

## 🚀 Deployment

### Backend Deployment
The backend is deployed using Fly.io:
```bash
# Deploy to production
fly deploy
```

### Frontend Deployment
The frontend can be deployed to any static hosting service:
```bash
# Build for production
npm run build

# Deploy the dist/ folder to your hosting service
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 API Documentation

The backend provides a RESTful API with the following endpoints:

- `GET /healthz` - Health check
- `GET /todos` - Retrieve all todos
- `POST /todos` - Create a new todo
- `PUT /todos/{id}` - Update a todo
- `DELETE /todos/{id}` - Delete a todo

Full API documentation is available at `/docs` when running the backend.

## 🐛 Troubleshooting

### Common Issues

**Backend won't start:**
- Ensure Python 3.8+ is installed
- Check that Poetry is properly installed
- Verify all dependencies are installed with `poetry install`

**Frontend won't start:**
- Ensure Node.js 18+ is installed
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`

**CORS Issues:**
- Ensure the backend CORS settings allow your frontend domain
- Check that the API URL in environment files is correct

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

Created by **Kratos** - A modern, accessible, and user-friendly todo application.

---

⭐ If you find this project useful, please consider giving it a star on GitHub!
