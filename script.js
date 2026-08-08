// ====== NOTIFICATION SYSTEM ======
function showNotification(message, type = 'info') {
    // Remove any existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
notification.className = `notification ${type}`;

const span = document.createElement('span');
span.textContent = message; // safe

const closeBtn = document.createElement('button');
closeBtn.type = 'button';
closeBtn.setAttribute('aria-label', 'Close notification');
closeBtn.innerText = '×';
closeBtn.addEventListener('click', () => notification.remove());

notification.appendChild(span);
notification.appendChild(closeBtn);


    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 5px;
                color: white;
                display: flex;
                justify-content: space-between;
                align-items: center;
                min-width: 250px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                z-index: 1000;
                animation: slideIn 0.3s ease;
            }
            .notification.success { background: #4CAF50; }
            .notification.error { background: #F44336; }
            .notification.info { background: #2196F3; }
            .notification.warning { background: #FF9800; }
            .notification button {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                margin-left: 15px;
            }
            @keyframes slideIn {
                from { transform: translateX(100px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}


// ====== GPA/CREDIT CALCULATOR ======

// Grade point mappings for different scales
const gradingSystems = {
  "10": {
    name: "10-Point Scale (Indian)",
    grades: [
      { grade: "A++", label: "A++ (Outstanding)", points: 10 },
      { grade: "A+", label: "A+ (Excellent)", points: 9 },
      { grade: "A", label: "A (Very Good)", points: 8 },
      { grade: "B+", label: "B+ (Good)", points: 7 },
      { grade: "B", label: "B (Above Average)", points: 6 },
      { grade: "C", label: "C (Average)", points: 5 },
      { grade: "D", label: "D (Pass)", points: 4 },
      { grade: "F", label: "F (Fail)", points: 0 }
    ],
    maxGPA: 10
  }
};

let subjects = [];
let currentGradingSystem = "10";

// Initialize grade options on page load
function initGPACalculator() {
  updateGradeOptions();
  loadSavedReports();
  renderSubjects();
}

// Update grade dropdown based on selected grading system
function updateGradeOptions() {
  currentGradingSystem = document.getElementById("grading-system").value;
  const gradeSelect = document.getElementById("subject-grade");
  const grades = gradingSystems[currentGradingSystem].grades;
  
  gradeSelect.innerHTML = "";
  grades.forEach(g => {
    const option = document.createElement("option");
    option.value = g.grade;
    option.textContent = g.label;
    option.dataset.points = g.points;
    gradeSelect.appendChild(option);
  });
  
  // Recalculate if subjects exist
  if (subjects.length > 0) {
    showNotification("Grading system changed. Please re-add subjects.", "warning");
    clearAllSubjects();
  }
}

// Get grade points for a grade
function getGradePoints(grade) {
  const system = gradingSystems[currentGradingSystem];
  const gradeInfo = system.grades.find(g => g.grade === grade);
  return gradeInfo ? gradeInfo.points : 0;
}

// Add a subject
function addSubject() {
  const nameInput = document.getElementById("subject-name");
  const creditsInput = document.getElementById("subject-credits");
  const gradeSelect = document.getElementById("subject-grade");
  
  const name = nameInput.value.trim();
  const credits = parseInt(creditsInput.value);
  const grade = gradeSelect.value;
  const points = getGradePoints(grade);
  
  // Validation
  if (!name) {
    showNotification("Please enter subject name!", "error");
    nameInput.focus();
    return;
  }
  
  if (isNaN(credits) || credits < 1 || credits > 10) {
    showNotification("Please enter valid credits (1-10)!", "error");
    creditsInput.focus();
    return;
  }
  
  // Add subject
  subjects.push({
    id: Date.now(),
    name,
    credits,
    grade,
    points,
    gradePoints: credits * points
  });
  
  // Clear inputs
  nameInput.value = "";
  creditsInput.value = "";
  nameInput.focus();
  
  renderSubjects();
  showNotification(`${name} added successfully!`, "success");
}

// Remove a subject
function removeSubject(id) {
  subjects = subjects.filter(s => s.id !== id);
  renderSubjects();
  showNotification("Subject removed.", "info");
}

// Render subjects table
function renderSubjects() {
  const tbody = document.getElementById("subjects-list");
  const noSubjectsMsg = document.getElementById("no-subjects-msg");
  const table = document.getElementById("subjects-table");
  const results = document.getElementById("gpa-results");
  
  tbody.innerHTML = "";
  
  if (subjects.length === 0) {
    noSubjectsMsg.style.display = "block";
    table.style.display = "none";
    results.classList.add("hidden");
    return;
  }
  
  noSubjectsMsg.style.display = "none";
  table.style.display = "table";
  
  subjects.forEach(subject => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${subject.name}</td>
      <td>${subject.credits}</td>
      <td><span class="grade-badge grade-${subject.grade.replace('+', 'plus').replace('-', 'minus')}">${subject.grade}</span></td>
      <td>${subject.gradePoints.toFixed(1)}</td>
      <td><button class="remove-subject-btn" onclick="removeSubject(${subject.id})">×</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// Calculate GPA
function calculateGPA() {
  if (subjects.length === 0) {
    showNotification("Please add at least one subject!", "error");
    return;
  }
  
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);
  const totalGradePoints = subjects.reduce((sum, s) => sum + s.gradePoints, 0);
  const gpa = totalGradePoints / totalCredits;
  
  // Calculate percentage based on grading system
  const maxGPA = gradingSystems[currentGradingSystem].maxGPA;
  const percentage = (gpa / maxGPA) * 100;
  
  // Update UI
  document.getElementById("total-credits").textContent = totalCredits;
  document.getElementById("total-points").textContent = totalGradePoints.toFixed(1);
  document.getElementById("calculated-gpa").textContent = gpa.toFixed(2);
  document.getElementById("gpa-percentage").textContent = percentage.toFixed(1) + "%";
  
  // Show results
  document.getElementById("gpa-results").classList.remove("hidden");
  
  // Add animation
  document.getElementById("gpa-results").classList.add("result-animate");
  setTimeout(() => {
    document.getElementById("gpa-results").classList.remove("result-animate");
  }, 500);
  
  showNotification(`Your GPA: ${gpa.toFixed(2)}`, "success");
  
  // Confetti for high GPA
  if ((currentGradingSystem === "10" && gpa >= 8.5) || 
      (currentGradingSystem === "4" && gpa >= 3.5)) {
    createConfetti();
  }
}

// Clear all subjects
function clearAllSubjects() {
  if (subjects.length === 0) {
    showNotification("No subjects to clear!", "info");
    return;
  }
  
  if (confirm("Are you sure you want to clear all subjects?")) {
    subjects = [];
    renderSubjects();
    showNotification("All subjects cleared.", "info");
  }
}

// Save GPA Report
function saveGPAReport() {
  if (subjects.length === 0) {
    showNotification("No subjects to save!", "error");
    return;
  }
  
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);
  const totalGradePoints = subjects.reduce((sum, s) => sum + s.gradePoints, 0);
  const gpa = totalGradePoints / totalCredits;
  
  const report = {
    id: Date.now(),
    date: new Date().toLocaleDateString(),
    gradingSystem: currentGradingSystem,
    subjects: [...subjects],
    totalCredits,
    totalGradePoints,
    gpa: gpa.toFixed(2)
  };
  
  const reports = JSON.parse(localStorage.getItem("gpaReports")) || [];
  reports.unshift(report);
  
  // Keep only last 10 reports
  if (reports.length > 10) reports.pop();
  
  localStorage.setItem("gpaReports", JSON.stringify(reports));
  loadSavedReports();
  showNotification("Report saved successfully!", "success");
}

// Load saved reports
function loadSavedReports() {
  const reports = JSON.parse(localStorage.getItem("gpaReports")) || [];
  const list = document.getElementById("saved-reports-list");
  const section = document.getElementById("saved-reports-section");
  
  if (reports.length === 0) {
    section.style.display = "none";
    return;
  }
  
  section.style.display = "block";
  list.innerHTML = "";
  
  reports.forEach(report => {
    const li = document.createElement("li");
    li.className = "saved-report-item";
    li.innerHTML = `
      <div class="report-info">
        <span class="report-date">${report.date}</span>
        <span class="report-gpa">GPA: ${report.gpa}</span>
        <span class="report-subjects">${report.subjects.length} subjects</span>
      </div>
      <div class="report-actions">
        <button onclick="loadReport(${report.id})" class="load-report-btn">Load</button>
        <button onclick="deleteReport(${report.id})" class="delete-report-btn">×</button>
      </div>
    `;
    list.appendChild(li);
  });
}

// Load a saved report
function loadReport(id) {
  const reports = JSON.parse(localStorage.getItem("gpaReports")) || [];
  const report = reports.find(r => r.id === id);
  
  if (report) {
    document.getElementById("grading-system").value = report.gradingSystem;
    updateGradeOptions();
    subjects = report.subjects;
    renderSubjects();
    calculateGPA();
    showNotification("Report loaded!", "success");
  }
}

// Delete a saved report
function deleteReport(id) {
  let reports = JSON.parse(localStorage.getItem("gpaReports")) || [];
  reports = reports.filter(r => r.id !== id);
  localStorage.setItem("gpaReports", JSON.stringify(reports));
  loadSavedReports();
  showNotification("Report deleted.", "info");
}




// ====== NOTES ======
function saveNote() {
    const noteInput = document.getElementById("note-input");
    const noteText = noteInput.value.trim();
    
    if (noteText === "") {
        showNotification("Note cannot be empty!", "error");
        return;
    }

    const notes = getStoredNotes();
    const newNote = {
        id: Date.now(),
        text: noteText,
        date: new Date().toLocaleString()
    };
    
    notes.push(newNote);
    localStorage.setItem("studentNotes", JSON.stringify(notes));
    
    renderNotes();
    noteInput.value = "";
    showNotification("Note saved successfully!", "success");
}

function getStoredNotes() {
    const notesJSON = localStorage.getItem("studentNotes");
    return notesJSON ? JSON.parse(notesJSON) : [];
}


function renderNotes() {
    const notes = getStoredNotes();
    const notesList = document.getElementById("notes-list");
    
    notesList.innerHTML = "";
    
    if (notes.length === 0) {
        notesList.innerHTML = '<p class="text-center">No notes yet. Add your first note above!</p>';
        return;
    }
    
    notes.reverse().forEach(note => {
        const noteItem = document.createElement("li");
        noteItem.className = "note-item";

        // Instead of only showing text, make it clickable
        noteItem.innerHTML = `
            <div class="note-preview">${note.text.substring(0, 40)}...</div>
            <div class="note-date">${note.date}</div>
            <button class="delete-note" onclick="deleteNote(${note.id})">×</button>
        `;

        // Make the note open in modal when clicked
        noteItem.querySelector(".note-preview").addEventListener("click", () => openNoteModal(note));

        notesList.appendChild(noteItem);
    });
}


function openNoteModal(note) {
    // Remove old modal if exists
    const existingModal = document.querySelector(".note-modal");
    if (existingModal) existingModal.remove();

    // Create modal container
    const modal = document.createElement("div");
    modal.className = "note-modal";
    modal.innerHTML = `
        <div class="note-modal-content">
            <button class="close-btn">&times;</button>
            <h2>📝 Note</h2>
            <p class="note-text">${note.text}</p>
            <div class="note-date">Saved on: ${note.date}</div>
        </div>
    `;

    document.body.appendChild(modal);

    // Close button
    modal.querySelector(".close-btn").onclick = () => modal.remove();

    // Click outside modal to close
    modal.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };
}


function deleteNote(id) {
    const notes = getStoredNotes().filter(note => note.id !== id);
    localStorage.setItem("studentNotes", JSON.stringify(notes));
    renderNotes();
    showNotification("Note deleted", "info");
}

// ====== TIMER ======
let timer;
let initialTime = 25 * 60;
let timeLeft = initialTime;
let isRunning = false;
let beepSound;

// Create and initialize the beep sound
function initBeepSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        oscillator.start(0);
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);

        beepSound = { audioContext, oscillator, gainNode };

    } catch (e) {
        console.warn("Web Audio API not supported, timer sound disabled.");
        beepSound = null;
    }
}

// Play 3 short beeps
function playCompletionSound() {
    if (!beepSound) return;

    const { audioContext, gainNode } = beepSound;

    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    for (let i = 0; i < 3; i++) {
        let startTime = audioContext.currentTime + i * 0.3;
        let endTime = startTime + 0.2;

        gainNode.gain.setValueAtTime(1, startTime);
        gainNode.gain.setValueAtTime(0, endTime);
    }
}

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById("timer-display").innerText =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (timeLeft < 60 && timeLeft > 0 && isRunning) { 
        document.getElementById("timer-display").style.color = "#f94144";
    } else {
        document.getElementById("timer-display").style.color = "#4361ee";
    }
}

function startTimer() {
    if (!isRunning) {
        isRunning = true;
        document.getElementById("time-input").disabled = true; 
        document.querySelector('.timer-controls button:first-of-type').disabled = true; 
        document.querySelector('.timer-controls button:last-of-type').disabled = true; 

        timer = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateDisplay();
            } else {
                clearInterval(timer);
                isRunning = false;
                playCompletionSound();
                showNotification("Time's up! Take a break.", "success");
                document.getElementById("time-input").disabled = false; 
                document.querySelector('.timer-controls button:first-of-type').disabled = false;
                document.querySelector('.timer-controls button:last-of-type').disabled = false;
            }
        }, 1000);
    }
}

