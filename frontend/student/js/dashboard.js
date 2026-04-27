// Dashboard Navigation and Functionality

// Module Data - Moved to top for reliability
const modulesData = {
    "9": [
        { id: "c9_1", title: "Chapter 1: MATTER IN OUR SURROUNDINGS", desc: "Study of the physical nature, states, and behavior of matter in everyday life.", pdf: "/pdfs/class9/chapter1.pdf" },
        { id: "c9_2", title: "Chapter 2: IS MATTER AROUND US PURE?", desc: "Understanding pure substances, mixtures, and methods of separation.", pdf: "/pdfs/class9/chapter2.pdf" }
    ],
    "10": [
        { id: "c10_1", title: "Chapter 1: Chemical Reactions and Equations", desc: "Introduction to chemical reactions, equation balancing, and types of reactions.", pdf: "/pdfs/class10/chapter1.pdf" },
        { id: "c10_2", title: "Chapter 2: Acids, Bases and Salts", desc: "Exploring properties, reactions, and applications of acids, bases, and salts.", pdf: "/pdfs/class10/chapter2.pdf" }
    ],
    "11": [
        { id: "c11_1", title: "Chapter 1: An Introduction to Biotechnology", desc: "Overview of biotechnology principles and its applications in various fields.", pdf: "/pdfs/class11/chapter1.pdf" },
        { id: "c11_2", title: "Chapter 2: Cell Organelles and Biomolecules", desc: "Study of cell structures and major biological molecules essential for life.", pdf: "/pdfs/class11/chapter2.pdf" }
    ],
    "12": [
        { id: "c12_1", title: "Chapter 1: Bioremediation", desc: "Use of biological systems to remove pollutants and protect the environment.", pdf: "/pdfs/class12/chapter1.pdf" },
        { id: "c12_2", title: "Chapter 2: Recent Innovations in Biotechnology and Entrepreneurship", desc: "Modern biotech advancements and opportunities in innovation and entrepreneurship.", pdf: "/pdfs/class12/chapter2.pdf" }
    ]
};

// Navigation
function navigateTo(sectionName, event) {
    if (event) event.preventDefault();
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) targetSection.classList.add('active');
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const activeNav = document.querySelector(`[data-section="${sectionName}"]`);
    if (activeNav) activeNav.classList.add('active');
    if (window.innerWidth <= 768) toggleSidebar();
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
}

// Chat History Storage
let chatHistory = [];

function loadChatHistory() {
    const stored = localStorage.getItem('biotech_chat_history');
    if (stored) {
        chatHistory = JSON.parse(stored);
        updateHistoryDisplay();
    }
}

function saveChatToHistory(question, answer, classLevel, topic = 'General') {
    const chatEntry = {
        id: Date.now().toString(),
        question: question,
        answer: answer,
        class: classLevel,
        topic: topic,
        timestamp: new Date().toISOString()
    };
    chatHistory.unshift(chatEntry);
    if (chatHistory.length > 100) chatHistory = chatHistory.slice(0, 100);
    localStorage.setItem('biotech_chat_history', JSON.stringify(chatHistory));
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    if (chatHistory.length === 0) {
        historyList.innerHTML = '<div class="info">💬 Your chat history will appear here once you start asking questions.</div>';
        return;
    }
    historyList.innerHTML = chatHistory.map(chat => {
        const date = new Date(chat.timestamp);
        const timeAgo = getTimeAgo(date);
        return `
            <div class="history-item" onclick="viewHistoryChat('${chat.id}')">
                <div class="history-question">${escapeHtml(chat.question)}</div>
                <div class="history-meta">${chat.topic} • Class ${chat.class} • ${timeAgo}</div>
            </div>
        `;
    }).join('');
}

function viewHistoryChat(chatId) {
    const chat = chatHistory.find(c => c.id === chatId);
    if (!chat) return;
    navigateTo('home');
    switchToChatMode();
    addMessageToChat('user', chat.question);
    addMessageToChat('ai', chat.answer);
    scrollChatToBottom();
}

// Add Enter to Send and Auto-Grow listener
document.addEventListener('DOMContentLoaded', () => {
    const questionInput = document.getElementById('question');
    const askBtn = document.getElementById('askBtn');

    if (questionInput && askBtn) {
        // Auto-expand textarea & toggle button state
        questionInput.addEventListener('input', function () {
            this.style.height = '0px';
            this.style.height = this.scrollHeight + 'px';
            // Button stays enabled to provide feedback on click
            askBtn.disabled = false;
        });

        // Send on Enter, new line on Shift+Enter
        questionInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                askQuestion();
            }
        });
    }
});

