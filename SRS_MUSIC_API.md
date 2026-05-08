# SRS - Music Streaming SUT API

## 1. Overview

- **Purpose:** Cung cap API gia lap de tao va thuc thi test tu dong dua tren API Spec.
- **Domain:** Music Streaming App (Spotify thu nho).
- **Base URL:** `http://localhost:3000/api`
- **Auth:** JWT Bearer token, thu duoc tu `POST /auth/login` hoac `POST /auth/register`.

## 2. Common Conventions

### 2.1 Response Format

- **Success:**

```json
{
  "data": { "...": "..." }
}
```

- **Error:**

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": ["Optional detail strings"]
  }
}
```

### 2.2 Standard Headers

- `Content-Type: application/json`
- `Authorization: Bearer <token>` (bat buoc cho cac endpoint can auth)

### 2.3 Roles

- `user`: quyen mac dinh.
- `admin`: co quyen tao/sua/xoa tracks.

### 2.4 MongoDB IDs

- Tat ca `id` la **MongoDB ObjectId** (24 ky tu hex).
- Khi **tao moi** (POST), `id` duoc server tu sinh, **khong can** gui trong request body.

## 3. Data Models

### 3.1 User

- `id` (string, required, ObjectId 24 hex)
- `email` (string, required, format: email)
- `name` (string, required)
- `role` (string, enum: user|admin)
- `avatarUrl` (string, optional, format: uri)
- `bio` (string, optional, max 280)
- `createdAt` (string, ISO datetime)

### 3.2 Track

- `id` (string, required, ObjectId 24 hex)
- `title` (string, required, length > 0)
- `artist` (string, required, length > 0)
- `album` (string, optional)
- `genre` (string, required)
- `durationSec` (integer, required, min 1)
- `releaseDate` (string, optional, format: YYYY-MM-DD)
- `createdBy` (string, required, ObjectId 24 hex)
- `createdAt` (string, ISO datetime)
- `updatedAt` (string, ISO datetime)

### 3.3 Playlist

- `id` (string, required, ObjectId 24 hex)
- `name` (string, required, length > 0)
- `description` (string, optional, max 500)
- `isPublic` (boolean, default false)
- `ownerId` (string, required, ObjectId 24 hex)
- `trackIds` (array of string, ObjectId 24 hex)
- `createdAt` (string, ISO datetime)
- `updatedAt` (string, ISO datetime)

## 4. API Endpoints

### 4.0 System

#### 4.0.1 Health Check

- **Endpoint:** `GET /health`
- **Headers:** None
- **Success 200:**

```json
{
  "data": {
    "status": "ok",
    "uptimeSec": 120,
    "timestamp": "2026-05-08T10:00:00Z"
  }
}
```

- **Errors:**
  - **500:**

```json
{ "error": { "code": "INTERNAL_ERROR", "message": "Unexpected server error" } }
```

### 4.1 Auth

#### 4.1.1 Register

- **Endpoint:** `POST /auth/register`
- **Headers:** `Content-Type: application/json`
- **Body:**
  - `email` (string, required, email)
  - `password` (string, required, min 8)
  - `name` (string, required)
  - `role` (string, optional, enum: user|admin)
- **Success 201:**

```json
{
  "data": {
    "user": {
      "id": "663b1f2a1d8e9f0c4a9f8b21",
      "email": "a@b.com",
      "name": "A",
      "role": "user",
      "createdAt": "2026-05-08T10:00:00Z"
    },
    "token": "<jwt>"
  }
}
```

- **Errors:**
  - **400:**

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid request body" } }
```

- **500:**

```json
{ "error": { "code": "INTERNAL_ERROR", "message": "Unexpected server error" } }
```

#### 4.1.2 Login

- **Endpoint:** `POST /auth/login`
- **Headers:** `Content-Type: application/json`
- **Body:**
  - `email` (string, required, email)
  - `password` (string, required, min 8)
- **Success 200:**

```json
{ "data": { "token": "<jwt>" } }
```

- **Errors:**
  - **401:**

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

- **500:**

```json
{ "error": { "code": "INTERNAL_ERROR", "message": "Unexpected server error" } }
```

### 4.2 Users

#### 4.2.1 Get Profile

