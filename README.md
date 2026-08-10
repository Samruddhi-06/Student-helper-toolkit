# 📚 Student Helper Toolkit

**Student Helper Toolkit** is an all-in-one web-based study companion designed to help students manage their studies, stay organized, and get quick academic assistance from a single application.

The project combines useful student productivity tools with an **AI Study Assistant** that can answer academic questions and explain concepts in a simple and student-friendly way.

---

## ✨ Features

### 🎓 GPA / Credit Calculator

Calculate your weighted GPA based on subjects, credits, and grades.

* Supports a 10-point grading system
* Add multiple subjects
* Enter subject credits and grades
* Automatically calculates grade points
* Calculates weighted GPA
* Displays entered subjects in a structured table

---

### 📝 Notes

A simple note-taking system for saving important study information.

* Create notes
* View saved notes
* Delete notes
* Notes are stored using browser `localStorage`
* Saved notes can be accessed again when the application is reopened

---

### ⏱️ Focus Timer

A study timer designed to help students maintain focused study sessions.

* 25-minute default focus session
* Start and stop controls
* Reset functionality
* Visual countdown
* Completion sound notification

The timer uses the browser's Web Audio API for the completion notification.

---

### 🧮 Calculator

A built-in calculator for performing basic mathematical calculations.

* Addition
* Subtraction
* Multiplication
* Division
* Decimal calculations
* Clear/reset functionality

---

### 📅 Calendar & Notifications

The toolkit includes a calendar and notification functionality to help students keep track of important activities and reminders.

---

### 🤖 AI Study Assistant

The application includes an AI-powered chatbot for academic assistance.

Students can ask questions about:

* Programming
* Mathematics
* Science
* History
* Homework
* Study techniques
* General academic topics

The chatbot provides concise and easy-to-understand explanations.

It also includes:

* 💬 Interactive chat interface
* 💡 Quick suggestion questions
* ⌨️ Typing indicator
* 🧠 Chat history
* 🗑️ Clear chat functionality
* 📝 Markdown-formatted AI responses
* 🔄 Fallback responses when the AI service cannot be reached

The interface provides suggestions such as photosynthesis, the Pythagorean theorem, study tips, World War 2, and essay help.

Chat history is stored locally in the browser so that conversations can persist between sessions.

---

### 🌙 Dark Mode

The application includes a dark/light mode toggle.

The selected mode is saved in `localStorage`, allowing the preference to remain after reopening the application.

---

## 🛠️ Technologies Used

### Frontend

* HTML5
* CSS3
* JavaScript
* Local Storage
* Markdown rendering

### Backend

* Node.js
* Express.js
* Axios
* CORS
* dotenv

### AI

* Groq API
* OpenAI-compatible Chat Completions API

The backend sends student questions to Groq through the `/chat` endpoint and returns the generated response to the frontend.

---

## 🏗️ Project Architecture

```text
                    Student
                       │
                       ▼
              ┌─────────────────┐
              │    Frontend     │
              │ HTML / CSS / JS │
              └────────┬────────┘
                       │
          ┌────────────┼─────────────┐
          │            │             │
          ▼            ▼             ▼
      GPA Tool       Notes       Focus Timer
          │            │             │
          └────────────┼─────────────┘
                       │
                       ▼
               AI Study Assistant
                       │
                       │ POST /chat
                       ▼
              ┌─────────────────┐
              │ Node.js Backend │
              │    Express      │
              └────────┬────────┘
                       │
                       ▼
                  Groq API
                       │
                       ▼
                  AI Response
                       │
                       ▼
                   Student
```

---

## 📁 Project Structure

```text
Student-helper-toolkit/
│
├── Backend/
│   ├── .env
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── index.html
├── script.js
├── style.css
├── package-lock.json
├── .gitignore
└── README.md
```

> `Backend/.env` contains the API key and should never be committed to GitHub.

> `Backend/node_modules/` is also excluded from Git because dependencies can be installed using `npm install`.

---

## ⚙️ How to Run the Project

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/Student-helper-toolkit.git
cd Student-helper-toolkit
```

### 2. Install backend dependencies

```bash
cd Backend
npm install
```

### 3. Create the environment file

Inside the `Backend` folder, create:

```text
.env
```

Add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key_here
```

**Never share or commit your API key.**

### 4. Start the backend

```bash
npm start
```

The backend will start on:

```text
http://localhost:3000
```

### 5. Open the application

Open `index.html` in your browser.

The frontend communicates with the backend through:

```text
POST http://localhost:3000/chat
```

---

## 🔐 Security

API credentials are stored using environment variables rather than being placed directly in the source code.

The `.gitignore` file prevents sensitive and unnecessary files from being committed:

```text
Backend/.env
Backend/node_modules/
```

Never commit:

* API keys
* Passwords
* Access tokens
* `.env` files
* `node_modules`

---

## 📌 Current Status

The current version focuses on the core student-assistance features:

* GPA / Credit Calculator
* Notes
* Focus Timer
* Calculator
* Calendar / Notifications
* Dark Mode
* AI Study Assistant
* Chat History
* Markdown AI responses
* Fallback chatbot responses

The project is currently kept intentionally focused rather than adding unnecessary features.

---

## 🚀 Future Improvements

Possible improvements for future versions include:

* 📖 Study material management
* 📝 AI-generated quizzes
* 📚 Subject-wise learning assistance
* 📊 Student progress tracking
* 🎯 Personalized study plans
* 🔔 Improved reminders
* 💾 Cloud-based data storage
* 🔐 User authentication
* 📱 Improved mobile experience

---

## 🎯 Purpose

The main goal of **Student Helper Toolkit** is to bring commonly needed student tools into one simple application instead of requiring students to use multiple separate websites or applications.

It combines **productivity + organization + academic assistance** in one place.

---

## 👩‍💻 Author

**Samruddhi Nikhade**

---

⭐ If you find this project useful, consider giving the repository a star!