function switchToChatMode() {
    const chatApp = document.getElementById('chatApp');
    if (chatApp && !chatApp.classList.contains('active-chat')) {
        chatApp.classList.add('active-chat');
    }
}

function switchToLandingMode() {
    const chatApp = document.getElementById('chatApp');
    if (chatApp) {
        chatApp.classList.remove('active-chat');
    }
    document.getElementById('chatMessages').innerHTML = '';
}

function startNewChat() {
    navigateTo('home');
    document.getElementById('chatMessages').innerHTML = '';
}

function searchHistory() {
    const searchTerm = document.getElementById('historySearch').value.toLowerCase();
    if (!searchTerm) {
        updateHistoryDisplay();
        return;
    }
    const filtered = chatHistory.filter(chat =>
        chat.question.toLowerCase().includes(searchTerm) ||
        chat.answer.toLowerCase().includes(searchTerm) ||
        chat.topic.toLowerCase().includes(searchTerm)
    );
    const historyList = document.getElementById('historyList');
    if (filtered.length === 0) {
        historyList.innerHTML = '<div class="info">No matching conversations found.</div>';
        return;
    }
    historyList.innerHTML = filtered.map(chat => {
        const date = new Date(chat.timestamp);
        const timeAgo = getTimeAgo(date);
        return `
            <div class="history-item" onclick="viewHistoryChat('${chat.id}')">
                <div class="history-question">${escapeHtml(chat.question)}</div>
                <div class="history-meta">${chat.topic} • Class ${chat.class} • ${timeAgo}</div>
            </div>
        `;
    }).join('');
}

async function askQuestion() {
    console.log("askQuestion called");
    // alert("Send button clicked!"); // Temporary debug alert to confirm call
    const questionInput = document.getElementById("question");
    const errorBox = document.getElementById("errorBox");
    const askBtn = document.getElementById("askBtn");
    const btnText = document.getElementById("btnText");
    const btnSpinner = document.getElementById("btnSpinner");

    try {
        if (!questionInput || !questionInput.value.trim()) {
            if (errorBox) {
                errorBox.innerText = "⚠️ Please enter a question";
                errorBox.style.display = "block";
            }
            questionInput && questionInput.focus();
            return;
        }

        if (errorBox) errorBox.style.display = "none";
        const question = questionInput.value.trim();
        console.log("Question captured:", question);

        const classSelect = document.getElementById("studentClass");
        const modeSelect = document.getElementById("examMode");
        const ragCheck = document.getElementById("useRag");

        const classLevel = classSelect ? parseInt(classSelect.value) : 11;
        const examMode = modeSelect ? modeSelect.value : 'normal';
        const useRag = ragCheck ? ragCheck.checked : false;

        console.log("Switching to chat mode...");
        switchToChatMode();

        console.log("Adding user message to UI...");
        addMessageToChat('user', question);

        questionInput.value = '';
        questionInput.style.height = '40px'; // Reset height
        if (askBtn) askBtn.disabled = true;

        showTypingIndicator();
        if (btnText) btnText.style.display = "none";
        if (btnSpinner) btnSpinner.style.display = "inline-block";

        const data = { question, student_class: classLevel, exam_mode: examMode, use_rag: useRag };
        console.log("Sending to backend:", data);

        const res = await studentChat(data);
        console.log("Received response:", res);

        hideTypingIndicator();
        addMessageToChat('ai', res.answer);
        saveChatToHistory(question, res.answer, classLevel);

    } catch (error) {
        console.error("Critical error in askQuestion:", error);
        hideTypingIndicator();
        if (typeof addMessageToChat === 'function') {
            addMessageToChat('ai', `❌ Error: ${error.message}. Please check if the backend server is running.`);
        } else {
            alert("Error: " + error.message);
        }
    } finally {
        if (askBtn) askBtn.disabled = false;
        if (btnText) btnText.style.display = "inline";
        if (btnSpinner) btnSpinner.style.display = "none";
    }
}

