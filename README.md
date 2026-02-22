# Car Damage Detector

AI-powered car damage assessment tool. Upload a photo of your vehicle and get a detailed damage report with repair cost estimates.

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Python + FastAPI
- **AI**: Claude Vision API (Opus 4.6) for image analysis

## Setup

### Prerequisites

- Node.js 18+
- Python 3.10+
- An [Anthropic API key](https://console.anthropic.com/)

### Backend

```bash
cd backend
pip install -r requirements.txt
export ANTHROPIC_API_KEY=your-api-key-here
uvicorn main:app --reload
```

The API will be running at `http://localhost:8000`. Visit `http://localhost:8000/docs` for the interactive Swagger docs.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be running at `http://localhost:5173`.

## Usage

1. Start the backend server
2. Start the frontend dev server
3. Open `http://localhost:5173` in your browser
4. Upload a photo of a car (JPG, PNG, GIF, or WebP)
5. Wait for the AI to analyze the image
6. Review the damage report with cost estimates

## API Endpoints

| Method | Path       | Description                        |
|--------|------------|------------------------------------|
| GET    | `/health`  | Health check                       |
| POST   | `/analyze` | Upload an image for damage analysis|
