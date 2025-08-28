# 📄 QSummary (Web/Desktop)

QSummary is a **micro-SaaS web app** that lets you upload PDFs and instantly generate **AI-powered summaries**.  
Built with **React (TypeScript, TailwindCSS)** on the frontend and **FastAPI (Python, OpenAI)** on the backend.  

---

## ✨ Features
- 📂 Upload PDF files  
- ⚡ Generate instant AI summaries (GPT-4o-mini)  
- 🌗 Dark/Light theme toggle  
- 📧 Email capture form for updates  
- 🎨 Clean and responsive UI  

---
## 🖼️ Screenshots

### 🔹 Light Mode
![Light Mode Screenshot](./screenshots/light-mode.png)

### 🔹 Dark Mode
![Dark Mode Screenshot](./screenshots/dark-mode.png)

### 🔹 PDF Upload & Summary
![Upload & Summary Screenshot](./screenshots/upload-summary.png)
---

## 🛠️ Tech Stack
- **Frontend:** React (TypeScript), TailwindCSS, Axios  
- **Backend:** FastAPI, Uvicorn, PyPDF2, OpenAI API  
- **AI Model:** GPT-4o-mini  

---

## 🚀 Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/itwizz26/qsummary.git
cd qsummary
```

### 2. Setup Backend

Navigate to the backend folder:

```
cd backend
python -m venv venv
source venv/bin/activate
venv\Scripts\activate       # On Windows
pip install -r requirements.txt
```

Create a .env file:

```
OPENAI_API_KEY=your_openai_api_key
```

Run the backend:

```
uvicorn app:app --reload
```

Backend will run at: http://localhost:8000

### 3. Setup Frontend

Navigate to the frontend folder:

```
cd ../frontend
npm install
```

Start the React app:

```
npm run dev
```

Frontend will run at: http://localhost:5173 (Vite default)

## 📂 Project Structure
```
qsummary/
│── backend/
│   ├── app.py               # FastAPI backend
│   ├── requirements.txt     # Backend dependencies
│   └── .env                 # OpenAI API key
│
│── frontend/
│   ├── src/App.tsx          # Main React app
│   ├── tailwind.config.js   # TailwindCSS config
│   └── package.json         # Frontend dependencies
│
│── screenshots/             # Screenshots for README
│   ├── light-mode.png
│   ├── dark-mode.png
│   └── upload-summary.png
│
└── README.md                # Documentation
```

## 📦 Deployment

### Backend

- Deploy FastAPI on Render, Railway, or AWS Lambda
- Make sure to set your OPENAI_API_KEY in environment variables

### Frontend

- Deploy React app on Vercel, Netlify, or GitHub Pages
- Update API base URL in App.tsx to point to deployed backend

## ⚡ Roadmap

 - Authentication & user accounts
 - Save and download summaries
 - Multi-language summarization
 - Subscription model with Stripe

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you’d like to change.

## Copyright
Copyright &copy; 2025