function addMessageToChat(type, text) {
    const chatMessages = document.getElementById('chatMessages');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;

    // Safety check for marked.js
    let contentHtml;
    if (type === 'ai') {
        if (typeof marked !== 'undefined' && typeof marked.parse === 'function') {
            contentHtml = marked.parse(text);
        } else {
            console.warn("marked.js not found, rendering as plain text");
            contentHtml = escapeHtml(text);
        }
    } else {
        contentHtml = escapeHtml(text);
    }

    messageDiv.innerHTML = `
        <div class="message-avatar">${type === 'user' ? 'You' : 'AI'}</div>
        <div class="message-content">
            <div class="message-text">${contentHtml}</div>
            <div class="message-time">${time}</div>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollChatToBottom();
}

function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="message-avatar">AI</div>
        <div class="message-content">
            <div class="typing-indicator"><span></span><span></span><span></span></div>
        </div>
    `;
    chatMessages.appendChild(typingDiv);
    scrollChatToBottom();
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) typingIndicator.remove();
}

function scrollChatToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Teacher Quiz States & Functions
let currentTeacherQuiz = null;
let studentAnswers = {};

function showQuizCodeInput() {
    const card = document.getElementById('quizCodeCard');
    if (card) card.style.display = 'block';
}

function hideQuizCodeInput() {
    const card = document.getElementById('quizCodeCard');
    if (card) card.style.display = 'none';
}

function attemptTeacherQuiz() {
    const quizCodeInput = document.getElementById('quizCodeInput');
    const quizCode = quizCodeInput ? quizCodeInput.value.trim() : '';
    const portalGrid = document.querySelector('.portal-grid');
    const quizCodeCard = document.getElementById('quizCodeCard');
    const attemptContainer = document.getElementById('quizAttemptContainer');
    if (!quizCode) {
        alert('Please enter a quiz code');
        return;
    }
    const allQuizzes = JSON.parse(localStorage.getItem('biotech_created_quizzes') || '[]');
    const quiz = allQuizzes.find(q => String(q.code).trim() === quizCode);
    if (!quiz) {
        alert('❌ Invalid quiz code.');
        return;
    }
    if (portalGrid) portalGrid.style.display = 'none';
    quizCodeCard.style.display = 'none';
    attemptContainer.style.display = 'block';
    currentTeacherQuiz = quiz;
    studentAnswers = {};
    renderTeacherQuiz(quiz);
}

function renderTeacherQuiz(quiz) {
    const container = document.getElementById('quizAttemptContainer');
    let html = `
        <div class="forms-header-card" style="max-width: 520px; margin: 1rem auto; text-align: left; background: white; padding: 18px 24px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <h1 style="font-size: 1.3rem; font-weight: 700; color: #000; margin: 0;">${escapeHtml(quiz.title)}</h1>
            <p style="font-size: 0.85rem; color: #5f6368; margin-top: 6px;">${quiz.questions.length} Questions • Class ${quiz.class || 'N/A'}</p>
        </div>
        <div class="quiz-questions-list" style="max-width: 520px; margin: 0 auto; padding: 0;">
    `;
    quiz.questions.forEach((q, index) => {
        html += `
            <div class="quiz-question-item" id="q_item_${index}" style="background: white; border-radius: 12px; padding: 20px 24px; margin-bottom: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #eee;">
                <h3 style="font-size: 1.05rem; margin-bottom: 15px; color: #000; font-weight: 600;">${index + 1}. ${escapeHtml(q.text)}</h3>
                <div class="quiz-options-list" style="display: grid; gap: 10px;">
                    ${Object.entries(q.options).map(([key, val]) => `
                        <div class="quiz-option-wrapper">
                            <button class="quiz-option-btn" onclick="toggleStudentOption(${index}, '${key}', 'multiple_choice')" id="opt_${index}_${key}" style="width: 100%; text-align: left; padding: 12px 16px; border: 1.5px solid #e8eaed; border-radius: 10px; background: #f8f9fa; cursor: pointer; font-size: 0.95rem; display: flex; align-items: center; gap: 10px; font-weight: 500;">
                                <div class="option-circle" style="width: 18px; height: 18px; border: 2px solid #dadce0; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: white;"></div>
                                <span style="color: #000;">${escapeHtml(val)}</span>
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    });
    html += `
        </div>
        <div style="max-width: 520px; margin: 24px auto; display: flex; gap: 12px; padding: 0 0 40px;">
            <button onclick="submitTeacherQuiz()" class="send-btn" style="flex: 2; padding: 12px; font-weight: 700; font-size: 1rem; border-radius: 10px; background: #000; color: #fff;">Submit Quiz</button>
            <button onclick="cancelTeacherQuiz()" class="btn-secondary" style="flex: 1; padding: 12px; border-radius: 10px; font-weight: 600; border: 1.5px solid #dadce0; background: #fff; font-size: 0.95rem;">Exit</button>
        </div>
    `;
    container.innerHTML = html;
}

