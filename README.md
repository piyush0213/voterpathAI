# VoterPath AI 🗳️

> **Your Vote, Your Voice — Let's Make It Count**

VoterPath AI is a hyper-personalized Indian election process assistant that empowers every citizen to understand and participate in the democratic process with confidence.

---

## Chosen Vertical

**Election Process Education & Voter Empowerment**

## Approach

VoterPath AI tackles India's voter awareness gap by combining Google's most powerful AI and mapping services into a single, accessible platform. With over 900 million eligible voters and countless first-time voters each election cycle, understanding the electoral process remains a significant challenge — especially in a diverse, multilingual country.

Our approach centers on **personalization**: instead of static information, VoterPath AI uses Google Gemini 1.5 Flash to create an intelligent conversational guide that adapts to each user's specific situation — their state, their registration status, their language preference, and their level of familiarity with elections. The AI never endorses any political party, focusing purely on process education.

We bridge the language divide with **BharatSpeak Mode** — supporting 10 major Indian languages via Google Cloud Translation — ensuring that language is never a barrier to democratic participation. The **Booth Locator** powered by Google Maps helps voters find their assigned polling station and get directions. And the **Calendar Sync** via Google Calendar ensures no one forgets election day.

Every feature is designed with empathy: warm language, step-by-step guides, myth-busting facts, and encouraging nudges to help first-time voters feel confident walking into a polling booth.

## How It Works

### 🤖 AI Chat Assistant
A Gemini-powered conversational interface trained on ECI data. Supports multi-turn conversations, remembers context, and tracks your "voter journey" progress. Includes quick-action chips for common queries.

### 📅 Interactive Election Timeline
Visual horizontal timeline showing all 7 stages of the Indian election process — from notification to result declaration. Toggle between Election Schedule and Voter Registration timelines.

### 📍 Booth Locator
Google Maps-powered booth finder. Enter your address or use GPS to find nearby polling stations with booth numbers, distances, and one-click directions.

### ✅ Eligibility Wizard
6-step interactive quiz covering citizenship, age, residency, disqualification status, and EPIC ownership. Provides personalized next steps for each scenario including NRI voting.

### 🌐 BharatSpeak Mode
10-language support (Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, English). AI responds in your preferred language. UI labels translated via Google Translate API.

### 🔍 Myth Buster
10 interactive flip-cards busting common election myths with facts sourced from ECI, Supreme Court rulings, and the Indian Constitution.

### 📋 Document Checklist
Interactive checklist of all 12 ECI-accepted photo IDs, plus age proof and address proof options. Dynamically tells you if you have enough documents to register.

### 📆 Calendar Sync
Add election dates to Google Calendar with reminders at 7 days, 1 day, and 1 hour before polling day. Full OAuth2 integration with graceful fallback.

## Google Services Used

| Service | Purpose |
|---------|---------|
| **Google Gemini 1.5 Flash** | AI conversation engine — processes voter queries with domain expertise |
| **Google Maps JavaScript API** | Interactive booth locator map rendering |
| **Google Places API** | Address search, geocoding, and nearby place discovery |
| **Google Cloud Translation API** | 10-language BharatSpeak mode for UI and chat |
| **Google Calendar API** | Election date reminders with OAuth2 event creation |

## Assumptions Made

1. **Polling booth data**: Real ECI booth APIs are not publicly available, so we use structured dummy data with clear TODO markers for integration when available.
2. **Constituency data**: MLA/MP information uses placeholder data, structured for easy replacement with live ECI/government APIs.
3. **Election dates**: Sample dates are used for calendar events. Real dates would be fetched from ECI announcements.
4. **Translation accuracy**: Google Translate provides the translation layer; for critical legal terminology, professional translation would be recommended in production.
5. **Gemini knowledge**: The AI relies on its training data about Indian elections, supplemented by a detailed system prompt with ECI-specific knowledge.

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm installed
- Google Cloud account with billing enabled

### 1. Clone and Install

```bash
git clone <repository-url>
cd voterpath-ai
npm run install:all
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your API keys (see table below).

### 3. Run Development Servers

```bash
npm run dev
```

This starts both the React frontend (port 5173) and Express backend (port 5000) concurrently.

### 4. Open in Browser

Navigate to `http://localhost:5173`

## API Keys Required

| Key | Where to Get It |
|-----|----------------|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) — Free tier available |
| `GOOGLE_MAPS_API_KEY` | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) — Enable Maps JS, Places, Geocoding, Directions APIs |
| `GOOGLE_TRANSLATE_API_KEY` | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) — Enable Cloud Translation API |
| `GOOGLE_CALENDAR_CLIENT_ID` | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) — Create OAuth 2.0 Client ID (Web application type) |
| `GOOGLE_CALENDAR_CLIENT_SECRET` | Same OAuth 2.0 credentials page |

## Tech Stack

- **Frontend**: React 18 + Vite + TailwindCSS 3 + Framer Motion
- **Backend**: Node.js + Express 4
- **AI**: Google Gemini 1.5 Flash via `@google/generative-ai`
- **Maps**: Google Maps JavaScript API + Places API
- **Translation**: Google Cloud Translation API v2
- **Calendar**: Google Calendar API with OAuth2
- **Icons**: Lucide React

## License

MIT — Built for the Google AI Hackathon 🇮🇳