function pauseTimer() {
    clearInterval(timer);
    isRunning = false;
    document.getElementById("time-input").disabled = false; 
    document.querySelector('.timer-controls button:first-of-type').disabled = false;
    document.querySelector('.timer-controls button:last-of-type').disabled = false;
}

function resetTimer() {
    clearInterval(timer);
    isRunning = false;
    timeLeft = parseInt(document.getElementById("time-input").value) * 60; 
    updateDisplay();
    document.getElementById("time-input").disabled = false; 
    document.querySelector('.timer-controls button:first-of-type').disabled = false;
    document.querySelector('.timer-controls button:last-of-type').disabled = false;
}

function setTimeFromInput() {
    let minutes = parseInt(document.getElementById("time-input").value);
    if (isNaN(minutes) || minutes < 1) {
        minutes = 1;
        document.getElementById("time-input").value = 1;
    } else if (minutes > 60) {
        minutes = 60;
        document.getElementById("time-input").value = 60;
    }
    initialTime = minutes * 60;
    timeLeft = initialTime;
    updateDisplay();
    pauseTimer();
}

function increaseTime() {
    let currentMinutes = parseInt(document.getElementById("time-input").value);
    if (currentMinutes < 60) {
        currentMinutes++;
        document.getElementById("time-input").value = currentMinutes;
        setTimeFromInput();
    }
}

