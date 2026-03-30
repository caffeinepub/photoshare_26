# PhotoShare

## Current State
New project with no existing application code.

## Requested Changes (Diff)

### Add
- Instagram-style social photo sharing app
- User authentication (login/logout via Internet Identity)
- Photo upload with caption (blob-storage)
- Photo feed showing all posts in reverse-chronological order
- Like/unlike posts
- Comments on posts
- User profile page showing their own posts
- Stories bar at the top (with placeholder/avatar UI)
- Post detail view with comments
- Bottom navigation bar (Home, Search, Add, Profile)

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: posts (id, userId, username, imageId, caption, timestamp, likes[], comments[]), comments (text, userId, username, timestamp)
2. Backend APIs: createPost, getPosts, likePost, unlikePost, addComment, getUserPosts, deletePost
3. Frontend: App with bottom nav, Feed page, Upload page, Profile page
4. Wire authorization for user identity
5. Wire blob-storage for photo uploads
