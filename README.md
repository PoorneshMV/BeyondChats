# BeyondChats Article Management System

A full-stack project that scrapes articles, enhances them with AI, and displays them beautifully.

## What's Inside

**Phase 1: REST API**
- Scraped 5 articles from BeyondChats
- Full CRUD operations
- Express/Node.js server
- JSON database

**Phase 2: AI Enhancement**
- Fetches latest article
- Searches Google for similar content
- Scrapes top articles
- Uses AI to enhance content
- Adds citations

**Phase 3: React Frontend**
- Beautiful, responsive UI
- Compare original vs enhanced versions
- Mobile-friendly
- Statistics dashboard

## Quick Start

```bash
# Extract and setup
tar -xzf beyondchats-complete-project.tar.gz
cd beyondchats-project
./setup.sh

# Start API (Terminal 1)
cd laravel-api
npm start

# Start Frontend (Terminal 2)
cd react-frontend
npm start

# Run Enhancement (Terminal 3, optional)
cd nodejs-script
npm start
```

Visit `http://localhost:3001` to see the app!

## Project Structure

```
beyondchats-project/
├── scraped_articles.json       # Database
├── laravel-api/               # REST API
│   ├── server.js
│   └── package.json
├── nodejs-script/             # Enhancement script
│   ├── index.js
│   └── package.json
└── react-frontend/            # React app
    ├── src/
    │   ├── App.js
    │   └── App.css
    └── package.json
```

## API Endpoints

```
GET    /api/articles              # All articles
GET    /api/articles/:id          # Single article
GET    /api/articles/latest/one   # Latest article
POST   /api/articles              # Create article
PUT    /api/articles/:id          # Update article
DELETE /api/articles/:id          # Delete article
```

## Features

- Clean, modern design
- Version comparison toggle
- Reference citations
- Responsive layout
- Real-time updates
- Error handling

## Configuration

For AI enhancement, add your API key:

```bash
cd nodejs-script
cp .env.example .env
# Edit .env: ANTHROPIC_API_KEY=your_key_here
```

The script works without an API key using mock data.

## Testing

```bash
./test.sh
```

This tests all API endpoints automatically.

## Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: React 18
- **Database**: JSON file
- **AI**: Anthropic Claude API
- **Scraping**: Axios + Cheerio

## Next Steps

1. Add authentication
2. Implement search
3. Add comments system
4. Deploy to production
5. Migrate to PostgreSQL

## Troubleshooting

**API won't start?**
- Check if port 3000 is free
- Run `npm install` in laravel-api/

**Frontend errors?**
- Check if port 3001 is free
- Run `npm install` in react-frontend/

**Script fails?**
- Ensure API is running
- Check scraped_articles.json exists

## License

Educational/demonstration project.