function decreaseTime() {
    let currentMinutes = parseInt(document.getElementById("time-input").value);
    if (currentMinutes > 1) {
        currentMinutes--;
        document.getElementById("time-input").value = currentMinutes;
        setTimeFromInput();
    }
}

// ======= Calendar ======
let currentDate = new Date();
let selectedDate = null;
let tasks = JSON.parse(localStorage.getItem('calendarTasks')) || {};

function renderCalendar() {
  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();
  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  document.getElementById('calendar-month-year').textContent = `${currentDate.toLocaleString('default', { month: 'long' })} ${year}`;

  const grid = document.getElementById('calendar-grid');
  grid.innerHTML = '';

  // Day headers
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  days.forEach(day => {
    const dayHeader = document.createElement('div');
    dayHeader.textContent = day;
    dayHeader.style.fontWeight = 'bold';
    grid.appendChild(dayHeader);
  });

  // Empty cells for days before first day
  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement('div');
    grid.appendChild(emptyCell);
  }

  // Date cells
  for (let date = 1; date <= lastDate; date++) {
    const dateCell = document.createElement('div');
    dateCell.className = 'calendar-day';
    dateCell.textContent = date;
    dateCell.onclick = () => selectDate(date);

    if (date === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      dateCell.classList.add('today');
    }

    if (selectedDate && selectedDate.date === date && selectedDate.month === month && selectedDate.year === year) {
      dateCell.classList.add('selected');
    }

    grid.appendChild(dateCell);
  }

  renderTasks();
}

