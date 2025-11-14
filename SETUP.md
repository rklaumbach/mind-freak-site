# Setup Guide

This guide will help you set up authentication, database, and cloud storage for the MindFreak site.

## Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (free tier works)
- Vercel account (for blob storage)
- ElevenLabs API key
- Modal account (for LLM deployment)

## Step 1: Environment Variables

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Fill in all the required environment variables in `.env.local`:

### MongoDB Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist your IP address (or use `0.0.0.0/0` for development)
5. Get your connection string and add it to `MONGODB_URI`

### NextAuth Secret

Generate a random secret:
```bash
openssl rand -base64 32
```

Add it to `AUTH_SECRET` in `.env.local`.

### Vercel Blob Storage

1. Go to your Vercel Dashboard
2. Navigate to Storage > Blob
3. Create a new Blob store (or use existing)
4. Copy the `BLOB_READ_WRITE_TOKEN` and add it to `.env.local`

### ElevenLabs API Key

1. Sign up at [ElevenLabs](https://elevenlabs.io/)
2. Get your API key from the dashboard
3. Add it to `ELEVENLABS_API_KEY` in `.env.local`

### Modal Endpoint

1. Deploy your LLM service to Modal (see `/home/me/Documents/modal/magnum_vllm.py`)
2. Get the endpoint URL from Modal dashboard
3. Add it to `MODAL_ENDPOINT_URL` in `.env.local`

## Step 2: Install Dependencies

```bash
npm install
```

## Step 3: Run the Development Server

```bash
npm run dev
```

## Step 4: Create Your First User

1. Navigate to `http://localhost:3000`
2. You'll be redirected to `/auth/signup`
3. Create an account
4. You'll be redirected to the main app

## Features

### Authentication
- User registration and login
- Protected routes (middleware redirects to signin)
- Session management with NextAuth.js

### Chat Persistence
- All chat messages are saved to MongoDB
- Chat history is loaded when you open a character chat
- Messages are auto-saved after 1 second of inactivity

### User Data Storage
- User profiles stored in MongoDB
- `isSubscribed` field for subscription management
- Chat sessions linked to users

### Image Storage (Vercel Blob)
- API endpoint at `/api/images/upload` for uploading images
- Images can be migrated from `/public` to Vercel Blob
- Use the blob URLs in your character data

## Database Schema

### User
- `email` (unique, required)
- `password` (hashed with bcrypt)
- `name` (optional)
- `isSubscribed` (boolean, default: false)
- `createdAt`, `updatedAt` (timestamps)

### ChatSession
- `userId` (ObjectId, references User)
- `characterId` (number)
- `messages` (array of message objects)
- `createdAt`, `updatedAt` (timestamps)
- Unique index on `userId` + `characterId`

## API Routes

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/[...nextauth]` - NextAuth endpoints
- `GET /api/chat/session?characterId=X` - Load chat history
- `POST /api/chat/session` - Save chat history
- `POST /api/images/upload` - Upload image to Vercel Blob

## Migration: Moving Images to Blob Storage

To migrate images from `/public/characters` to Vercel Blob:

1. Create a migration script that:
   - Reads all images from `/public/characters`
   - Uploads them to Vercel Blob using `/api/images/upload`
   - Updates the character data with new blob URLs

2. Example migration script structure:
   ```typescript
   // scripts/migrate-images.ts
   // Read files from public/characters
   // Upload each to blob storage
   // Update characters.ts with new URLs
   ```

## Troubleshooting

### "MONGODB_URI not defined"
- Make sure `.env.local` exists and has `MONGODB_URI` set
- Restart the dev server after adding environment variables

### "Unauthorized" errors
- Check that you're logged in
- Clear cookies and try logging in again

### Chat history not loading
- Check MongoDB connection
- Verify the user ID in the session matches the database
- Check browser console for errors

### Images not loading from blob
- Verify `BLOB_READ_WRITE_TOKEN` is set correctly
- Check Vercel Blob storage quota
- Ensure images were uploaded successfully





