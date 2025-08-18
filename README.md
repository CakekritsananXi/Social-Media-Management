
# Social Media Management Dashboard

A comprehensive social media management platform built with React, Node.js, and Express. Features content planning, analytics, collaboration tools, and AI-powered content generation.

## 🚀 Features

### ✅ Completed
- **Dashboard Overview** - Activity feed, quick actions, upcoming deadlines
- **Content Calendar** - Interactive calendar with content scheduling
- **Analytics & Reporting** - Performance metrics, sentiment analysis, predictions
- **Collaboration Tools** - Team management, shared projects, activity tracking
- **Asset Library** - File organization and asset management
- **Strategy Planning** - Content pillars, strategic goals, content briefs
- **AI Content Generation** - Smart content suggestions and optimization
- **Responsive Design** - Mobile-first, optimized for all devices
- **Backend API** - Complete REST API with authentication
- **Database Integration** - PostgreSQL with sample data

### 🚧 In Progress
- Social media platform integrations (Facebook, Twitter, LinkedIn)
- Real-time collaboration features
- Advanced AI features

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for development and building
- **Tailwind CSS** for styling
- **shadcn/ui** components
- **Lucide React** icons

### Backend
- **Node.js** with Express
- **PostgreSQL** database
- **JWT** authentication
- **bcryptjs** for password hashing
- **CORS** and security middleware

## 🏃‍♂️ Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL (optional - will run without DB)

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd social-media-dashboard
   npm install
   ```

2. **Install frontend and backend dependencies:**
   ```bash
   # Frontend
   cd frontend
   npm install
   
   # Backend
   cd ../backend/api
   npm install
   ```

3. **Environment Setup:**
   ```bash
   # Copy environment template
   cp backend/api/.env.example backend/api/.env
   # Edit .env with your configuration
   ```

4. **Start the application:**
   ```bash
   # In Replit, click the Run button
   # Or manually start both services:
   
   # Terminal 1 - Backend
   cd backend/api && npm start
   
   # Terminal 2 - Frontend  
   cd frontend && npm run dev
   ```

5. **Access the application:**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:5000`
   - Health Check: `http://localhost:5000/health`

## 📁 Project Structure

```
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── config/         # Configuration files
│   │   └── ...
│   └── ...
├── backend/
│   └── api/                # Express backend server
│       ├── routes/         # API route handlers
│       ├── middleware/     # Express middleware
│       ├── config/         # Database and app config
│       ├── scripts/        # Database initialization
│       └── ...
├── TASKS.md               # Development tasks and progress
└── README.md              # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### Content Management
- `GET /api/content` - List content
- `POST /api/content` - Create content
- `PUT /api/content/:id` - Update content
- `DELETE /api/content/:id` - Delete content

### Analytics
- `GET /api/analytics/metrics` - Performance metrics
- `GET /api/analytics/sentiment` - Sentiment analysis
- `GET /api/analytics/predictions` - Content predictions

### Calendar
- `GET /api/calendar/events` - Calendar events
- `POST /api/calendar/schedule` - Schedule content

### Collaboration
- `GET /api/collaboration/team` - Team members
- `GET /api/collaboration/projects` - Shared projects
- `GET /api/collaboration/activity` - Activity feed

### Asset Library
- `GET /api/library/assets` - List assets
- `POST /api/library/upload` - Upload assets
- `GET /api/library/folders` - Folder structure

### Strategy
- `GET /api/strategy/pillars` - Content pillars
- `GET /api/strategy/goals` - Strategic goals
- `GET /api/strategy/briefs` - Content briefs

## 🎯 Development Roadmap

See [TASKS.md](./TASKS.md) for detailed development tasks and progress tracking.

### Next Steps
1. Social media platform API integrations
2. Real-time features with WebSocket
3. Advanced AI content generation
4. Mobile application
5. Enterprise features

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check existing issues in the repository
2. Create a new issue with detailed description
3. Include error messages and steps to reproduce

---

**Built with ❤️ for modern social media management**