function toggleStudentOption(qIndex, optionKey, type) {
    if (!studentAnswers[qIndex]) studentAnswers[qIndex] = [];
    const buttons = document.querySelectorAll(`#q_item_${qIndex} .quiz-option-btn`);
    buttons.forEach(btn => {
        btn.style.borderColor = '#e8eaed';
        btn.style.background = '#f8f9fa';
        const circle = btn.querySelector('.option-circle');
        if (circle) { circle.style.borderColor = '#dadce0'; circle.style.background = 'white'; circle.innerHTML = ''; }
    });
    studentAnswers[qIndex] = [optionKey];
    const btn = document.getElementById(`opt_${qIndex}_${optionKey}`);
    const circle = btn.querySelector('.option-circle');
    if (btn) {
        btn.style.borderColor = '#000';
        btn.style.background = '#fff';
        if (circle) { circle.style.borderColor = '#000'; circle.style.background = '#000'; circle.innerHTML = '<div style="width: 8px; height: 8px; background: white; border-radius: 50%;"></div>'; }
    }
}

function submitTeacherQuiz() {
    if (!currentTeacherQuiz) return;
    const totalQuestions = currentTeacherQuiz.questions.length;
    let score = 0;
    currentTeacherQuiz.questions.forEach((q, index) => {
        const studentChoices = studentAnswers[index] || [];
        const correctAnswers = Array.isArray(q.correct) ? q.correct : [q.correct];
        const isCorrect = studentChoices.length === correctAnswers.length && studentChoices.every(choice => correctAnswers.includes(choice));
        if (isCorrect) score++;
    });
    const response = {
        id: Date.now().toString(),
        quizId: currentTeacherQuiz.id,
        quizCode: currentTeacherQuiz.code,
        quizTitle: currentTeacherQuiz.title,
        studentId: "STUDENT_" + (Math.floor(Math.random() * 900) + 100),
        score, total: totalQuestions,
        answers: studentAnswers,
        submittedAt: new Date().toISOString()
    };
    const allResponses = JSON.parse(localStorage.getItem('biotech_quiz_responses') || '[]');
    allResponses.unshift(response);
    localStorage.setItem('biotech_quiz_responses', JSON.stringify(allResponses));
    displayQuizResults(score, totalQuestions);
}

function displayQuizResults(score, total) {
    const container = document.getElementById('quizAttemptContainer');
    const percentage = Math.round((score / total) * 100);
    container.innerHTML = `
        <div class="results-overlay-premium" style="max-width: 600px; padding: 40px 20px;">
            <div style="width: 100px; height: 100px; border-radius: 50%; background: #f8f9fa; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 0 auto 25px; border: 4px solid #eee;">
                <div style="font-size: 1.8rem; font-weight: 800; color: #000;">${percentage}%</div>
            </div>
            <h2 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 12px; color: #000;">Quiz Completed!</h2>
            <p style="font-size: 1rem; color: #5f6368; margin-bottom: 30px;">You got <strong>${score}</strong> out of <strong>${total}</strong> questions correct.</p>
            <button onclick="cancelTeacherQuiz()" class="send-btn" style="padding: 12px 24px; font-weight: 700; border-radius: 12px; background: #000; color: #fff; font-size: 1rem;">Back to Dashboard</button>
        </div>
    `;
    updatePerformanceStats(score, total);
}

function cancelTeacherQuiz() {
    const portalGrid = document.querySelector('.portal-grid');
    const attemptContainer = document.getElementById('quizAttemptContainer');
    if (portalGrid) portalGrid.style.display = 'grid';
    attemptContainer.style.display = 'none';
    attemptContainer.innerHTML = '';
    currentTeacherQuiz = null;
    studentAnswers = {};
    navigateTo('home');
}

