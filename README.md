# CampusCycle
# 🚲 CampusCycle — Smart Bicycle Rental Demand Intelligence

**An AI-powered bicycle rental demand forecasting and analytics platform.**

CampusCycle is a full-stack Data Science application designed to analyze bicycle rental patterns, forecast rental demand, and provide actionable insights through interactive analytics and an AI-powered assistant.

The platform combines Machine Learning, data visualization, REST API development, and Retrieval-Augmented Generation (RAG) to transform bicycle rental data into meaningful information for smarter planning and decision-making.

---

## 🌟 Project Overview

Understanding bicycle rental demand is important for efficient fleet management, resource allocation, and urban mobility planning.

CampusCycle addresses this challenge by integrating historical rental data with a trained Machine Learning model and an interactive web-based analytics platform.

Users can explore rental trends, examine demand patterns, generate predictions, and ask questions about the project through an AI assistant powered by Google's Gemini API and RAG.

## ✨ Key Features

### 📊 1. Interactive Dashboard
- Displays important bicycle rental KPIs.
- Shows total rentals and average rental statistics.
- Identifies the busiest rental hour and month.
- Provides an overview of rental demand patterns.

### 📈 2. Advanced Analytics
- Hourly rental demand analysis.
- Monthly rental trends.
- Interactive demand heatmap.
- Filtering based on selected data parameters.
- Visual representation of historical rental patterns.

### 🤖 3. Machine Learning Predictions
- Predicts bicycle rental demand using a trained Machine Learning pipeline.
- Accepts relevant environmental, seasonal, and calendar-related inputs.
- Uses historical rental patterns to estimate demand.
- Provides an interactive prediction interface.

### 📁 4. Rental Records
- Displays historical bicycle rental records.
- Supports filtering and browsing of available records.
- Retrieves data dynamically through the FastAPI backend.

### 💬 5. AI Assistant — RAG Integration
CampusCycle includes an AI-powered assistant that helps users understand the project and its underlying data.

The assistant uses Retrieval-Augmented Generation (RAG) to:
- Retrieve relevant information from a dedicated knowledge base.
- Generate context-aware answers using Google's Gemini API.
- Ground responses in retrieved documentation.
- Provide relevant source references where available.

The RAG implementation uses FAISS for vector similarity search and Google Gemini embeddings for document representation.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Model Persistence | Joblib |
| AI Integration | Google Gemini API |
| RAG Framework | LangChain |
| Vector Database | FAISS |
| Document Processing | PyPDF |
| API Communication | Axios |
| Deployment | Vercel |
| Version Control | Git and GitHub |

---

## 🏗️ System Architecture

CampusCycle follows a frontend-backend architecture.

```text
                  USER
                    |
                    v
          REACT + VITE FRONTEND
                    |
          Axios API Requests
                    |
                    v
             FASTAPI BACKEND
                    |
       +------------+-------------+
       |            |             |
       v            v             v
   ANALYTICS     ML MODEL      RAG SYSTEM
       |            |             |
       v            v             v
  Rental Data   Predictions   FAISS Vector
                               Database
                                   |
                                   v
                             GEMINI API
                                   |
                                   v
                            AI RESPONSE
```

The frontend communicates with the FastAPI backend through REST API endpoints. The backend handles data retrieval, analytics calculations, Machine Learning predictions, and AI-assisted question answering.

---

## 📂 Project Structure

```text
CampusCycle/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── predict.py
│   │   └── rag.py
│   │
│   ├── data/
│   │   └── train.csv
│   │
│   ├── models/
│   │   └── model.joblib
│   │
│   ├── vectorstore/
│   │   ├── index.faiss
│   │   └── index.pkl
│   │
│   ├── knowledge/
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── Chatbot.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── data/
│   ├── train.csv
│   ├── train_cleaned.csv
│   ├── test.csv
│   └── sampleSubmission.csv
│
└── README.md
```

---

## ⚙️ Installation and Local Setup

Follow these steps to run CampusCycle locally.

### Prerequisites

Make sure you have installed:

- Python 3.10 or compatible version
- Node.js and npm
- Git
- A Google Gemini API key for the AI Assistant

### 1. Clone the Repository

