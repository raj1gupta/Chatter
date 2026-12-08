# Chatter

A real-time one-to-one chat application built with the MERN stack and Socket.IO, with cookie-based JWT authentication and live presence.

**Live demo:** https://chatter-4l6p.onrender.com

> The demo runs on a free Render instance, which sleeps after 15 minutes of inactivity. The first load can take up to a minute while the server wakes up.

## Screenshots

| Login | Chat (two users) |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Chat](docs/screenshots/chat.png) |

## Features

- **Real-time messaging** between two users over Socket.IO, with instant delivery to the receiver
- **Online / offline presence**, tracked per user so having several tabs open does not break the status
- **Unread message counters** and toast notifications for messages from conversations you are not viewing
- **Secure authentication**: passwords hashed with bcrypt, JWT stored in an `httpOnly` cookie
- **Authenticated WebSockets**: the Socket.IO handshake verifies the JWT cookie, so a connection cannot impersonate another user
- **Session validation**: a `/api/auth/me` endpoint checks the session on app load, and the client logs out automatically when a token is invalid or expired
- **Responsive UI** that switches between the contact list and the chat view on small screens
- **Single-service deployment**: Express serves the built React app, so the frontend and API share one origin

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Zustand, React Router, Axios, Socket.IO Client, date-fns, react-hot-toast |
| Backend | Node.js, Express 5, Socket.IO, Mongoose, JSON Web Tokens, bcryptjs, cookie-parser, cors |
| Database | MongoDB (Atlas) |
| Hosting | Render (web service), MongoDB Atlas (free cluster) |

## Architecture

```
┌──────────────┐   HTTP (REST, cookie auth)   ┌───────────────────────┐        ┌──────────────┐
│ React client │ ───────────────────────────► │   Express 5 server    │ ─────► │   MongoDB    │
│ (Vite build) │ ◄─────────────────────────── │  routes / controllers │ ◄───── │   (Mongoose) │
└──────┬───────┘                              │  JWT middleware       │        └──────────────┘
       │            WebSocket (Socket.IO)     │                       │
       └────────────────────────────────────► │  Socket.IO server     │
                  authenticated via cookie    │  per-user rooms       │
                                              └───────────────────────┘
```

When a message is sent, the server saves it to MongoDB and emits it to the receiver's personal Socket.IO room, so every open tab of that user receives it.

## API overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Create an account and set the auth cookie |
| POST | `/api/auth/login` | No | Log in and set the auth cookie |
| POST | `/api/auth/logout` | No | Clear the auth cookie |
| GET | `/api/auth/me` | Yes | Return the current user (session check) |
| GET | `/api/users` | Yes | List users for the sidebar |
| GET | `/api/messages/:id` | Yes | Get the conversation with a user |
| POST | `/api/messages/send/:id` | Yes | Send a message to a user |
| GET | `/api/health` | No | Health check |

Socket.IO events: `getOnlineUsers` (server to clients) and `newMessage` (server to the receiver).

## Project structure

```
Chatter/
├── backend/
│   ├── controllers/     # auth, messages, users
│   ├── middleware/      # protectRoute (JWT verification)
│   ├── models/          # User, Conversation, Message
│   ├── routes/
│   ├── socket/          # Socket.IO server, auth and presence
│   ├── utils/           # token and cookie helpers
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/  # Sidebar, ChatContainer
│       ├── context/     # AuthContext, SocketContext
│       ├── hooks/       # login, signup, logout, message listener
│       ├── lib/         # shared axios instance
│       ├── pages/       # Login, SignUp, Home
│       └── zustand/     # conversation and unread state
└── package.json         # root build and start scripts (used for deployment)
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- A MongoDB database (local, or a free MongoDB Atlas cluster)

### 1. Clone and install

```bash
git clone https://github.com/raj1gupta/Chatter.git
cd Chatter
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure environment variables

Create `backend/.env` (see `backend/.env.example`):

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Leave `VITE_API_URL` empty in the frontend during development. The Vite dev server proxies `/api` and `/socket.io` to the backend.

### 3. Run

```bash
# terminal 1
cd backend
npm run dev

# terminal 2
cd frontend
npm run dev
```

Open http://localhost:5173, create two accounts in two different browsers (or one normal and one incognito window), and start chatting.

## Deployment

The app is deployed as a single Render web service, with the database on MongoDB Atlas.

- **Build command:** `npm run build` (installs both packages and builds the frontend)
- **Start command:** `npm start`
- **Environment variables:** `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_VERSION=22`

In production Express serves `frontend/dist`, so no CORS setup is needed between client and API.

## Roadmap

- [ ] Request validation and rate limiting on auth routes
- [ ] Message pagination with infinite scroll
- [ ] Group conversations
- [ ] Sound notifications and typing indicators
- [ ] Delivery and read receipts
- [ ] Tests and CI

## Author

**Raj Gupta**, B.Tech IT at IIIT Bhopal
GitHub: [@raj1gupta](https://github.com/raj1gupta)