// AI Quiz States & Functions
let currentAIQuizModule = null;
let currentAIQuizQuestions = [];
let currentAIQuestionIndex = -1;
let currentAIQuestion = null;
let aiQuizScore = 0;
let isCheckingAnswer = false;
let selectedAIOption = null;
let isFetchingBackground = false;
const AI_QUIZ_TARGET_COUNT = 10;

function showAIQuizModules() {
    const portalGrid = document.getElementById('quizPortalGrid');
    const moduleContainer = document.getElementById('aiQuizModuleContainer');
    const moduleGrid = document.getElementById('aiQuizModuleGrid');
    portalGrid.style.display = 'none';
    moduleContainer.style.display = 'block';
    moduleGrid.innerHTML = '';
    let allChapters = [];
    Object.keys(modulesData).forEach(cls => {
        modulesData[cls].forEach(chapter => { allChapters.push({ ...chapter, class: cls }); });
    });
    allChapters.forEach(chapter => {
        const card = document.createElement('div');
        card.className = 'module-card';
        card.innerHTML = `
            <h3>${chapter.title}</h3>
            <p>Class ${chapter.class} • ${chapter.desc.substring(0, 50)}...</p>
            <div style="margin-top: 1rem; text-align: right;">
                <button onclick="startAIQuiz('${chapter.id}', '${chapter.title.replace(/'/g, "\\'")}')" class="send-btn" style="padding: 0.5rem 1rem; font-size: 0.85rem;">Start AI Quiz</button>
            </div>
        `;
        moduleGrid.appendChild(card);
    });
}

function hideAIQuizModules() {
    document.getElementById('quizPortalGrid').style.display = 'grid';
    document.getElementById('aiQuizModuleContainer').style.display = 'none';
}

async function startAIQuiz(moduleId, moduleTitle) {
    currentAIQuizModule = { id: moduleId, title: moduleTitle };
    currentAIQuizQuestions = [];
    currentAIQuestionIndex = -1;
    aiQuizScore = 0;
    isFetchingBackground = false;

    document.getElementById('aiQuizModuleContainer').style.display = 'none';
    document.getElementById('quizAttemptContainer').style.display = 'block';

    const container = document.getElementById('quizAttemptContainer');
    container.innerHTML = '<div style="text-align: center; padding: 60px;"><div class="spinner-large" style="margin-bottom: 20px;"></div><h2 style="font-weight: 700;">Preparing your quiz...</h2><p style="color: #666;">Starting with a few questions to get you going!</p></div>';

    try {
        const classLevel = document.getElementById('studentClass').value;
        // Fetch initially only 3 questions for faster start
        const res = await generateAIQuizBatch({
            module_id: moduleId,
            class_level: parseInt(classLevel),
            module_title: moduleTitle,
            count: 3
        });

        if (res.error) throw new Error(res.error);
        if (!Array.isArray(res) || res.length === 0) throw new Error("AI returned no questions.");

        currentAIQuizQuestions = res;
        loadNextAIQuestion();

        // Start background fetching the rest
        fetchMoreQuestionsInBackground();
    } catch (error) {
        console.error("Quiz start error:", error);
        container.innerHTML = `<div class="error-card" style="text-align: center; padding: 40px;"><h3>Generation Failed</h3><p>${error.message}</p><button onclick="showAIQuizModules()" class="btn-secondary">Try Again</button></div>`;
    }
}

async function fetchMoreQuestionsInBackground() {
    if (isFetchingBackground || currentAIQuizQuestions.length >= AI_QUIZ_TARGET_COUNT) return;
    isFetchingBackground = true;

    try {
        const classLevel = document.getElementById('studentClass').value;
        const currentModule = currentAIQuizModule; // Snapshot

        while (currentAIQuizQuestions.length < AI_QUIZ_TARGET_COUNT && currentAIQuizModule?.id === currentModule.id) {
            const res = await generateAIQuizBatch({
                module_id: currentAIQuizModule.id,
                class_level: parseInt(classLevel),
                module_title: currentAIQuizModule.title,
                count: 1
            });

            if (res && Array.isArray(res) && res.length > 0) {
                // Check if we are still in the same quiz
                if (currentAIQuizModule?.id !== currentModule.id) break;

                currentAIQuizQuestions.push(...res);
                console.log(`Background fetch: ${currentAIQuizQuestions.length}/${AI_QUI_TARGET_COUNT}`);
            } else {
                break; // Stop if empty
            }
        }
    } catch (e) {
        console.error("Background fetch error:", e);
    } finally {
        isFetchingBackground = false;
    }
}