```bash
git clone https://github.com/Sarmad-ui/CampusCycle.git
cd CampusCycle
```

### 2. Backend Setup

Create and activate a virtual environment:

**Windows:**

```bash
python -m venv .venv
.venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r backend/requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

```env
GOOGLE_API_KEY=your_gemini_api_key_here
```

Never commit your actual API key to GitHub.

### 4. Start the Backend

```bash
cd backend
uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

---

## 🔌 API Endpoints

CampusCycle provides REST API endpoints through FastAPI.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/data-status` | Dataset availability |
| GET | `/records/count` | Total record count |
| POST | `/predict` | Predict bicycle rental demand |
| GET | `/kpis` | Retrieve rental KPIs |
| GET | `/trends/hourly` | Hourly rental trends |
| GET | `/trends/monthly` | Monthly rental trends |
| GET | `/heatmap` | Rental demand heatmap |
| GET | `/records` | Retrieve rental records |
| GET | `/metrics` | Model evaluation metrics |
| POST | `/rag/ask` | Ask the AI Assistant |

Interactive API documentation is available at `/docs`.

---

## 🧠 Machine Learning

The Machine Learning component is designed to estimate bicycle rental demand using relevant historical and environmental information.

The prediction system considers features such as:

- Season
- Holiday
- Weather conditions
- Working day
- Temperature
- Humidity
- Wind speed
- Date and time information

The trained model is stored using Joblib and loaded by the FastAPI backend for generating predictions.

The model is integrated into the application through a reusable prediction pipeline.

---

## 🔍 Retrieval-Augmented Generation (RAG)

The AI Assistant uses a Retrieval-Augmented Generation architecture to answer questions using project-related knowledge.

**Workflow:**

1. Relevant knowledge documents are loaded.
2. Documents are processed and divided into smaller text chunks.
3. Google Gemini embeddings represent the document chunks.
4. FAISS stores the resulting vector representations.
5. A user's question is converted into an embedding.
6. Relevant information is retrieved through similarity search.
7. Retrieved context is passed to the Gemini language model.
8. The generated response is returned to the frontend.

This approach helps the assistant provide answers grounded in the available project knowledge rather than relying entirely on general model knowledge.

---

## ☁️ Deployment

CampusCycle is deployed using Vercel through two separate projects connected to the same GitHub repository.

| Project | Platform | Root Directory |
|---|---|---|
| Frontend | Vercel | `frontend` |
| Backend | Vercel | `backend` |

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

### Backend Environment Variables

```env
GOOGLE_API_KEY=your_gemini_api_key
FRONTEND_ORIGIN=https://your-frontend-domain.vercel.app
```

### Frontend Environment Variables

```env
VITE_API_URL=https://your-backend-domain.vercel.app
```

The Google API key must remain private and should only be configured in the backend environment.

---

## 🎯 Project Objectives

CampusCycle was developed to demonstrate how Data Science and modern web technologies can be combined to build a practical demand intelligence application.

The main objectives are:

- Analyze historical bicycle rental demand.
- Identify meaningful temporal and environmental patterns.
- Apply Machine Learning for demand forecasting.
- Present analytical findings through interactive visualizations.
- Integrate an AI assistant using Retrieval-Augmented Generation.
- Develop and deploy a complete frontend-backend application.

---

## 🚀 Future Improvements

Potential enhancements include:

- Real-time bicycle rental demand monitoring.
- Geographical demand visualization.
- Improved forecasting through additional Machine Learning models.
- Automated model retraining.
- Advanced demand forecasting and comparison tools.
- Expanded AI assistant capabilities.
- Fleet optimization recommendations.

---

## 👨‍💻 Author

**Sarmad**

Data Science Student | Machine Learning | AI | Full-Stack Development

GitHub: [@Sarmad-ui](https://github.com/Sarmad-ui)

URL : https://campuscycle-frontend.vercel.app/

---

## ⭐ Support

If you find this project interesting or useful, consider giving the repository a ⭐ on GitHub.

Your feedback and suggestions are always welcome!

---

**CampusCycle — Turning Bicycle Rental Data into Intelligent Decisions.** 🚲

URL: https://campuscycle-frontend.vercel.app/
