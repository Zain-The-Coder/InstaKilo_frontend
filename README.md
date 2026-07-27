# 📸 Instakilo - Modern Instagram Web Application

A pixel-perfect, full-featured Instagram Clone frontend built with **React 19**, **Vite**, **Tailwind CSS v4**, and **Socket.io Client**.

---

## 🎨 Design System & Aesthetics

- **Instagram Visual Fidelity**: Designed to replicate Instagram's exact desktop and mobile UI design, typography, spacing, and micro-interactions.
- **Dual Theme Engine (Dark & Light Mode)**: Fully integrated theme switcher with Tailwind v4 `@custom-variant dark`. Includes an inline FOUC-prevention script in `index.html` to eliminate initial light/dark flash during page reloads.
- **Responsive Layout**:
  - **Desktop**: Left navigation sidebar, collapsible search drawer, right suggestions panel, floating modal views.
  - **Mobile**: Sticky top header with message icon, bottom navigation bar, smooth slide-over drawers.

---

## 🚀 Key Features

### 1. 🔑 Auth System & Guarding
- **Authentication Guard**: Protected route wrapper redirecting unauthenticated users to `/login`.
- **401 Unauthorized Interceptor**: Centralized gateway in `api.js` automatically clears expired tokens and redirects users to login safely.
- **Input Legibility**: Styled inputs with contrast classes (`text-gray-900 dark:text-neutral-50`) ensuring visible text in all themes.

### 2. 💬 Real-Time Direct Messaging (Socket.io)
- **Global `SocketContext`**: Persistent WebSocket connection bound to `me._id`, active across all app routes.
- **Real-Time Online Dots**: Displays live green indicator dots on user avatars throughout the app (Stories bar, Post headers, Messages contact list, Sidebar profile link).
- **Message Delivery & Read Ticks**:
  - **Sent Ticks**: Gray/black double checkmarks (`CheckCheck`) when sent/delivered.
  - **Read Ticks**: Blue double checkmarks (`CheckCheck text-blue-500`) in real time when recipient views the conversation.
- **Optimistic UI & HTTP Fallback**: Immediate message rendering with fallback REST API messaging if socket connection drops.

### 3. 📰 Dual-Section Feed & Stories
- **Split-List Feed Structure**:
  - **Top Section**: Posts from accounts you follow.
  - **"SEE MORE POSTS" Divider**: Stylized thin divider separating feed posts.
  - **Bottom Section**: All community/suggested posts.
- **Stories Bar**: Instagram rainbow ring story avatars, instant story creator, and interactive `StoryViewer` modal.

### 4. 🔥 Trending / Explore
- Popularity-sorted post grid displaying highest-liked content across the platform.

### 5. 🔍 Popular Accounts & User Search
- Account search drawer with instant filtering.
- **Popular Users List**: Ranked descending by actual `followersCount`.

### 6. 🔔 Notifications & Activity Center
- **Unread Badge**: Red pulsing dot on the Heart icon in the navigation bar when unread notifications exist.
- **Activity Log**: Displays live notifications for Likes, Comments, Follows, Stories, and Direct Messages.
- **Blocked Accounts Tab**: View and unblock blocked users directly.

---

## 📁 Project Structure

```
frontend/
├── index.html                  # HTML entry point with dark mode FOUC prevention script
├── package.json                # Dependencies (React 19, Vite, Tailwind v4, Lucide)
├── src/
    ├── App.jsx                  # Main router setup & Auth guard configuration
    ├── index.css                # Global CSS & Tailwind v4 dark variant configuration
    ├── main.jsx                 # React root renderer
    ├── components/
    │   ├── Home.jsx             # Main dashboard layout (Sidebar, Mobile header/nav)
    │   ├── Feed.jsx             # Feed page (Stories, Split feed, Suggestions sidebar)
    │   ├── Messages.jsx         # Direct Messaging page (Socket.io real-time chat)
    │   ├── Notifications.jsx    # Activity notifications & blocked users manager
    │   ├── UserProfile.jsx      # User profile, posts grid & saved posts tab
    │   ├── UserEdit.jsx         # Edit profile information & photo
    │   ├── UserSearch.jsx       # Search drawer with popular users list
    │   ├── Explore.jsx          # Trending posts page
    │   ├── Login.jsx            # Login page with Play Store / App Store SVG badges
    │   ├── Signup.jsx           # Signup page
    │   ├── ForgotPassword.jsx   # Password recovery flow
    │   ├── StoryViewer.jsx      # Interactive full-screen story viewer
    │   ├── CreatePost.jsx       # Post creation modal
    │   ├── PostDetailModal.jsx  # Detailed post view with comments
    │   └── ThemeToggle.jsx      # Theme switcher toggle button
    └── utils/
        ├── api.js               # Central API gateway & 401 response interceptor
        └── SocketContext.jsx    # Global Socket.io provider & online presence tracker
```

---

## 🛠️ Scripts & Build Commands

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview
```
