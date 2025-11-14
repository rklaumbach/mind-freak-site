# Authentication & Storage Setup Summary

## ✅ What Has Been Implemented

### 1. User Authentication System
- **NextAuth.js v5** configured with credentials provider
- User registration endpoint (`/api/auth/register`)
- Sign in and sign up pages (`/auth/signin`, `/auth/signup`)
- Protected routes via middleware (redirects to signin if not authenticated)
- Session management with JWT
- Logout functionality in the gallery header

### 2. Database (MongoDB)
- **User Model**: Stores email, hashed password, name, isSubscribed flag
- **ChatSession Model**: Stores chat history per user per character
  - Unique index on `userId + characterId` (one session per user-character pair)
  - Messages array with id, senderId, content, timestamp
- Connection pooling with mongoose
- Automatic reconnection handling

### 3. Chat Persistence
- **Auto-load**: Chat history loads when opening a character chat
- **Auto-save**: Messages are saved to MongoDB after 1 second of inactivity (debounced)
- **Per-user, per-character**: Each user has separate chat sessions for each character
- Initial greeting only shown if no chat history exists

### 4. Vercel Blob Storage Setup
- Image upload API endpoint (`/api/images/upload`)
- Helper functions in `src/lib/blob.ts` for upload/delete/list
- Ready for migrating images from `/public/characters` to cloud storage

### 5. UI Updates
- Logout button in gallery header
- Protected routes redirect to signin
- Session provider wrapper for NextAuth client components

## 📁 File Structure

```
src/
├── auth.ts                          # NextAuth configuration
├── middleware.ts                    # Route protection
├── lib/
│   ├── mongodb.ts                   # MongoDB connection
│   └── blob.ts                      # Vercel Blob helpers
├── models/
│   ├── User.ts                      # User schema
│   └── ChatSession.ts              # Chat session schema
├── components/
│   ├── SessionProvider.tsx          # NextAuth session wrapper
│   └── ChatInterface.tsx           # Updated with persistence
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.ts  # NextAuth endpoints
│   │   │   └── register/route.ts       # User registration
│   │   ├── chat/
│   │   │   └── session/route.ts         # Load/save chat history
│   │   └── images/
│   │       └── upload/route.ts          # Image upload to blob
│   └── auth/
│       ├── signin/page.tsx             # Sign in page
│       └── signup/page.tsx              # Sign up page
```

## 🔧 Environment Variables Required

Create `.env.local` with:

```env
MONGODB_URI=mongodb+srv://...
AUTH_SECRET=your-secret-key
AUTH_URL=http://localhost:3000
ELEVENLABS_API_KEY=your-key
MODAL_ENDPOINT_URL=https://...
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
```

See `.env.local.example` for details.

## 🚀 Next Steps

### Immediate Setup:
1. **Set up MongoDB Atlas**:
   - Create free cluster
   - Get connection string
   - Add to `MONGODB_URI`

2. **Generate AUTH_SECRET**:
   ```bash
   openssl rand -base64 32
   ```

3. **Set up Vercel Blob**:
   - Create blob store in Vercel dashboard
   - Get read/write token
   - Add to `BLOB_READ_WRITE_TOKEN`

4. **Test the system**:
   - Run `npm run dev`
   - Try signing up
   - Start a chat
   - Refresh page - chat should persist!

### Future Enhancements:
1. **Image Migration Script**:
   - Create script to upload all `/public/characters/*` images to Vercel Blob
   - Update `characters.ts` with blob URLs
   - Remove images from `/public` folder

2. **User Profile Page**:
   - Display user info
   - Subscription management
   - Chat history overview

3. **Subscription System**:
   - Payment integration (Stripe)
   - Update `isSubscribed` field
   - Feature gating based on subscription

4. **Admin Panel**:
   - User management
   - Character management
   - Analytics

## 🔒 Security Notes

- Passwords are hashed with bcrypt (10 rounds)
- JWT tokens for sessions (no database lookups needed)
- Protected API routes check authentication
- MongoDB connection uses connection pooling
- Environment variables for sensitive data

## 📊 Database Indexes

- `User.email`: Unique index
- `ChatSession(userId, characterId)`: Unique compound index

This ensures:
- No duplicate emails
- One chat session per user-character pair
- Fast queries for chat history

## 🐛 Troubleshooting

**"MONGODB_URI not defined"**
- Check `.env.local` exists
- Restart dev server after adding env vars

**"Unauthorized" errors**
- Check you're logged in
- Verify session in browser cookies
- Check middleware is not blocking API routes

**Chat not saving**
- Check MongoDB connection
- Verify user ID in session
- Check browser console for errors
- Verify `/api/chat/session` endpoint works

**Images not uploading**
- Verify `BLOB_READ_WRITE_TOKEN` is set
- Check Vercel Blob quota
- Verify API route authentication

