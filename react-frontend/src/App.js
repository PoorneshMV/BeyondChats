import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [viewMode, setViewMode] = useState('original');

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/articles`);
      if (response.data.success) {
        setArticles(response.data.data);
      }
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch articles. Make sure the API server is running.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading articles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">
          <h2>⚠️ Error</h2>
          <p>{error}</p>
          <button onClick={fetchArticles} className="retry-btn">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>📚 BeyondChats Articles</h1>
          <p>Original & AI-Enhanced Content</p>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div className="stats-bar">
            <div className="stat">
              <span className="stat-value">{articles.length}</span>
              <span className="stat-label">Total Articles</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {articles.filter(a => a.updated_content).length}
              </span>
              <span className="stat-label">Enhanced</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {articles.filter(a => !a.updated_content).length}
              </span>
              <span className="stat-label">Original Only</span>
            </div>
          </div>

          <div className="articles-grid">
            {articles.map((article) => (
              <article key={article.id} className="article-card" onClick={() => {
                setSelectedArticle(article);
                setViewMode('original');
              }}>
                {article.image_url && (
                  <div className="article-image">
                    <img src={article.image_url} alt={article.title} />
                    {article.updated_content && (
                      <span className="badge updated-badge">✨ Enhanced</span>
                    )}
                  </div>
                )}
                
                <div className="article-content">
                  <h2 className="article-title">{article.title}</h2>
                  
                  <div className="article-meta">
                    <span className="author">👤 {article.author}</span>
                    <span className="date">
                      📅 {new Date(article.published_date).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="article-excerpt">
                    {article.content.substring(0, 150)}...
                  </p>
                  
                  <div className="article-footer">
                    <button className="read-more-btn">Read More →</button>
                    {article.updated_content && (
                      <span className="version-indicator">
                        2 versions
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      {selectedArticle && (
        <div className="modal-overlay" onClick={() => setSelectedArticle(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedArticle(null)}>×</button>
            
            <div className="modal-header">
              <h2>{selectedArticle.title}</h2>
              <div className="article-meta">
                <span>👤 {selectedArticle.author}</span>
                <span>📅 {new Date(selectedArticle.published_date).toLocaleDateString()}</span>
              </div>
            </div>

            {selectedArticle.updated_content && (
              <div className="version-toggle">
                <button
                  className={`toggle-btn ${viewMode === 'original' ? 'active' : ''}`}
                  onClick={() => setViewMode('original')}
                >
                  📄 Original
                </button>
                <button
                  className={`toggle-btn ${viewMode === 'updated' ? 'active' : ''}`}
                  onClick={() => setViewMode('updated')}
                >
                  ✨ Enhanced
                </button>
              </div>
            )}

            <div className="modal-content">
              {viewMode === 'original' ? (
                <div className="content-display">
                  {selectedArticle.image_url && (
                    <img src={selectedArticle.image_url} alt={selectedArticle.title} className="content-image" />
                  )}
                  <div className="content-text">
                    {selectedArticle.content.split('\n\n').map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                  <div className="source-link">
                    <a href={selectedArticle.url} target="_blank" rel="noopener noreferrer">
                      🔗 View Original Source
                    </a>
                  </div>
                </div>
              ) : (
                <div className="content-display updated-content">
                  <div className="update-notice">
                    <strong>✨ AI-Enhanced Version</strong>
                    <p>Optimized using insights from top-ranking articles</p>
                  </div>
                  <div 
                    className="content-html"
                    dangerouslySetInnerHTML={{ __html: selectedArticle.updated_content }}
                  />
                  {selectedArticle.references && selectedArticle.references.length > 0 && (
                    <div className="references-section">
                      <h3>📚 References:</h3>
                      <ul>
                        {selectedArticle.references.map((ref, idx) => (
                          <li key={idx}>
                            <a href={ref} target="_blank" rel="noopener noreferrer">{ref}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
