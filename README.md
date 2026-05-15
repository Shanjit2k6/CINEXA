# CINEXA 🎬

CINEXA is a premium cinematic discovery suite featuring a high-performance web application, a native mobile experience, and a robust backend. It empowers users to explore movies, watch trailers, discover games, and interact with a vibrant community.

## 📁 Project Structure

This monorepo contains the following components:

- **`web/`**: A modern, responsive React 19 application built with Vite and Tailwind CSS 4.0.
- **`mobile/`**: A native mobile application built with Expo SDK 54, React Native, and NativeWind.
- **`backend/`**: A Node.js backend providing API services and community management.

## 🛠 Tech Stack

### Web Application
- **Core**: React 19 + Vite + React Router 7
- **Styling**: Tailwind CSS 4.0 + Framer Motion
- **Icons**: Lucide React
- **Services**: Firebase (Auth, Firestore, Storage), TMDB API, RAWG API, YouTube API

### Mobile Application
- **Core**: Expo SDK 54 + React Native + Expo Router
- **Styling**: NativeWind (Tailwind CSS)
- **Services**: Firebase, TMDB API, OpenAI API (for AI discovery)
- **Features**: Gesture Handler, Reanimated, YouTube IFrame integration

### Backend Service
- **Core**: Express.js
- **Environment**: Node.js

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (Latest LTS)
- npm or yarn
- Expo Go app (to test the mobile app on your device)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Shanjit2k6/CINEXA.git
   cd CINEXA
   ```

2. **Install dependencies for all projects:**
   ```bash
   # Root
   npm install

   # Web
   cd web && npm install && cd ..

   # Mobile
   cd mobile && npm install && cd ..

   # Backend
   cd backend && npm install && cd ..
   ```

### Running the Services

| Component | Command | Path |
| :--- | :--- | :--- |
| **Web** | `npm run dev` | `./web` |
| **Mobile** | `npm start` | `./mobile` |
| **Backend** | `npm start` | `./backend` |

## ⚙️ Configuration & API Keys

The project requires several API keys to function fully. Placeholders are provided in the respective configuration files.

- **Web**: Configure `.env` in the `web/` directory.
- **Mobile**: Update `extra` section in `mobile/app.json`.
- **Backend**: Set up environment variables in `backend/`.

## ✨ Features
- 🎥 **Cinematic Discovery**: High-quality movie and trailer exploration.
- 🎮 **Game Integration**: Integrated gaming metadata via RAWG API.
- 📱 **Responsive UI**: Optimized for all screen sizes (Mobile, Tablet, Desktop).
- 💬 **Social Interactions**: Robust community system with comments and likes.
- 🤖 **AI Insights**: Intelligent suitability ratings and conversational recommendations.

---
Built with ❤️ by [Shanjit2k6](https://github.com/Shanjit2k6)