async function loadNextAIQuestion() {
    currentAIQuestionIndex++;

    if (currentAIQuestionIndex >= AI_QUIZ_TARGET_COUNT) {
        displayAIResults();
        return;
    }

    // Check if question exists in queue
    if (!currentAIQuizQuestions[currentAIQuestionIndex]) {
        showAIQuestionLoader();
        // Wait for background fetch
        const checkInterval = setInterval(() => {
            if (currentAIQuizQuestions[currentAIQuestionIndex]) {
                clearInterval(checkInterval);
                currentAIQuestion = currentAIQuizQuestions[currentAIQuestionIndex];
                isCheckingAnswer = false;
                selectedAIOption = null;
                renderAIQuestion(currentAIQuestion);
            }
        }, 500);
        return;
    }

    currentAIQuestion = currentAIQuizQuestions[currentAIQuestionIndex];
    isCheckingAnswer = false;
    selectedAIOption = null;
    renderAIQuestion(currentAIQuestion);
}

function showAIQuestionLoader() {
    const container = document.getElementById('quizAttemptContainer');
    container.innerHTML = `
        <div style="text-align: center; padding: 60px;">
            <div class="spinner-large" style="margin-bottom: 20px;"></div>
            <h2 style="font-weight: 700;">AI is thinking...</h2>
            <p style="color: #666;">You're faster than our AI! Just a moment for the next question.</p>
        </div>
    `;
}

function renderAIQuestion(q) {
    const container = document.getElementById('quizAttemptContainer');
    const total = AI_QUIZ_TARGET_COUNT;
    const current = currentAIQuestionIndex + 1;

    container.innerHTML = `
        <div class="forms-header-card" style="max-width: 520px; margin: 1rem auto; background: white; padding: 18px 24px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h1 style="font-size: 1.1rem; font-weight: 700; margin: 0;">AI Quiz: ${escapeHtml(q.module_title || currentAIQuizModule.title)}</h1>
                <div style="background: #f8f9fa; padding: 6px 14px; border-radius: 20px; font-size: 0.85rem; font-weight: 600;">
                    Question ${current} of ${total}
                </div>
            </div>
            <div style="margin-top: 10px; height: 4px; background: #eee; border-radius: 2px;">
                <div style="width: ${(current / total) * 100}%; height: 100%; background: #000; border-radius: 2px; transition: width 0.3s ease;"></div>
            </div>
        </div>
        <div class="quiz-question-item" style="max-width: 520px; margin: 0 auto 16px; background: white; border-radius: 12px; padding: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #eee;">
            <h3 style="font-size: 1.05rem; margin-bottom: 20px;">${escapeHtml(q.question)}</h3>
            <div class="quiz-options-list" style="display: grid; gap: 12px;">
                ${Object.entries(q.options).map(([key, val]) => `
                    <button class="quiz-option-btn" onclick="selectAIOption('${key}')" id="ai_opt_${key}" style="width: 100%; text-align: left; padding: 14px 18px; border: 1.5px solid #e8eaed; border-radius: 12px; background: #f8f9fa; cursor: pointer; display: flex; align-items: center; gap: 12px;">
                        <div class="option-circle" id="ai_circle_${key}" style="width: 20px; height: 20px; border: 2px solid #dadce0; border-radius: 50%; background: white;"></div>
                        <span style="color: black !important;">${escapeHtml(val)}</span>
                    </button>
                `).join('')}
            </div>
            <div id="aiExplanationContainer" style="display: none; margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
                <div id="aiFeedbackBadge" style="display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 700; margin-bottom: 12px;"></div>
                <div id="aiExplanationText" style="font-size: 0.95rem; line-height: 1.6; color: #4a5568;"></div>
            </div>
        </div>
        <div style="max-width: 520px; margin: 24px auto; display: flex; gap: 12px; padding: 0 0 40px;">
            <button id="checkAIBtn" onclick="checkAIAnswer()" class="send-btn" style="flex: 2; padding: 14px; font-weight: 700; border-radius: 12px; background: #000; color: #fff;" disabled>Submit Answer</button>
            <button id="nextAIBtn" onclick="loadNextAIQuestion()" class="btn-secondary" style="display: none; flex: 2; padding: 14px; border-radius: 12px; background: #000; color: #fff; border: none;">
                ${current === total ? 'View Results' : 'Next Question'}
            </button>
            <button onclick="cancelAIQuiz()" class="btn-secondary" style="flex: 1; padding: 14px; border-radius: 12px; border: 1.5px solid #dadce0; background: #fff;">Exit</button>
        </div>
    `;
}

