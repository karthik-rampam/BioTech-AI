// Teacher Dashboard Navigation and Functionality
console.log("Teacher-dashboard.js loaded");

// Explicitly expose functions to global scope as early as possible

// Navigation
function navigateTo(sectionName, event) {
    if (event) event.preventDefault();

    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.add('active');

        // If navigating to create section, reset the form to match images
        if (sectionName === 'create') {
            if (typeof resetQuizForm === 'function') {
                resetQuizForm();
            }
        }
    }

    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    const activeNav = document.querySelector(`[data-section="${sectionName}"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }

    // Close sidebar on mobile
    if (window.innerWidth <= 768) {
        toggleSidebar();
    }
}

// Mobile Sidebar Toggle
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');

    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
}

// Global state
let createdQuizzes = [];
let currentResponseFilter = null;

// Load data from localStorage
function loadDashboardData() {
    const storedQuizzes = localStorage.getItem('biotech_created_quizzes');
    if (storedQuizzes) {
        createdQuizzes = JSON.parse(storedQuizzes);
        updateQuizzesList();
        updateDashboardStats();
    }
}

// Update dashboard overview stats
function updateDashboardStats() {
    document.getElementById('totalQuizzes').innerText = createdQuizzes.length;
    document.getElementById('activeQuizzes').innerText = createdQuizzes.length; // Simplified

    // Mock attributes for demo
    const mockAttempts = createdQuizzes.reduce((acc, q) => acc + (q.attempts || 0), 0);
    document.getElementById('totalAttempts').innerText = mockAttempts;
}

// Quiz Creation State
let quizQuestions = [];

// Add a new question block



function addQuestion() {
    const container = document.getElementById('questionsContainer');
    const questionId = Date.now().toString();
    const qNumber = container.children.length + 1;

    const card = document.createElement("div");
    card.className = "question-card forms-question-card";
    card.id = `question_${questionId}`;

    card.innerHTML = `
        <div class="question-header">
            <span>Question ${qNumber}</span>
            <span style="cursor:pointer;color:red;font-size:18px"
                  onclick="removeQuestion('${questionId}')">🗑</span>
        </div>

        <input type="text" placeholder="Enter your question" class="question-text">

        <div class="answers">
            <label>Answers (select the correct one)</label>

            <div class="answer-row">
                <input type="radio" name="correct_${questionId}" class="correct-radio" value="A" checked>
                <input type="text" placeholder="Enter answer" class="option-a">
            </div>

            <div class="answer-row">
                <input type="radio" name="correct_${questionId}" class="correct-radio" value="B">
                <input type="text" placeholder="Enter answer" class="option-b">
            </div>

            <button class="btn-outline" onclick="addAnswer(this, '${questionId}')">
                + Add Answer
            </button>
        </div>
    `;

    container.appendChild(card);
    reindexQuestions();
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function reindexQuestions() {
    const container = document.getElementById('questionsContainer');
    const questions = container.children;
    for (let i = 0; i < questions.length; i++) {
        const header = questions[i].querySelector('.question-header span');
        if (header) {
            header.innerText = `Question ${i + 1}`;
        }
    }
}

function addAnswer(button, questionId) {
    const answersContainer = button.parentNode;
    const rows = answersContainer.querySelectorAll('.answer-row');
    const rowCount = rows.length;

    if (rowCount >= 6) {
        alert("Maximum 6 options allowed");
        return;
    }

    const opt = String.fromCharCode(65 + rowCount).toLowerCase();
    const row = document.createElement("div");
    row.className = "answer-row";
    row.innerHTML = `
        <input type="radio" name="correct_${questionId}" class="correct-radio" value="${opt.toUpperCase()}">
        <input type="text" placeholder="Enter answer" class="option-${opt}">
    `;
    button.parentNode.insertBefore(row, button);
}

async function createQuizHandler() {
    const titleInput = document.getElementById("quizTitle");
    const container = document.getElementById('questionsContainer');
    const createBtn = document.getElementById("createQuizBtn");
    const btnText = document.getElementById("createBtnText");
    const btnSpinner = document.getElementById("createBtnSpinner");

    const questionBlocks = container.querySelectorAll('.forms-question-card');

    if (!titleInput.value.trim()) {
        alert("⚠️ Please enter a quiz title");
        titleInput.focus();
        return;
    }

    if (questionBlocks.length === 0) {
        alert("⚠️ Please add at least one question");
        return;
    }

    const questions = [];
    let isValid = true;

    questionBlocks.forEach(block => {
        const text = block.querySelector('.question-text').value.trim();
        const options = {};
        const optionInputs = block.querySelectorAll('.answer-row input[type="text"]');

        optionInputs.forEach((input, index) => {
            const letter = String.fromCharCode(65 + index);
            options[letter] = input.value.trim();
        });

        const correctRadio = block.querySelector('.correct-radio:checked');
        const correct = correctRadio ? [correctRadio.value] : [];

        if (!text || Object.values(options).some(v => !v) || correct.length === 0) {
            isValid = false;
        }

        questions.push({
            text,
            options,
            correct,
            type: 'multiple_choice'
        });
    });

    if (!isValid) {
        alert("⚠️ Please fill in all questions and options");
        return;
    }

    createBtn.disabled = true;
    if (btnText) btnText.style.display = "none";
    if (btnSpinner) btnSpinner.style.display = "inline-block";

    await new Promise(resolve => setTimeout(resolve, 800));

    const quizClassInput = document.getElementById("quizClass");
    const quizClass = quizClassInput ? quizClassInput.value : "General";

    const quizCode = String(Math.floor(100000 + Math.random() * 900000));

    const quizEntry = {
        id: Date.now().toString(),
        code: quizCode,
        title: titleInput.value.trim(),
        class: quizClass,
        questions: questions,
        createdAt: new Date().toISOString(),
        attempts: 0
    };

    const allQuizzes = JSON.parse(localStorage.getItem('biotech_created_quizzes') || '[]');
    allQuizzes.unshift(quizEntry);
    localStorage.setItem('biotech_created_quizzes', JSON.stringify(allQuizzes));

    alert(`Success! Quiz created. Code: ${quizCode}`);

    createBtn.disabled = false;
    if (btnText) btnText.style.display = "inline";
    if (btnSpinner) btnSpinner.style.display = "none";

    navigateTo('quizzes');
}
function updateQuizzesList() {
    const listContainer = document.getElementById('quizzesList');

    if (createdQuizzes.length === 0) {
        listContainer.innerHTML = '<div class="info">📝 Your created quizzes will appear here.</div>';
        return;
    }

    listContainer.innerHTML = createdQuizzes.map(quiz => `
        <div class="history-item" onclick="viewQuizResponses('${quiz.code}')" style="cursor: pointer;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div class="history-question">${escapeHtml(quiz.title)}</div>
                    <div class="history-meta">
                        Code: <strong>${quiz.code}</strong> • Class ${quiz.class} • ${new Date(quiz.createdAt).toLocaleDateString()}
                    </div>
                </div>
                <button onclick="event.stopPropagation(); copyToClipboard('${quiz.code}')" class="btn-secondary" style="padding: 0.25rem 0.75rem; font-size: 0.75rem;">
                    Copy Code
                </button>
            </div>
        </div>
    `).join('');
}

// Search functionality
function searchQuizzes() {
    const query = document.getElementById('quizSearch').value.toLowerCase();
    const listContainer = document.getElementById('quizzesList');

    if (!query) {
        updateQuizzesList();
        return;
    }

    const filtered = createdQuizzes.filter(q =>
        q.title.toLowerCase().includes(query) ||
        q.code.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        listContainer.innerHTML = '<div class="info">No matching quizzes found.</div>';
        return;
    }

    listContainer.innerHTML = filtered.map(quiz => `
        <div class="history-item" onclick="viewQuizResponses('${quiz.code}')" style="cursor: pointer;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div class="history-question">${escapeHtml(quiz.title)}</div>
                    <div class="history-meta">
                        Code: <strong>${quiz.code}</strong> • Class ${quiz.class} • ${new Date(quiz.createdAt).toLocaleDateString()}
                    </div>
                </div>
                <button onclick="event.stopPropagation(); copyToClipboard('${quiz.code}')" class="btn-secondary" style="padding: 0.25rem 0.75rem; font-size: 0.75rem;">
                    Copy Code
                </button>
            </div>
        </div>
    `).join('');
}

// Reset the quiz creation form

function resetQuizForm() {
    const title = document.getElementById('quizTitle');
    if (title) title.value = '';

    const container = document.getElementById('questionsContainer');
    if (container) container.innerHTML = '';

    const success = document.getElementById('quizSuccessCard');
    if (success) success.style.display = 'none';

    const form = document.getElementById('quizCreateForm');
    if (form) form.style.display = 'block';

    addQuestion();
}


// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Code copied: ' + text);
    }).catch(err => {
        console.error('Failed to copy: ', err);
    });
}

function copyQuizCode() {
    const code = document.getElementById('generatedQuizCode').innerText;
    copyToClipboard(code);
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();

    // Initial question
    if (document.getElementById('questionsContainer')) {
        addQuestion();
    }
});

// Switch Form Tabs (Questions, Responses, Settings)
function switchFormTab(tabName) {
    // Stepper Sync
    document.querySelectorAll('.prof-step').forEach(step => {
        step.classList.remove('active', 'completed');
        const circle = step.querySelector('.step-circle');
        if (circle) circle.innerHTML = circle.parentElement.id === 'step-info' ? '1' : circle.parentElement.id === 'step-question' ? '2' : '3';
    });

    if (tabName === 'questions') {
        const stepInfo = document.getElementById('step-info');
        if (stepInfo) {
            stepInfo.classList.add('completed');
            stepInfo.querySelector('.step-circle').innerHTML = '✓';
        }
        const stepQuestion = document.getElementById('step-question');
        if (stepQuestion) stepQuestion.classList.add('active');

        const detailsCard = document.getElementById('quizDetailsCard');
        if (detailsCard) detailsCard.style.display = 'none';

        const headerInfo = document.getElementById('quizHeaderInfo');
        if (headerInfo) headerInfo.style.display = 'block';
    } else if (tabName === 'settings') {
        const stepInfo = document.getElementById('step-info');
        if (stepInfo) {
            stepInfo.classList.add('completed');
            stepInfo.querySelector('.step-circle').innerHTML = '✓';
        }
        const stepQuestion = document.getElementById('step-question');
        if (stepQuestion) {
            stepQuestion.classList.add('completed');
            stepQuestion.querySelector('.step-circle').innerHTML = '✓';
        }
        const stepSettings = document.getElementById('step-settings');
        if (stepSettings) stepSettings.classList.add('active');

        const detailsCard = document.getElementById('quizDetailsCard');
        if (detailsCard) detailsCard.style.display = 'none';

        const headerInfo = document.getElementById('quizHeaderInfo');
        if (headerInfo) headerInfo.style.display = 'none';
    } else if (tabName === 'info') { // New case for Quiz Info
        const stepInfo = document.getElementById('step-info');
        if (stepInfo) stepInfo.classList.add('active');

        const detailsCard = document.getElementById('quizDetailsCard');
        if (detailsCard) detailsCard.style.display = 'block';

        const headerInfo = document.getElementById('quizHeaderInfo');
        if (headerInfo) headerInfo.style.display = 'none';
    }

    // Hide all views
    document.querySelectorAll('.forms-view').forEach(view => {
        view.style.display = 'none';
        view.classList.remove('active');
    });

    // Show selected view
    const selectedView = document.getElementById(`forms-view-${tabName === 'info' ? 'questions' : tabName}`);
    if (selectedView) {
        selectedView.style.display = 'block';
        selectedView.classList.add('active');
    }

    // Trigger data updates for specific tabs
    if (tabName === 'responses') {
        updateResponsesList();
    }
}

// Update the list of responses (Student Results)
function updateResponsesList() {
    const container = document.getElementById('responses-container');
    if (!container) return;

    let responses = JSON.parse(localStorage.getItem('biotech_quiz_responses') || '[]');

    // Sort responses by date (most recent first)
    responses.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

    // Apply filter if set
    if (currentResponseFilter) {
        responses = responses.filter(r => r.quizCode === currentResponseFilter);
    }

    if (responses.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px;">
                <h2 style="font-size: 1.5rem; margin-bottom: 10px;">0 responses ${currentResponseFilter ? 'for code ' + currentResponseFilter : ''}</h2>
                <p style="color: #5f6368; margin-bottom: 20px;">Waiting for students to attempt the quiz...</p>
                ${currentResponseFilter ? '<button onclick="clearResponseFilter()" class="btn-outline" style="margin: 0 auto;">View All Responses</button>' : ''}
            </div>
        `;
        return;
    }

    let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 15px; border-bottom: 1px solid #eee;">
            <h2 style="margin: 0; font-size: 1.5rem;">${responses.length} responses ${currentResponseFilter ? 'for ' + currentResponseFilter : ''}</h2>
            ${currentResponseFilter ? '<button onclick="clearResponseFilter()" class="btn-outline">Clear Filter</button>' : ''}
        </div>
        <div class="responses-list">
    `;

    responses.forEach(res => {
        const scorePct = Math.round((res.score / res.total) * 100);
        html += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 20px; border: 1px solid #eee; border-radius: 14px; margin-bottom: 15px; background: #fff;">
                <div>
                    <div style="font-weight: 700; font-size: 1.1rem; color: #000;">Student ${res.studentId || 'Anonymous'}</div>
                    <div style="font-size: 0.9rem; color: #5f6368; margin-top: 4px;">Quiz: ${res.quizTitle} • Code: ${res.quizCode}</div>
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 1.4rem; font-weight: 800; color: ${scorePct >= 50 ? '#2e7d32' : '#d32f2f'}">${res.score}/${res.total}</div>
                    <div style="font-size: 0.8rem; color: #9aa0a6;">${new Date(res.submittedAt).toLocaleString()}</div>
                </div>
            </div>
        `;
    });

    html += `</div>`;
    container.innerHTML = html;
}