- **Endpoint:** `GET /users/me`
- **Headers:** `Authorization: Bearer <token>`
- **Success 200:**

```json
{
  "data": {
    "id": "663b1f2a1d8e9f0c4a9f8b21",
    "email": "a@b.com",
    "name": "A",
    "role": "user"
  }
}
```

- **Errors:**
  - **401:**

```json
{ "error": { "code": "UNAUTHORIZED", "message": "Missing or invalid token" } }
```

#### 4.2.2 Update Profile

- **Endpoint:** `PUT /users/me`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  - `name` (string, optional, min 1)
  - `avatarUrl` (string, optional, uri)
  - `bio` (string, optional, max 280)
- **Success 200:**

```json
{
  "data": {
    "id": "663b1f2a1d8e9f0c4a9f8b21",
    "email": "a@b.com",
    "name": "New Name",
    "role": "user"
  }
}
```

- **Errors:**
  - **400:**

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid request body" } }
```

- **401:**

```json
{ "error": { "code": "UNAUTHORIZED", "message": "Missing or invalid token" } }
```

### 4.3 Tracks

#### 4.3.1 List Tracks

- **Endpoint:** `GET /tracks`
- **Query:**
  - `page` (int, optional, min 1, default 1)
  - `limit` (int, optional, min 1, max 100, default 10)
  - `q` (string, optional, search by title/artist/album)
  - `genre` (string, optional)
- **Success 200:**

```json
{
  "data": {
    "items": [
      {
        "id": "663b23ab9c0c2b4e6c1a9d88",
        "title": "Ocean Drive",
        "artist": "Neon Echo",
        "genre": "electronic"
      }
    ],
    "pagination": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

- **Errors:**
  - **400:**

```json
{
  "error": { "code": "VALIDATION_ERROR", "message": "Invalid query parameters" }
}
```

#### 4.3.2 Get Track Detail

- **Endpoint:** `GET /tracks/{id}`
- **Path:** `id` (string, required, ObjectId 24 hex)
- **Success 200:**

```json
{
  "data": {
    "id": "663b23ab9c0c2b4e6c1a9d88",
    "title": "Ocean Drive",
    "artist": "Neon Echo"
  }
}
```

- **Errors:**
  - **404:**

```json
{ "error": { "code": "TRACK_NOT_FOUND", "message": "Track not found" } }
```

#### 4.3.3 Create Track (Admin)

- **Endpoint:** `POST /tracks`
- **Headers:** `Authorization: Bearer <token>` (admin)
- **Body:**
  - `title` (string, required, min 1)
  - `artist` (string, required, min 1)
  - `album` (string, optional)
  - `genre` (string, required)
  - `durationSec` (int, required, min 1)
  - `releaseDate` (string, optional, YYYY-MM-DD)
- **Note:** khong gui `id`, `createdBy`, `createdAt`, `updatedAt` trong request body.
- **Success 201:**

```json
{
  "data": {
    "id": "663b24479c0c2b4e6c1a9d90",
    "title": "New Song",
    "artist": "Band"
  }
}
```

- **Errors:**
  - **400:**

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid request body" } }
```

- **401:**

```json
{ "error": { "code": "UNAUTHORIZED", "message": "Missing or invalid token" } }
```

- **403:**

```json
{ "error": { "code": "FORBIDDEN", "message": "Admin role required" } }
```

#### 4.3.4 Update Track (Admin)

- **Endpoint:** `PUT /tracks/{id}`
- **Headers:** `Authorization: Bearer <token>` (admin)
- **Path:** `id` (string, required, ObjectId 24 hex)
- **Body:** at least 1 field
  - `title` (string, optional)
  - `artist` (string, optional)
  - `album` (string, optional)
  - `genre` (string, optional)
  - `durationSec` (int, optional, min 1)
  - `releaseDate` (string, optional, YYYY-MM-DD)
- **Success 200:**

```json
{ "data": { "id": "663b23ab9c0c2b4e6c1a9d88", "title": "Updated" } }
```

- **Errors:**
  - **400**, **401**, **403**, **404** (Track not found)

#### 4.3.5 Delete Track (Admin)

- **Endpoint:** `DELETE /tracks/{id}`
- **Headers:** `Authorization: Bearer <token>` (admin)
- **Path:** `id` (string, required, ObjectId 24 hex)
- **Success 200:**

```json
{ "data": { "id": "663b23ab9c0c2b4e6c1a9d88" } }
```

- **Errors:**
  - **401**, **403**, **404**

#### 4.3.6 List Genres

- **Endpoint:** `GET /genres`
- **Success 200:**

```json
{ "data": ["electronic", "indie"] }
```

### 4.4 Playlists

#### 4.4.1 Create Playlist

- **Endpoint:** `POST /playlists`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  - `name` (string, required, min 1)
  - `description` (string, optional, max 500)
  - `isPublic` (boolean, optional)
- **Note:** khong gui `id`, `ownerId`, `trackIds`, `createdAt`, `updatedAt` trong request body.
- **Success 201:**

```json
{ "data": { "id": "663b2b2a0c5c0d6f7e12a321", "name": "Focus" } }
```

- **Errors:**
  - **400**, **401**

#### 4.4.2 List My Playlists

- **Endpoint:** `GET /playlists/me`
- **Headers:** `Authorization: Bearer <token>`
- **Success 200:**

```json
{ "data": [{ "id": "663b2b2a0c5c0d6f7e12a321", "name": "Focus" }] }
```

- **Errors:**
  - **401**

#### 4.4.3 Get Playlist Detail

- **Endpoint:** `GET /playlists/{id}`
- **Headers:** `Authorization: Bearer <token>`
- **Path:** `id` (string, required, ObjectId 24 hex)
- **Success 200:**

```json
{ "data": { "id": "663b2b2a0c5c0d6f7e12a321", "name": "Focus", "tracks": [] } }
```

- **Errors:**
  - **403:** private playlist
  - **404:** not found

#### 4.4.4 Update Playlist

- **Endpoint:** `PUT /playlists/{id}`
- **Headers:** `Authorization: Bearer <token>`
- **Path:** `id` (string, required, ObjectId 24 hex)
- **Body:** at least 1 field
  - `name` (string, optional)
  - `description` (string, optional)
  - `isPublic` (boolean, optional)
- **Success 200:**

```json
{ "data": { "id": "663b2b2a0c5c0d6f7e12a321", "name": "Chill" } }
```

- **Errors:**
  - **400**, **401**, **403**, **404**

#### 4.4.5 Delete Playlist

- **Endpoint:** `DELETE /playlists/{id}`
- **Headers:** `Authorization: Bearer <token>`
- **Path:** `id` (string, required, ObjectId 24 hex)
- **Success 200:**

```json
{ "data": { "id": "663b2b2a0c5c0d6f7e12a321" } }
```

- **Errors:**
  - **401**, **403**, **404**

#### 4.4.6 Add Track to Playlist

- **Endpoint:** `POST /playlists/{id}/tracks`
- **Headers:** `Authorization: Bearer <token>`
- **Path:** `id` (string, required, ObjectId 24 hex)
- **Body:**
  - `trackId` (string, required, ObjectId 24 hex)
- **Success 200:**

```json
{
  "data": {
    "id": "663b2b2a0c5c0d6f7e12a321",
    "trackIds": ["663b23ab9c0c2b4e6c1a9d88"]
  }
}
```

- **Errors:**
  - **400**, **401**, **403**, **404** (playlist or track)

#### 4.4.7 Remove Track from Playlist

- **Endpoint:** `DELETE /playlists/{id}/tracks/{trackId}`
- **Headers:** `Authorization: Bearer <token>`
- **Path:**
  - `id` (string, required, ObjectId 24 hex)
  - `trackId` (string, required, ObjectId 24 hex)
- **Success 200:**

```json
{ "data": { "id": "663b2b2a0c5c0d6f7e12a321", "trackIds": [] } }
```

- **Errors:**
  - **401**, **403**, **404**

## 5. Error Codes

- `VALIDATION_ERROR`: input sai format/rules
- `UNAUTHORIZED`: thieu/khong hop le JWT
- `FORBIDDEN`: khong du quyen
- `TRACK_NOT_FOUND`, `PLAYLIST_NOT_FOUND`
- `INTERNAL_ERROR`: loi server