function selectAIOption(optionKey) {
    if (isCheckingAnswer) return;
    selectedAIOption = optionKey;
    document.querySelectorAll('[id^="ai_opt_"]').forEach(btn => {
        btn.style.borderColor = '#e8eaed'; btn.style.background = '#f8f9fa';
        const circle = btn.querySelector('.option-circle');
        circle.style.borderColor = '#dadce0'; circle.style.background = 'white'; circle.innerHTML = '';
    });
    const btn = document.getElementById(`ai_opt_${optionKey}`);
    const circle = document.getElementById(`ai_circle_${optionKey}`);
    btn.style.borderColor = '#000'; btn.style.background = '#fff';
    circle.style.borderColor = '#000'; circle.style.background = '#000';
    circle.innerHTML = '<div style="width: 8px; height: 8px; background: white; border-radius: 50%;"></div>';
    document.getElementById('checkAIBtn').disabled = false;
}

async function checkAIAnswer() {
    if (!selectedAIOption || isCheckingAnswer) return;
    isCheckingAnswer = true;

    const checkBtn = document.getElementById('checkAIBtn');
    const explanationContainer = document.getElementById('aiExplanationContainer');
    const explanationText = document.getElementById('aiExplanationText');
    const feedbackBadge = document.getElementById('aiFeedbackBadge');

    checkBtn.disabled = true;
    checkBtn.innerHTML = '<span class="spinner" style="width: 18px; height: 18px; border-width: 2px;"></span> Verifying...';

    const isCorrect = selectedAIOption === currentAIQuestion.correct;
    if (isCorrect) aiQuizScore++;

    const selectedBtn = document.getElementById(`ai_opt_${selectedAIOption}`);
    const correctBtn = document.getElementById(`ai_opt_${currentAIQuestion.correct}`);

    if (isCorrect) {
        selectedBtn.style.borderColor = '#48bb78';
        selectedBtn.style.background = '#f0fff4';
        document.getElementById(`ai_circle_${selectedAIOption}`).style.background = '#48bb78';
        feedbackBadge.innerText = '✅ Correct!';
        feedbackBadge.style.background = '#f0fff4';
        feedbackBadge.style.color = '#2f855a';
    } else {
        selectedBtn.style.borderColor = '#f56565';
        selectedBtn.style.background = '#fff5f5';
        document.getElementById(`ai_circle_${selectedAIOption}`).style.background = '#f56565';
        correctBtn.style.borderColor = '#48bb78';
        correctBtn.style.background = '#f0fff4';
        feedbackBadge.innerText = '❌ Incorrect';
        feedbackBadge.style.background = '#fff5f5';
        feedbackBadge.style.color = '#c53030';
    }

    // Since explanation is already in the question object from batch gen, no need to fetch it separately
    explanationText.innerHTML = marked.parse(currentAIQuestion.explanation || "No explanation provided.");
    explanationContainer.style.display = 'block';

    checkBtn.style.display = 'none';
    document.getElementById('nextAIBtn').style.display = 'block';
}

function displayAIResults() {
    const container = document.getElementById('quizAttemptContainer');
    const total = currentAIQuizQuestions.length;
    const percentage = Math.round((aiQuizScore / total) * 100);

    container.innerHTML = `
        <div class="results-overlay-premium" style="max-width: 600px; padding: 60px 20px; text-align: center; background: white; border-radius: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.1); margin: 2rem auto;">
            <div style="width: 120px; height: 120px; border-radius: 50%; background: #f8f9fa; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 0 auto 25px; border: 6px solid #f1f3f4;">
                <div style="font-size: 2.2rem; font-weight: 800; color: #000;">${percentage}%</div>
            </div>
            <h2 style="font-size: 2rem; font-weight: 800; color: #000; margin-bottom: 12px;">Quiz Complete!</h2>
            <p style="font-size: 1.1rem; color: #5f6368; margin-bottom: 35px;">You scored <strong>${aiQuizScore}</strong> correct out of <strong>${total}</strong>.</p>
            <div style="display: flex; gap: 15px; justify-content: center;">
                <button onclick="cancelAIQuiz()" class="send-btn" style="padding: 14px 30px; font-weight: 700; border-radius: 12px; background: #000; color: #fff; font-size: 1rem;">Back to Dashboard</button>
            </div>
        </div>
    `;
    updatePerformanceStats(aiQuizScore, total);
}