function selectDate(date) {
  selectedDate = { date, month: currentDate.getMonth(), year: currentDate.getFullYear() };
  document.getElementById('selected-date').textContent = `${date}/${selectedDate.month + 1}/${selectedDate.year}`;
  renderCalendar();
  renderTasks();
}

function prevMonth() {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
}

function nextMonth() {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
}

function addTask() {
  if (!selectedDate) {
    showNotification('Please select a date first.', 'warning');
    return;
  }
  const taskText = document.getElementById('task-input').value.trim();
  if (!taskText) {
    showNotification('Task cannot be empty.', 'error');
    return;
  }
  const key = `${selectedDate.year}-${selectedDate.month}-${selectedDate.date}`;
  if (!tasks[key]) tasks[key] = [];
  tasks[key].push({ text: taskText, id: Date.now() });
  localStorage.setItem('calendarTasks', JSON.stringify(tasks));
  document.getElementById('task-input').value = '';
  renderTasks();
  showNotification('Task added!', 'success');
  checkNotifications();
}

function renderTasks() {
  const taskList = document.getElementById('task-list');
  taskList.innerHTML = '';
  if (!selectedDate) return;
  const key = `${selectedDate.year}-${selectedDate.month}-${selectedDate.date}`;
  const dateTasks = tasks[key] || [];
  dateTasks.forEach(task => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${task.text}</span><button class="delete-task" onclick="deleteTask('${key}', ${task.id})">×</button>`;
    taskList.appendChild(li);
  });
}

function deleteTask(key, id) {
  tasks[key] = tasks[key].filter(task => task.id !== id);
  localStorage.setItem('calendarTasks', JSON.stringify(tasks));
  renderTasks();
  showNotification('Task deleted.', 'info');
}

function checkNotifications() {
  const today = new Date();
  const key = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  const todayTasks = tasks[key] || [];
  if (todayTasks.length > 0) {
    showNotification(`You have ${todayTasks.length} task(s) due today!`, 'info');
  }
}

// =======Calculator ========
let calcDisplay = '';

function appendToDisplay(value) {
  calcDisplay += value;
  document.getElementById('calc-display').value = calcDisplay;
}

function clearDisplay() {
  calcDisplay = '';
  document.getElementById('calc-display').value = '';
}

function calculate() {
  try {
    calcDisplay = eval(calcDisplay).toString();
    document.getElementById('calc-display').value = calcDisplay;
  } catch {
    showNotification('Invalid calculation.', 'error');
    clearDisplay();
  }
}

// ======= Chatboat ========

// ======= AI CHATBOT ========

let chatHistory = JSON.parse(localStorage.getItem('aiChatHistory')) || [];
const MAX_HISTORY = 20;

let chatId = localStorage.getItem('aiChatId');

if (!chatId) {
    chatId = crypto.randomUUID();
    localStorage.setItem('aiChatId', chatId);
}

function renderChat() {
  const chatMessages = document.getElementById('chat-messages');
  
  // Keep the welcome message if no history
  if (chatHistory.length === 0) {
    chatMessages.innerHTML = `
      <div class="message ai">
        <div class="message-content">
          👋 Hi! I'm your AI study assistant. Ask me anything about your studies, homework, or just chat!
        </div>
      </div>
    `;
    return;
  }
  
  chatMessages.innerHTML = '';
  chatHistory.forEach(msg => {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${msg.sender}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = marked.parse(msg.text);
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
  });
  
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendMessage() {
  const input = document.getElementById('chat-input');
  const userMessage = input.value.trim();
  
  if (!userMessage) {
    showNotification('Please type a message!', 'warning');
    return;
  }

  // Add user message
  chatHistory.push({ sender: 'user', text: userMessage });
  if (chatHistory.length > MAX_HISTORY) chatHistory.shift();
  input.value = '';
  renderChat();

  // Show typing indicator
  showTypingIndicator();

  // Generate AI response
  const aiResponse = await generateAIResponse(userMessage);
  
  // Remove typing indicator
  removeTypingIndicator();
  
  chatHistory.push({ sender: 'ai', text: aiResponse });
  localStorage.setItem('aiChatHistory', JSON.stringify(chatHistory));
  renderChat();
}

function showTypingIndicator() {
  const chatMessages = document.getElementById('chat-messages');
  const typingDiv = document.createElement('div');
  typingDiv.className = 'message ai typing-indicator';
  typingDiv.id = 'typing-indicator';
  typingDiv.innerHTML = `
    <div class="message-content">
      <div class="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  `;
  chatMessages.appendChild(typingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const indicator = document.getElementById('typing-indicator');
  if (indicator) indicator.remove();
}

async function generateAIResponse(userMessage) {
  try {
    const response = await fetch("http://localhost:3000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: userMessage,
        chatId: chatId
      })
    });

    if (!response.ok) {
      throw new Error("Backend error");
    }

    const data = await response.json();
    return data.reply.trim();

  } catch (error) {
    console.error("Chatbot Error:", error);

    return `I’m having trouble connecting right now.
Here’s a quick answer instead:
${getQuickAnswer(userMessage)}`;
  }
}




