# REST API Documentation

## Base URL
```
http://localhost:3000/api
```

## Endpoints

### 1. Health Check
Check if the API is running

**GET** `/api/health`

**Response:**
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2024-12-24T10:00:00.000Z"
}
```

---

### 2. Get All Articles
Retrieve all articles from the database

**GET** `/api/articles`

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": 1,
      "title": "Article Title",
      "author": "Author Name",
      "published_date": "2023-12-05",
      "url": "https://example.com/article",
      "image_url": "https://example.com/image.jpg",
      "content": "Article content...",
      "updated_content": null,
      "references": [],
      "scraped_at": "2024-12-24T10:00:00"
    }
  ]
}
```

---

### 3. Get Article by ID
Retrieve a specific article

**GET** `/api/articles/:id`

**Parameters:**
- `id` (path parameter): Article ID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Article Title",
    ...
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Article not found"
}
```

---

### 4. Get Latest Article
Retrieve the most recently published article

**GET** `/api/articles/latest/one`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 5,
    "title": "Latest Article",
    "published_date": "2023-12-12",
    ...
  }
}
```

---

### 5. Create New Article
Add a new article to the database

**POST** `/api/articles`

**Request Body:**
```json
{
  "title": "New Article Title",
  "author": "Author Name",
  "published_date": "2024-12-24",
  "url": "https://example.com/article",
  "image_url": "https://example.com/image.jpg",
  "content": "Article content here..."
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Article created successfully",
  "data": {
    "id": 6,
    "title": "New Article Title",
    ...
  }
}
```

---

### 6. Update Article
Update an existing article

**PUT** `/api/articles/:id`

**Parameters:**
- `id` (path parameter): Article ID

**Request Body:**
```json
{
  "updated_content": "<html>Updated content here...</html>",
  "references": ["https://ref1.com", "https://ref2.com"],
  "is_updated": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Article updated successfully",
  "data": {
    "id": 1,
    "updated_content": "<html>Updated content...</html>",
    "updated_at": "2024-12-24T11:00:00.000Z",
    ...
  }
}
```

---

### 7. Delete Article
Remove an article from the database

**DELETE** `/api/articles/:id`

**Parameters:**
- `id` (path parameter): Article ID

**Response:**
```json
{
  "success": true,
  "message": "Article deleted successfully"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Article not found"
}
```

---

## Error Codes

| Status Code | Description |
|------------|-------------|
| 200 | Success |
| 201 | Created |
| 404 | Not Found |
| 500 | Internal Server Error |

## cURL Examples

### Get all articles
```bash
curl http://localhost:3000/api/articles
```

### Get article by ID
```bash
curl http://localhost:3000/api/articles/1
```

### Create new article
```bash
curl -X POST http://localhost:3000/api/articles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Article",
    "author": "Test Author",
    "published_date": "2024-12-24",
    "url": "https://test.com",
    "content": "Test content"
  }'
```

### Update article
```bash
curl -X PUT http://localhost:3000/api/articles/1 \
  -H "Content-Type: application/json" \
  -d '{
    "updated_content": "<h1>Updated</h1>",
    "is_updated": true
  }'
```

### Delete article
```bash
curl -X DELETE http://localhost:3000/api/articles/1
```

## Notes

- All responses are in JSON format
- Content-Type should be `application/json` for POST/PUT requests
- IDs are auto-incremented integers
- Timestamps are in ISO 8601 format
- The database is a JSON file, changes are persisted automatically
