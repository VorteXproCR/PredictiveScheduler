# SpotMies - AI-Powered Content Scheduling & Analytics Platform

A full-stack application that analyzes past engagement and uses AI to recommend optimal content publishing times and subject lines.

## 🎯 Features

- **📊 Analytics Dashboard**: View historical posts and engagement metrics
- **📅 Calendar View**: Interactive calendar with drag-and-drop scheduling
- **🤖 AI Recommendations**: OpenAI/Claude-powered predictions for best posting times and catchy headlines
- **📝 Content Scheduler**: Plan and schedule future posts with AI suggestions
- **📤 Export Options**: Export to CSV or mock publishing API
- **📈 Engagement Metrics**: Track views, clicks, shares, and engagement rates

## 🛠 Tech Stack

- **Frontend**: React.js, FullCalendar.io, Chart.js, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **AI Integration**: OpenAI GPT-4 / Claude API
- **State Management**: React Context API

## 📁 Project Structure

```
spotmies/
├── client/                 # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Calendar.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EngagementChart.jsx
│   │   │   ├── PostEditor.jsx
│   │   │   ├── PostList.jsx
│   │   │   ├── Scheduler.jsx
│   │   │   └── AIRecommendations.jsx
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── aiService.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.jsx
│   ├── package.json
│   └── tailwind.config.js
├── server/                 # Express backend
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Post.js
│   │   └── Metrics.js
│   ├── routes/
│   │   ├── posts.js
│   │   ├── analytics.js
│   │   └── ai.js
│   ├── services/
│   │   └── aiService.js
│   ├── utils/
│   │   └── sampleData.js
│   ├── index.js
│   └── .env.example
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)
- OpenAI API key or Claude API key

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/spotmies.git
cd spotmies
```

2. **Install dependencies**
```bash
# Install root dependencies
npm install

# Install client dependencies
cd client && npm install

# Install server dependencies
cd ../server && npm install
```

3. **Configure environment variables**
```bash
# In server directory
cp .env.example .env
```

Edit `.env` with your credentials:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/spotmies
OPENAI_API_KEY=your_openai_api_key
CLAUDE_API_KEY=your_claude_api_key
AI_PROVIDER=openai  # or 'claude'
```

4. **Seed sample data**
```bash
cd server
node utils/sampleData.js
```

5. **Start the application**
```bash
# Terminal 1 - Start backend
cd server
npm run dev

# Terminal 2 - Start frontend
cd client
npm start
```

6. **Open the app**
Navigate to `http://localhost:3000`

## 📊 API Endpoints

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create a new post
- `PUT /api/posts/:id` - Update a post
- `DELETE /api/posts/:id` - Delete a post
- `GET /api/posts/scheduled` - Get scheduled posts

### Analytics
- `GET /api/analytics/engagement` - Get engagement metrics
- `GET /api/analytics/patterns` - Get posting patterns
- `GET /api/analytics/export` - Export posts to CSV

### AI
- `POST /api/ai/recommend-time` - Get optimal posting times
- `POST /api/ai/generate-headline` - Generate catchy headlines
- `POST /api/ai/analyze-patterns` - Analyze engagement patterns

## 🎨 Key Features Explained

### AI-Powered Recommendations

The system analyzes historical data to provide:
- **Best Posting Times**: Uses pattern recognition to identify when your audience is most active
- **Headline Suggestions**: Generates engaging titles based on content analysis
- **Content Tips**: Provides recommendations for improving engagement

### Drag-and-Drop Scheduler

- Click and drag posts on the calendar to reschedule
- Visual indicators for scheduled vs published posts
- Color-coded engagement performance

### Engagement Analytics

- Interactive charts showing engagement trends
- Metrics: Views, Clicks, Shares, Engagement Rate
- Day-of-week and time-of-day analysis

## 📝 Sample Data

The seed script includes:
- 50 sample posts across different categories
- Engagement metrics for each post
- Various posting times and days
- Multiple content types

## 🔒 Security Notes

- Never commit `.env` files
- Use environment variables for all secrets
- Implement proper authentication for production

## 📄 License

MIT License - feel free to use for personal or commercial projects

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

Built with ❤️ using React, Node.js, and MongoDB