// Quick fallback answers for common questions
function getQuickAnswer(question) {
  const q = question.toLowerCase();
  
  if (q.includes('photosynthesis')) {
    return "Photosynthesis is how plants make food using sunlight, water, and CO2. They convert these into glucose (sugar) and oxygen. The process happens in chloroplasts using chlorophyll (the green pigment). 🌱";
  }
  
  if (q.includes('joke')) {
    const jokes = [
      "Why did the student eat his homework? Because the teacher said it was a piece of cake! 😄",
      "What's a math teacher's favorite season? Sum-mer! ☀️",
      "Why do plants hate math? Because it gives them square roots! 🌿"
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }
  
  if (q.includes('gravity')) {
    return "Gravity is the force that pulls objects toward each other. Earth's gravity keeps us on the ground and the Moon orbiting around us. It's caused by mass - bigger objects have stronger gravity! 🌍";
  }
  
  if (q.includes('world war')) {
    return "WWI (1914-1918) was caused by nationalism, imperialism, militarism, and alliance systems. The assassination of Archduke Franz Ferdinand was the spark that started the war. 🎖️";
  }
  
  if (q.includes('einstein')) {
    return "Albert Einstein was a brilliant physicist who developed the theory of relativity (E=mc²). He revolutionized our understanding of space, time, and energy. Won the Nobel Prize in 1921! 🧠";
  }
  
  // Default for any other question
  return "I can help with that! Try asking more specific questions about topics like math, science, history, study tips, or any homework questions. I'm here to help students with all kinds of questions! 📚";
}

function clearChat() {
  if (chatHistory.length === 0) {
    showNotification('Chat is already empty!', 'info');
    return;
  }
  
  if (confirm('Are you sure you want to clear the entire chat history?')) {
    chatHistory = [];
    localStorage.removeItem('aiChatHistory');
    renderChat();
    showNotification('Chat cleared successfully!', 'success');
  }
}

// Add this to your script.js

// Handle suggestion chip clicks
function askSuggestion(question) {
    document.getElementById('chat-input').value = question;
    sendMessage();
}

// Optional: Hide chips after first use to save space
function hideSuggestionChips() {
    const chips = document.querySelector('.suggestion-chips');
    if (chips && chatHistory.length > 2) {
        chips.style.display = 'none';
    }
}

// Call this in your renderChat function to hide chips after conversation starts
// Add hideSuggestionChips(); at the end of renderChat()


// ====== CONFETTI EFFECT ======
function createConfetti() {
    const confettiContainer = document.createElement('div');
    confettiContainer.style.position = 'fixed';
    confettiContainer.style.top = '0';
    confettiContainer.style.left = '0';
    confettiContainer.style.width = '100%';
    confettiContainer.style.height = '100%';
    confettiContainer.style.pointerEvents = 'none';
    confettiContainer.style.zIndex = '9999';
    document.body.appendChild(confettiContainer);
    
    const colors = ['#4361ee', '#3a0ca3', '#f72585', '#4cc9f0', '#f9c74f'];
    
    for (let i = 0; i < 150; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'absolute';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        confetti.style.top = '-10px';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.opacity = '0';
        confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
        confettiContainer.appendChild(confetti);
        
        const animation = confetti.animate([
            { opacity: 0, top: '-10px', transform: `rotate(0deg)` },
            { opacity: 1, top: `${Math.random() * 100}%`, transform: `rotate(${Math.random() * 360}deg)` },
            { opacity: 0, top: '100%', transform: `rotate(${Math.random() * 720}deg)` }
        ], {
            duration: 2000 + Math.random() * 3000,
            easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)'
        });
        
        animation.onfinish = () => {
            confetti.remove();
            if (confettiContainer.children.length === 0) {
                confettiContainer.remove();
            }
        };
    }
}

