import requests
from bs4 import BeautifulSoup
import json
from datetime import datetime

# List of the 5 oldest article URLs based on the last pages
article_urls = [
    "https://beyondchats.com/blogs/introduction-to-chatbots/",
    "https://beyondchats.com/blogs/sales-chatbots/",
    "https://beyondchats.com/blogs/boost-conversion-rate-using-chatbots/",
    "https://beyondchats.com/blogs/common-customer-service-issues/",
    "https://beyondchats.com/blogs/chatbots-vs-live-chat/"
]

articles_data = []

print("Scraping articles...")

for idx, url in enumerate(article_urls, 1):
    try:
        print(f"\nScraping article {idx}: {url}")
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Extract title
        title_elem = soup.find('h1') or soup.find('h2', class_='entry-title')
        title = title_elem.get_text(strip=True) if title_elem else "No Title"
        
        # Extract author
        author_elem = soup.find('a', rel='author') or soup.find(class_='author')
        author = author_elem.get_text(strip=True) if author_elem else "Unknown"
        
        # Extract date
        date_elem = soup.find('time') or soup.find(class_='published')
        published_date = date_elem.get('datetime', date_elem.get_text(strip=True)) if date_elem else datetime.now().isoformat()
        
        # Extract main content
        content_elem = soup.find('article') or soup.find(class_='entry-content') or soup.find('div', class_='content')
        
        if content_elem:
            # Remove script and style elements
            for script in content_elem(['script', 'style', 'nav', 'header', 'footer']):
                script.decompose()
            
            # Get text
            content = content_elem.get_text(separator='\n', strip=True)
            # Clean up extra whitespace
            content = '\n'.join([line.strip() for line in content.split('\n') if line.strip()])
        else:
            content = "Content not found"
        
        # Extract featured image
        image_elem = soup.find('img', class_='wp-post-image') or soup.find('meta', property='og:image')
        if image_elem:
            image_url = image_elem.get('src') or image_elem.get('content', '')
        else:
            image_url = ""
        
        article_data = {
            'id': idx,
            'title': title,
            'author': author,
            'published_date': published_date,
            'url': url,
            'image_url': image_url,
            'content': content[:5000],  # Limit content length for storage
            'full_content': content,
            'scraped_at': datetime.now().isoformat()
        }
        
        articles_data.append(article_data)
        print(f"✓ Successfully scraped: {title}")
        
    except Exception as e:
        print(f"✗ Error scraping {url}: {str(e)}")
        continue

# Save to JSON file
output_file = '/home/claude/beyondchats-project/scraped_articles.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(articles_data, f, indent=2, ensure_ascii=False)

print(f"\n✓ Successfully scraped {len(articles_data)} articles")
print(f"✓ Data saved to: {output_file}")
