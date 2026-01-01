# SpotMies - Quick Setup Guide

## 🚀 Quick Start (5 minutes)

### Prerequisites
- Node.js v18+ installed
- MongoDB installed and running (or use MongoDB Atlas)
- Git installed

### Step 1: Clone and Install

```bash
# Navigate to the project directory
cd /Users/anish/Desktop/spotmies

# Install all dependencies
npm run install:all
```

### Step 2: Configure Environment

```bash
# Copy the example environment file
cd server
cp .env.example .env

# Edit the .env file with your settings
nano .env
```

Required settings in `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/spotmies
OPENAI_API_KEY=your_openai_api_key_here
AI_PROVIDER=openai
```

### Step 3: Seed Sample Data

```bash
cd server
npm run seed
```

This will create:
- 50 sample posts across different categories
- Engagement metrics for each post
- Various posting times and content types

### Step 4: Start the Application

```bash
# Terminal 1 - Start backend server
cd server
npm run dev

# Terminal 2 - Start frontend
cd client
npm start
```

### Step 5: Open the Application

Navigate to: **http://localhost:3000**

## 📁 Project Structure Overview

```
spotmies/
├── README.md              # Full documentation
├── QUICK_START.md         # This file
├── package.json           # Root package config
├── client/                # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API & AI services
│   │   ├── context/       # React Context
│   │   ├── App.jsx        # Main app component
│   │   └── index.jsx      # Entry point
│   └── package.json
└── server/                # Express Backend
    ├── config/            # Database config
    ├── models/            # Mongoose models
    ├── routes/            # API routes
    ├── services/          # AI services
    ├── utils/             # Sample data seeder
    └── index.js           # Server entry point
```

## 🎯 Key Features

### 1. Dashboard (Home)
- **Stats Overview**: Total posts, published, scheduled, views
- **Top Performing Posts**: Ranked by engagement
- **Recent Activity**: Latest posts with status
- **Quick Actions**: Fast access to common tasks

### 2. Calendar View
- **Drag & Drop Scheduling**: Move posts by dragging
- **Visual Timeline**: Month, week, day views
- **Event Details**: Click to view post info
- **Color Coding**: By status and category

### 3. Post Management
- **Create/Edit Posts**: Rich content editor
- **Categories**: Technology, Marketing, Business, etc.
- **Status Management**: Draft, Scheduled, Published
- **Filtering & Search**: Find posts quickly
- **Export to CSV**: Download post data

### 4. Analytics Dashboard
- **Engagement Charts**: Views, clicks, shares over time
- **Category Performance**: Best performing content types
- **Time Analysis**: Best days/hours to post
- **Export Reports**: CSV export functionality

### 5. AI Insights
- **Pattern Analysis**: AI-powered performance insights
- **Optimal Timing**: Best posting times recommendation
- **Headline Generator**: AI-generated catchy headlines
- **Content Tips**: Best practices and templates

## 🔧 API Endpoints

### Posts
- `GET /api/posts` - List all posts
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update post
- `PATCH /api/posts/:id/schedule` - Update schedule
- `DELETE /api/posts/:id` - Delete post

### Analytics
- `GET /api/analytics/engagement` - Engagement metrics
- `GET /api/analytics/patterns` - Posting patterns
- `GET /api/analytics/export?format=csv` - Export data

### AI
- `POST /api/ai/analyze-patterns` - Analyze performance
- `POST /api/ai/recommend-time` - Get optimal times
- `POST /api/ai/generate-headline` - Generate headlines

## 🎨 UI Components

### Dashboard
- Stats cards with trends
- Top posts ranking
- Recent activity feed

### Calendar
- FullCalendar integration
- Drag-and-drop events
- Multiple views (month/week/day)

### Post Editor
- 3-tab interface (Editor/Schedule/AI)
- Category selection
- Tag management
- AI headline generation

### Charts
- Chart.js visualizations
- Line, bar, doughnut charts
- Interactive data display

## 🛠 Development

### Running in Development Mode

```bash
# Start both frontend and backend
npm run dev

# Or separately:
npm run server  # Backend on port 5000
npm run client  # Frontend on port 3000
```

### Database Operations

```bash
# Seed sample data
npm run seed

# Clear all data (in server console)
> Post.deleteMany({})
> Metrics.deleteMany({})
```

### Building for Production

```bash
# Build React app
cd client
npm run build

# Start production server
cd ../server
NODE_ENV=production npm start
```

## 🔒 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 5000) |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `AI_PROVIDER` | 'openai' or 'claude' | No (default: openai) |
| `OPENAI_API_KEY` | OpenAI API key | If using OpenAI |
| `CLAUDE_API_KEY` | Claude API key | If using Claude |
| `OPENAI_MODEL` | GPT model to use | No (default: gpt-4) |
| `CLAUDE_MODEL` | Claude model to use | No (default: claude-sonnet-4) |

### MongoDB Setup

**Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/spotmies
```

**MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/spotmies?retryWrites=true&w=majority
```

## 📊 Sample Data

The seed script creates:

- **50 Posts** across 6 categories
- **Engagement Metrics** for each post (views, clicks, shares, etc.)
- **Time-spanned Data**: Posts from the last 90 days
- **Various Content Types**: Technology, Marketing, Lifestyle, Business, Education, Entertainment

### Data Distribution

| Category | Posts | % |
|----------|-------|---|
| Technology | ~8 | 16% |
| Marketing | ~8 | 16% |
| Lifestyle | ~8 | 16% |
| Business | ~8 | 16% |
| Education | ~8 | 16% |
| Entertainment | ~10 | 20% |

## 🚨 Troubleshooting

### MongoDB Connection Failed
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB (macOS)
brew services start mongodb-community

# Or use MongoDB Atlas cloud database
```

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### npm Install Errors
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### CORS Errors
Ensure the frontend URL is correct in CORS configuration:
```javascript
// server/index.js
app.use(cors({
  origin: 'http://localhost:3000'
}));
```

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🎉 Next Steps

1. **Add Your Own Data**: Delete sample data and add your real posts
2. **Connect Real AI**: Add your OpenAI/Claude API key for AI features
3. **Customize Branding**: Update colors, logos, and theme
4. **Add Authentication**: Implement user login/signup
5. **Deploy to Production**: Use Heroku, Vercel, or AWS

## 📚 Resources

- **FullCalendar**: https://fullcalendar.io/docs/react
- **Chart.js**: https://www.chartjs.org/docs/
- **Tailwind CSS**: https://tailwindcss.com/docs
- **React**: https://react.dev/learn
- **MongoDB**: https://www.mongodb.com/docs
- **OpenAI**: https://platform.openai.com/docs
- **Claude**: https://docs.anthropic.com

## 🆘 Getting Help

1. **Check the README.md** for detailed documentation
2. **Review console errors** in browser DevTools
3. **Check server logs** in terminal
4. **Verify environment variables** are set correctly
5. **Ensure MongoDB is running** and accessible

---

**Built with ❤️ using React, Node.js, MongoDB, and AI**

