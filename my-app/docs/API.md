# TodoList API Documentation

## Overview

This document describes the REST API endpoints for the TodoList application. The API provides authentication and todo management functionality with MongoDB backend.

**Base URL:** `http://localhost:3001/api`

## Authentication

All todo endpoints require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Authentication Endpoints

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Missing required fields or invalid data
- `409 Conflict`: Email already exists

#### POST /auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Missing email or password
- `401 Unauthorized`: Invalid credentials

#### GET /auth/profile
Get current user profile (requires authentication).

**Response (200 OK):**
```json
{
  "user": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2023-09-06T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Invalid or missing token

#### PUT /auth/profile
Update user profile (requires authentication).

**Request Body:**
```json
{
  "name": "John Smith",
  "email": "johnsmith@example.com"
}
```

**Response (200 OK):**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "name": "John Smith",
    "email": "johnsmith@example.com"
  }
}
```

#### PUT /auth/change-password
Change user password (requires authentication).

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword456"
}
```

**Response (200 OK):**
```json
{
  "message": "Password changed successfully"
}
```

**Error Responses:**
- `400 Bad Request`: Missing passwords or invalid current password
- `401 Unauthorized`: Invalid or missing token

## Todo Management

### Todo Endpoints

#### GET /todos
Get user's todos with optional filtering and pagination.

**Query Parameters:**
- `filter` (optional): `all`, `active`, `completed`
- `search` (optional): Search query to filter todos by text
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50)

**Response (200 OK):**
```json
{
  "todos": [
    {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
      "text": "Complete project documentation",
      "completed": false,
      "userId": "64f8a1b2c3d4e5f6a7b8c9d0",
      "createdAt": "2023-09-06T10:30:00.000Z",
      "updatedAt": "2023-09-06T10:30:00.000Z",
      "order": 1
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 1,
    "pages": 1
  }
}
```

#### POST /todos
Create a new todo.

**Request Body:**
```json
{
  "text": "Complete project documentation"
}
```

**Response (201 Created):**
```json
{
  "message": "Todo created successfully",
  "todo": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
    "text": "Complete project documentation",
    "completed": false,
    "userId": "64f8a1b2c3d4e5f6a7b8c9d0",
    "createdAt": "2023-09-06T10:30:00.000Z",
    "updatedAt": "2023-09-06T10:30:00.000Z",
    "order": 1
  }
}
```

**Error Responses:**
- `400 Bad Request`: Missing or empty text field
- `401 Unauthorized`: Invalid or missing token

#### PUT /todos/:id
Update an existing todo.

**Request Body:**
```json
{
  "text": "Updated todo text",
  "completed": true
}
```

**Response (200 OK):**
```json
{
  "message": "Todo updated successfully",
  "todo": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
    "text": "Updated todo text",
    "completed": true,
    "userId": "64f8a1b2c3d4e5f6a7b8c9d0",
    "createdAt": "2023-09-06T10:30:00.000Z",
    "updatedAt": "2023-09-06T11:00:00.000Z",
    "order": 1
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid data
- `401 Unauthorized`: Invalid or missing token
- `404 Not Found`: Todo not found or doesn't belong to user

#### DELETE /todos/:id
Delete a todo.

**Response (200 OK):**
```json
{
  "message": "Todo deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized`: Invalid or missing token
- `404 Not Found`: Todo not found or doesn't belong to user

#### PUT /todos/bulk
Update multiple todos at once.

**Request Body:**
```json
{
  "updates": [
    {
      "id": "64f8a1b2c3d4e5f6a7b8c9d1",
      "completed": true
    },
    {
      "id": "64f8a1b2c3d4e5f6a7b8c9d2",
      "text": "Updated text"
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "message": "Todos updated successfully",
  "updated": 2
}
```

#### DELETE /todos/completed
Delete all completed todos for the authenticated user.

**Response (200 OK):**
```json
{
  "message": "Completed todos deleted successfully",
  "deleted": 5
}
```

#### PUT /todos/reorder
Reorder todos by updating their order values.

**Request Body:**
```json
{
  "orders": [
    {
      "id": "64f8a1b2c3d4e5f6a7b8c9d1",
      "order": 1
    },
    {
      "id": "64f8a1b2c3d4e5f6a7b8c9d2",
      "order": 2
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "message": "Todos reordered successfully"
}
```

## Data Models

### User Model
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Todo Model
```javascript
{
  _id: ObjectId,
  text: String (required),
  completed: Boolean (default: false),
  userId: ObjectId (required, ref: 'User'),
  order: Number (optional),
  createdAt: Date,
  updatedAt: Date
}
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message description",
  "details": "Additional error details (optional)"
}
```

### Common HTTP Status Codes
- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required or invalid
- `403 Forbidden`: Access denied
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource already exists
- `500 Internal Server Error`: Server error

## Rate Limiting

The API implements rate limiting to prevent abuse:
- **Authentication endpoints**: 5 requests per minute per IP
- **Todo endpoints**: 100 requests per minute per authenticated user

When rate limit is exceeded, the API returns:
```json
{
  "error": "Too many requests",
  "retryAfter": 60
}
```

## CORS

The API supports Cross-Origin Resource Sharing (CORS) for frontend applications running on:
- `http://localhost:3000`
- `http://localhost:5173`
- `http://localhost:5174`

## Security

- Passwords are hashed using bcrypt
- JWT tokens expire after 24 hours
- All sensitive endpoints require authentication
- Input validation and sanitization on all endpoints
- MongoDB injection protection