function viewQuizResponses(quizCode) {
    console.log("Filtering responses for quiz:", quizCode);
    currentResponseFilter = quizCode;
    navigateTo('responses');
    updateResponsesList();
}

function clearResponseFilter() {
    currentResponseFilter = null;
    updateResponsesList();
}

function removeQuestion(id) {
    const card = document.getElementById(`question_${id}`);
    if (card) {
        card.remove();
        reindexQuestions();
    }
}

function activateCard(id) {
    const cards = document.querySelectorAll('.forms-question-card');
    cards.forEach(card => card.classList.remove('active'));

    const card = document.getElementById(`question_${id}`);
    if (card) card.classList.add('active');
}

function changeQuestionType(type, id) {
    console.log(`Setting question ${id} to type: ${type}`);
    // Currently only multiple_choice is fully implemented in createQuizHandler
}

// Expose functions to global scope
window.addQuestion = addQuestion;
window.addAnswer = addAnswer;
window.removeQuestion = removeQuestion;
window.createQuizHandler = createQuizHandler;
window.resetQuizForm = resetQuizForm;
window.copyQuizCode = copyQuizCode;
window.searchQuizzes = searchQuizzes;
window.activateCard = activateCard;
window.switchFormTab = switchFormTab;
window.changeQuestionType = changeQuestionType;
window.updateResponsesList = updateResponsesList;
window.navigateTo = navigateTo;
window.toggleSidebar = toggleSidebar;
window.viewQuizResponses = viewQuizResponses;
window.clearResponseFilter = clearResponseFilter;