// ====== INITIALIZE PAGE ======
function initializePage() {
    const path = window.location.pathname;
    const page = path.split("/").pop();
    
    if (page === "notes.html" || page === "notes") {
        renderNotes();
    } else if (page === "timer.html" || page === "timer") {
        updateDisplay();
        initBeepSound();
    } else if (page === "index.html" || page === "" || page === "cgpa.html" || page === "cgpa") {
        renderCgpaEntries();
        updateDisplay();
        initBeepSound();
    }
    renderCalendar();
    checkNotifications();
    renderChat();
}

document.addEventListener('DOMContentLoaded', initializePage);


// ====== DARK MODE TOGGLE ======
function initDarkMode() {
    const toggleBtn = document.getElementById("dark-mode-toggle");
    
    if (!toggleBtn) {
        console.error("Dark mode button not found!");
        return;
    }

    // Check saved mode in localStorage
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode === "enabled") {
        document.body.classList.add("dark-mode");
        toggleBtn.textContent = "☀️ Light Mode";
    }

    toggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");

        if (document.body.classList.contains("dark-mode")) {
            localStorage.setItem("darkMode", "enabled");
            toggleBtn.textContent = "☀️ Light Mode";
            showNotification("Dark mode enabled", "info");
        } else {
            localStorage.setItem("darkMode", "disabled");
            toggleBtn.textContent = "🌙 Dark Mode";
            showNotification("Light mode enabled", "info");
        }
    });
}

// Make sure this function is called when page loads
document.addEventListener("DOMContentLoaded", () => {
    initGPACalculator();
    initializePage();
    initDarkMode();  // ← Make sure this line exists
    hideSuggestionChips();
});

// Call this inside your initializePage() or DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
   initGPACalculator();
    initializePage();
    initDarkMode();
    hideSuggestionChips();
});
