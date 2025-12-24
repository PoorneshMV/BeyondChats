const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, '../scraped_articles.json');

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const readDatabase = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const writeDatabase = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

app.get('/api/articles', (req, res) => {
  try {
    const articles = readDatabase();
    res.json({
      success: true,
      count: articles.length,
      data: articles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching articles',
      error: error.message
    });
  }
});

app.get('/api/articles/:id', (req, res) => {
  try {
    const articles = readDatabase();
    const article = articles.find(a => a.id === parseInt(req.params.id));
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching article',
      error: error.message
    });
  }
});

app.get('/api/articles/latest/one', (req, res) => {
  try {
    const articles = readDatabase();
    if (articles.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No articles found'
      });
    }
    
    const sortedArticles = articles.sort((a, b) => 
      new Date(b.published_date) - new Date(a.published_date)
    );
    
    res.json({
      success: true,
      data: sortedArticles[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching latest article',
      error: error.message
    });
  }
});

app.post('/api/articles', (req, res) => {
  try {
    const articles = readDatabase();
    const newArticle = {
      id: articles.length > 0 ? Math.max(...articles.map(a => a.id)) + 1 : 1,
      ...req.body,
      scraped_at: new Date().toISOString()
    };
    
    articles.push(newArticle);
    writeDatabase(articles);
    
    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: newArticle
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating article',
      error: error.message
    });
  }
});

app.put('/api/articles/:id', (req, res) => {
  try {
    const articles = readDatabase();
    const index = articles.findIndex(a => a.id === parseInt(req.params.id));
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    articles[index] = {
      ...articles[index],
      ...req.body,
      id: articles[index].id,
      updated_at: new Date().toISOString()
    };
    
    writeDatabase(articles);
    
    res.json({
      success: true,
      message: 'Article updated successfully',
      data: articles[index]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating article',
      error: error.message
    });
  }
});

app.delete('/api/articles/:id', (req, res) => {
  try {
    const articles = readDatabase();
    const filteredArticles = articles.filter(a => a.id !== parseInt(req.params.id));
    
    if (filteredArticles.length === articles.length) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    writeDatabase(filteredArticles);
    
    res.json({
      success: true,
      message: 'Article deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting article',
      error: error.message
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`✓ Server is running on port ${PORT}`);
  console.log(`✓ API endpoints available at http://localhost:${PORT}/api`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  GET    /api/articles          - Get all articles`);
  console.log(`  GET    /api/articles/:id      - Get article by ID`);
  console.log(`  GET    /api/articles/latest/one - Get latest article`);
  console.log(`  POST   /api/articles          - Create new article`);
  console.log(`  PUT    /api/articles/:id      - Update article`);
  console.log(`  DELETE /api/articles/:id      - Delete article`);
});

module.exports = app;
