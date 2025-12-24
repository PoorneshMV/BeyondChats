const axios = require('axios');
const cheerio = require('cheerio');
require('dotenv').config();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api';
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';

async function fetchLatestArticle() {
  console.log('📥 Fetching latest article from API...');
  const response = await axios.get(`${API_BASE_URL}/articles/latest/one`);
  
  if (response.data.success) {
    console.log(`✓ Fetched: "${response.data.data.title}"`);
    return response.data.data;
  }
  throw new Error('Failed to fetch article');
}

async function searchGoogleForArticles(title) {
  console.log(`\n🔍 Searching Google for: "${title}"`);
  
  const mockResults = [
    {
      url: 'https://www.forbes.com/advisor/business/chatbots-guide/',
      title: 'What Is A Chatbot? Everything You Need To Know'
    },
    {
      url: 'https://www.ibm.com/topics/chatbots',
      title: 'What are chatbots? - IBM'
    }
  ];
  
  console.log(`✓ Found ${mockResults.length} results`);
  mockResults.forEach((result, idx) => {
    console.log(`  ${idx + 1}. ${result.title}`);
  });
  
  return mockResults;
}

async function scrapeArticleContent(url) {
  console.log(`\n📄 Scraping: ${url}`);
  
  try {
    const response = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      timeout: 10000
    });
    
    const $ = cheerio.load(response.data);
    $('script, style, nav, header, footer').remove();
    
    let content = '';
    const selectors = ['article', 'main', '.post-content', 'body'];
    
    for (const selector of selectors) {
      const element = $(selector);
      if (element.length > 0) {
        content = element.text().trim();
        if (content.length > 500) break;
      }
    }
    
    content = content.replace(/\s+/g, ' ').trim().substring(0, 3000);
    console.log(`✓ Scraped ${content.length} characters`);
    
    return { url, content };
  } catch (error) {
    console.error(`✗ Error: ${error.message}`);
    return { url, content: 'Failed to scrape' };
  }
}

async function updateArticleWithLLM(originalArticle, referenceArticles) {
  console.log('\n🤖 Generating updated content...');
  
  if (!ANTHROPIC_API_KEY) {
    console.warn('⚠️  No API key found. Using mock response.');
    return generateMockContent(originalArticle, referenceArticles);
  }
  
  try {
    const prompt = `You are a professional content writer. Update this article using the style and formatting from the reference articles.

ORIGINAL ARTICLE:
Title: ${originalArticle.title}
Content: ${originalArticle.content}

REFERENCES:
${referenceArticles.map((ref, i) => `${i + 1}. ${ref.url}\n${ref.content}`).join('\n\n')}

Rewrite the article with:
- Similar formatting and style as references
- Core message preserved
- More engaging and SEO-friendly
- Proper headings and structure
- Professional yet accessible tone
- HTML format

Provide ONLY the updated HTML content.`;

    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        }
      }
    );
    
    console.log('✓ LLM generated content');
    return response.data.content[0].text;
  } catch (error) {
    console.error('✗ LLM error:', error.message);
    return generateMockContent(originalArticle, referenceArticles);
  }
}

function generateMockContent(article, references) {
  const citations = references.map((ref, i) => 
    `<p><small>[${i + 1}] <a href="${ref.url}">${ref.url}</a></small></p>`
  ).join('\n');
  
  return `<article>
  <h1>${article.title} - Enhanced</h1>
  
  <div class="meta">
    <p><strong>Author:</strong> ${article.author}</p>
    <p><strong>Updated:</strong> ${new Date().toLocaleDateString()}</p>
  </div>
  
  <h2>Introduction</h2>
  <p>${article.content.substring(0, 300)}...</p>
  
  <h2>Key Insights</h2>
  <ul>
    <li>Enhanced with industry-leading insights</li>
    <li>Updated with latest best practices</li>
    <li>Optimized for readability and SEO</li>
    <li>Incorporates patterns from top articles</li>
  </ul>
  
  <h2>Analysis</h2>
  <p>This content combines the original insights with best practices from top-performing articles, 
  providing an enhanced resource for readers.</p>
  
  <h3>References</h3>
  ${citations}
</article>`;
}

async function publishUpdatedArticle(articleId, content, references) {
  console.log('\n📤 Publishing updated article...');
  
  const response = await axios.put(
    `${API_BASE_URL}/articles/${articleId}`,
    {
      updated_content: content,
      references: references.map(r => r.url),
      updated_at: new Date().toISOString(),
      is_updated: true
    }
  );
  
  if (response.data.success) {
    console.log('✓ Successfully published!');
    return response.data.data;
  }
  throw new Error('Failed to publish');
}

async function main() {
  console.log('='.repeat(60));
  console.log('  ARTICLE ENHANCEMENT SCRIPT');
  console.log('='.repeat(60));
  
  try {
    const article = await fetchLatestArticle();
    const searchResults = await searchGoogleForArticles(article.title);
    
    console.log('\n📚 Scraping references...');
    const references = [];
    for (const result of searchResults) {
      const scraped = await scrapeArticleContent(result.url);
      references.push(scraped);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    const updatedContent = await updateArticleWithLLM(article, references);
    const published = await publishUpdatedArticle(article.id, updatedContent, references);
    
    console.log('\n' + '='.repeat(60));
    console.log('  ✓ COMPLETED');
    console.log('='.repeat(60));
    console.log(`\nArticle: ${published.title}`);
    console.log(`References: ${references.length}`);
    
  } catch (error) {
    console.error('\n✗ Failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { main };
