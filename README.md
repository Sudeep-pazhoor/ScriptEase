# ScriptEase - Professional Screenplay Writing Platform

ScriptEase is a modern, professional screenplay writing platform inspired by industry-standard tools like Celtx, but with a fresh, intuitive interface and enhanced collaborative features. Built on the MERN stack, it provides everything screenwriters need to create, organize, and produce their stories.

## 🎬 Features

### Core Writing Tools
- **Professional Screenplay Editor**: Industry-standard formatting with real-time auto-formatting
- **Scene Management**: Create, organize, and navigate between scenes with metadata
- **Multiple Writing Modes**: Script, Synopsis, Treatment, and more
- **Font Customization**: Choose from professional fonts with size and spacing controls
- **Undo/Redo**: Full editing history with keyboard shortcuts
- **Auto-Save**: Never lose your work with intelligent auto-saving

### Pre-Production Tools
- **Storyboard Creator**: Visual scene planning with shot types and camera angles
- **Production Catalog**: Organize characters, locations, props, and assets
- **Cast & Crew Management**: Track team members, roles, and contact information
- **Scene Breakdown**: Detailed scene information with duration and page counts

### Professional Features
- **Dark/Light Mode**: Comfortable writing in any environment
- **Export Options**: PDF, Final Draft, Fountain format support
- **Collaboration Ready**: Multi-user support with role-based permissions
- **Version Control**: Track changes and maintain project versions
- **Search & Find**: Powerful search across your entire project

### Modern UI/UX
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Smooth Animations**: GSAP-powered transitions and interactions
- **Professional Layout**: Clean, distraction-free writing environment
- **Customizable Workspace**: Adaptable interface for different workflows

## 🚀 Technology Stack

### Frontend
- **React 18**: Modern React with hooks and context
- **Vite**: Fast development and building
- **GSAP**: Smooth animations and transitions
- **Axios**: HTTP client for API communication
- **React Router**: Client-side routing

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web application framework
- **MongoDB**: Document database with Mongoose ODM
- **JWT**: Secure authentication
- **bcryptjs**: Password hashing

### Development Tools
- **ESLint**: Code linting and formatting
- **Nodemon**: Development server auto-restart

## 📁 Project Structure

```
scriptease/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── Sidebar.jsx
│   │   │   ├── TopBar.jsx
│   │   │   ├── SceneManager.jsx
│   │   │   ├── ScreenplayEditor.jsx
│   │   │   ├── SidePanel.jsx
│   │   │   ├── StoryboardPanel.jsx
│   │   │   └── CatalogPanel.jsx
│   │   ├── context/        # React contexts
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/          # Main application pages
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Editor.jsx
│   │   │   └── CreateProject.jsx
│   │   ├── App.jsx         # Main app component
│   │   ├── main.jsx        # App entry point
│   │   └── index.css       # Global styles with theme system
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js backend
│   ├── models/             # MongoDB schemas
│   │   ├── User.js
│   │   └── Project.js
│   ├── routes/             # API routes
│   │   ├── auth.js
│   │   └── projects.js
│   ├── middleware/         # Custom middleware
│   │   └── auth.js
│   ├── server.js           # Server entry point
│   ├── package.json
│   └── .env                # Environment variables
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Backend Setup
1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your configuration:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to `http://localhost:5173`

## 🎯 Usage Guide

### Getting Started
1. **Register**: Create a new account with username, email, and password
2. **Login**: Sign in to access your dashboard
3. **Create Project**: Start a new screenplay project with title, genre, and language
4. **Write**: Use the professional editor to write your screenplay

### Writing Features
- **Scene Headers**: Automatically formatted INT./EXT. scene headings
- **Character Names**: Centered, uppercase character names
- **Dialogue**: Properly indented dialogue with parentheticals
- **Action Lines**: Standard action and description formatting
- **Transitions**: Right-aligned scene transitions

### Keyboard Shortcuts
- `Ctrl+1`: Scene Heading
- `Ctrl+2`: Action
- `Ctrl+3`: Character
- `Ctrl+4`: Dialogue
- `Ctrl+5`: Parenthetical
- `Ctrl+6`: Transition
- `Ctrl+B`: Bold
- `Ctrl+I`: Italic
- `Ctrl+U`: Underline

### Project Organization
- **Scenes**: Create and manage individual scenes with metadata
- **Characters**: Track character information and appearances
- **Locations**: Organize shooting locations and details
- **Props**: Catalog props and production elements
- **Storyboard**: Visual planning with shot descriptions

## 🎨 Customization

### Themes
ScriptEase supports both light and dark themes:
- Toggle using the theme button in the sidebar or top bar
- Themes are automatically saved to localStorage
- Smooth transitions between theme changes

### Formatting Options
- **Font Family**: Courier New, Times New Roman, Arial
- **Font Size**: 10pt to 14pt
- **Line Spacing**: Adjustable line height
- **Margins**: Customizable page margins

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt password encryption
- **Protected Routes**: Client and server-side route protection
- **Input Validation**: Comprehensive input sanitization
- **CORS Configuration**: Proper cross-origin resource sharing

## 📱 Responsive Design

ScriptEase is fully responsive and works on:
- **Desktop**: Full-featured experience with sidebar navigation
- **Tablet**: Optimized layout with collapsible panels
- **Mobile**: Touch-friendly interface with mobile navigation

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Build the production version:
   ```bash
   cd client && npm run build
   ```
2. Deploy the `dist` folder to your hosting platform

### Backend Deployment (Heroku/Railway)
1. Set environment variables on your hosting platform
2. Deploy the server directory
3. Update the frontend API URLs to point to your deployed backend

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Inspired by professional screenwriting tools like Celtx and Final Draft
- Built with modern web technologies for optimal performance
- Designed with writers' workflows and needs in mind

## 📞 Support

For support, feature requests, or bug reports:
- Create an issue on GitHub
- Contact the development team
- Check the documentation for common solutions

---

**ScriptEase** - Where stories come to life! 🎬✨