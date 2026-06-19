# NOVA - Multimodal AI Assistant

NOVA is a powerful, multimodal AI chat application that intelligently routes your queries between top-tier AI models (Gemini, OpenAI, Anthropic). It features a beautiful, dynamic React frontend and a robust Python Flask backend.

## Features

- **Multi-Model Support:** Choose between Auto routing, Gemini, OpenAI, or Anthropic.
- **Multimodal Inputs:** Send text, voice recordings, or capture photos directly from your webcam.
- **Modern UI/UX:** Responsive design with smooth animations, dark/light theme switching, and a beautiful chat interface.
- **Secure Authentication:** JWT-based user login and secure data handling.

## Tech Stack

- **Frontend:** React, React Router, Axios, CSS Modules (Custom Design System)
- **Backend:** Python, Flask, Flask-SQLAlchemy, Flask-JWT-Extended
- **Database:** SQLite

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- Python 3.8+
- API Keys for Gemini, OpenAI, or Anthropic

### 1. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Create a virtual environment and install dependencies:
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file from the example:
```bash
cp .env.example .env
```
*Edit `.env` to add your API keys.*

Run the backend server:
```bash
python app.py
```
*(The backend will run on `http://localhost:5000`)*

### 2. Frontend Setup

Navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the React development server:
```bash
npm start
```
*(The frontend will run on `http://localhost:3000`)*

## Usage
1. Open `http://localhost:3000` in your browser.
2. Sign up for a new account or log in.
3. Start chatting! You can attach files, record voice notes, or take photos. Switch between AI models using the selector in the input bar.