function cancelAIQuiz() {
    const portalGrid = document.querySelector('.portal-grid');
    const attemptContainer = document.getElementById('quizAttemptContainer');
    const moduleContainer = document.getElementById('aiQuizModuleContainer');

    if (portalGrid) portalGrid.style.display = 'grid';
    if (attemptContainer) attemptContainer.style.display = 'none';
    if (moduleContainer) moduleContainer.style.display = 'none';

    // Clear state
    currentAIQuizModule = null;
    currentAIQuizQuestions = [];
    currentAIQuestionIndex = -1;
    currentAIQuestion = null;
    selectedAIOption = null;

    navigateTo('home');
}

// Module Functions
function filterModules() {
    const classFilter = document.getElementById('moduleClassFilter').value;
    const moduleGrid = document.getElementById('moduleGrid');
    moduleGrid.innerHTML = '';
    closeModulePDF();
    let chaptersToShow = [];
    if (classFilter === 'all') {
        Object.values(modulesData).forEach(chapters => { chaptersToShow = [...chaptersToShow, ...chapters]; });
    } else if (modulesData[classFilter]) {
        chaptersToShow = modulesData[classFilter];
    }
    chaptersToShow.forEach(chapter => {
        const card = document.createElement('div');
        card.className = 'module-card';
        card.innerHTML = `<h3>${chapter.title}</h3><p>${chapter.desc}</p><button onclick="openModulePDF('${chapter.title}', '${chapter.pdf}')" class="btn-secondary">View Chapter</button>`;
        moduleGrid.appendChild(card);
    });
}

function openModulePDF(title, pdfUrl) {
    document.getElementById('moduleGrid').style.display = 'none';
    const viewer = document.getElementById('pdfViewerContainer');
    document.getElementById('currentChapterTitle').textContent = title;
    document.getElementById('moduleIframe').src = pdfUrl;
    viewer.style.display = 'block';
}

function closeModulePDF() {
    document.getElementById('pdfViewerContainer').style.display = 'none';
    document.getElementById('moduleGrid').style.display = 'grid';
}

function updatePerformanceStats(score, total) {
    const statCards = document.querySelectorAll('.stat-card .stat-value');
    if (statCards.length >= 2) {
        const attempted = parseInt(statCards[0].innerText) || 0;
        statCards[0].innerText = attempted + 1;
        const currentAvg = parseInt(statCards[1].innerText) || 0;
        const newAvg = attempted === 0 ? Math.round((score / total) * 100) : Math.round((currentAvg + (score / total) * 100) / 2);
        statCards[1].innerText = newAvg + '%';
    }
}

// Utils
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    const intervals = { year: 31536000, month: 2592000, day: 86400, hour: 3600, minute: 60 };
    for (const [unit, val] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / val);
        if (interval >= 1) return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
    }
    return 'Just now';
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadChatHistory();
    if (document.getElementById('moduleGrid')) filterModules();
});

// Global Exports
window.navigateTo = navigateTo;
window.toggleSidebar = toggleSidebar;
window.startNewChat = startNewChat;
window.searchHistory = searchHistory;
window.askQuestion = askQuestion;
window.showQuizCodeInput = showQuizCodeInput;
window.hideQuizCodeInput = hideQuizCodeInput;
window.attemptTeacherQuiz = attemptTeacherQuiz;
window.submitTeacherQuiz = submitTeacherQuiz;
window.cancelTeacherQuiz = cancelTeacherQuiz;
window.filterModules = filterModules;
window.openModulePDF = openModulePDF;
window.closeModulePDF = closeModulePDF;
window.toggleStudentOption = toggleStudentOption;
window.showAIQuizModules = showAIQuizModules;
window.hideAIQuizModules = hideAIQuizModules;
window.startAIQuiz = startAIQuiz;
window.loadNextAIQuestion = loadNextAIQuestion;
window.selectAIOption = selectAIOption;
window.checkAIAnswer = checkAIAnswer;
window.displayAIResults = displayAIResults;
window.cancelAIQuiz = cancelAIQuiz;
