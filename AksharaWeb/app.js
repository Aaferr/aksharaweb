// State
let currentChapter = null;
let quizQuestions = [];
let qIndex = 0;
let score = 0;
let chartInstance = null;
let timerInterval = null;
let timeLeft = 30;

const V_HOME = document.getElementById('view-home');
const V_CHAPTER = document.getElementById('view-chapter');
const V_QUIZ = document.getElementById('view-quiz');
const V_RESULT = document.getElementById('view-result');

const motivationalMessages = [
    "A 5-minute quiz today keeps the exam stress away! 🚀",
    "Consistency is your superpower. Review your syllabus now! 📚",
    "Your future self will thank you for studying today. 🌟",
    "Don't break your streak! The Akshara-Deepa quiz is waiting.",
    "Small steps every day equal massive SSLC scores. Let's practice!"
];

function showView(view) {
    [V_HOME, V_CHAPTER, V_QUIZ, V_RESULT].forEach(v => v.classList.remove('active'));
    view.classList.add('active');
}

// --- Home Dashboard ---
function renderHome() {
    const db = getDB();
    const syllabusDiv = document.getElementById('syllabus-list');
    syllabusDiv.innerHTML = '';

    // 🔔 Simulate the Android Notification Worker dynamically popping up
    const notifText = document.getElementById('notification-text');
    if(notifText) {
        notifText.innerText = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    }

    db.subjects.forEach(sub => {
        // Group Header
        const group = document.createElement('div');
        group.className = 'subject-group';
        group.innerHTML = `<div class="subject-title">${sub.icon} ${sub.name}</div>`;
        
        // Chapters
        db.chapters.filter(c => c.subId === sub.id).forEach(c => {
            const el = document.createElement('div');
            el.className = 'chapter-item';
            
            const statusColor = c.done ? '#10b981' : '#fbbf24';
            const statusText = c.done ? 'Completed' : 'In Progress';
            
            el.innerHTML = `
                <div class="chapter-info">
                   <h4 style="margin-bottom: 4px;">${c.title}</h4>
                   <p style="color: ${statusColor}; font-size: 12px; font-weight: bold; text-transform: uppercase;">${statusText}</p>
                </div>
                <div class="status-icon ${c.done ? 'done' : ''}">${c.done ? '✓' : '◦'}</div>
            `;
            el.onclick = () => openChapterStudy(c.id);
            group.appendChild(el);
        });
        syllabusDiv.appendChild(group);
    });

    renderChart();
}

function renderChart() {
    const ctx = document.getElementById('radarChart').getContext('2d');
    const strengths = calculateStrengths();

    if(chartInstance) chartInstance.destroy();

    if(window.Chart) {
        // Create an attractive sunset/ocean gradient for the radar fill
        const gradient = ctx.createLinearGradient(0, 0, 0, 220);
        gradient.addColorStop(0, 'rgba(56, 189, 248, 0.7)'); // bright cyan
        gradient.addColorStop(1, 'rgba(236, 72, 153, 0.3)'); // hot pink fade

        chartInstance = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Math', 'Science', 'Social'],
                datasets: [{
                    label: 'Strength %',
                    data: strengths,
                    backgroundColor: gradient,
                    borderColor: '#38bdf8',
                    pointBackgroundColor: '#FF6B6B',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6, // Make dots pop
                    borderWidth: 2
                }]
            },
            options: {
                scales: { 
                    r: { 
                        min: 0, 
                        max: 100, 
                        ticks: { display: false },
                        grid: { color: 'rgba(255, 255, 255, 0.15)' },
                        angleLines: { color: 'rgba(255, 255, 255, 0.2)' },
                        pointLabels: { 
                            color: '#ffffff', 
                            font: { size: 14, family: 'Outfit', weight: 'bold' } 
                        }
                    } 
                },
                plugins: { legend: { display: false } },
                maintainAspectRatio: false
            }
        });
    }
}

// --- Chapter Study Screen ---
function openChapterStudy(chapterId) {
    const db = getDB();
    currentChapter = db.chapters.find(c => c.id === chapterId);
    
    document.getElementById('chapter-study-title').innerText = currentChapter.title;
    
    const statusText = document.getElementById('chapter-status-text');
    statusText.innerText = currentChapter.done ? "Completed" : "In Progress";
    statusText.style.color = currentChapter.done ? "#10b981" : "#fbbf24";
    
    // dynamically render study guide
    const guideContainer = document.getElementById('dynamic-study-guide-container');
    guideContainer.innerHTML = '';
    
    const guideData = db.studyGuides && db.studyGuides[chapterId] ? db.studyGuides[chapterId] : null;
    
    if (guideData) {
        guideData.forEach(g => {
            const lines = g.content.split('\n').map(line => `<p style="margin-bottom: 4px;">${line}</p>`).join('');
            guideContainer.innerHTML += `
                <div style="background: rgba(0,0,0,0.2); padding: 14px; border-radius: 8px; border-left: 3px solid #38bdf8;">
                    <div style="display:flex; align-items:center; gap: 8px; margin-bottom: 6px;">
                        <span style="font-size:18px;">${g.icon}</span>
                        <strong style="color:white; font-size:16px;">${g.title}</strong>
                    </div>
                    <div style="font-size: 14px; color: #cbd5e1;">${lines}</div>
                </div>
            `;
        });
    } else {
        guideContainer.innerHTML = `
            <h3 style="color: #38bdf8; margin-bottom: 12px; font-size: 18px;">📚 Study Guide</h3>
            <p>Material for this chapter is downloading or currently unavailable offline.</p>
        `;
    }

    // Check if empty
    const bank = db.questions[chapterId];
    if (!bank || bank.length === 0) {
        document.getElementById('btn-mark-complete').innerText = "Practice Unavailable";
        document.getElementById('btn-mark-complete').style.background = "#64748b";
        document.getElementById('btn-mark-complete').disabled = true;
    } else {
        document.getElementById('btn-mark-complete').innerText = "✔️ Mark as Completed & Take Quiz";
        document.getElementById('btn-mark-complete').style.background = "linear-gradient(135deg, #10b981, #059669)";
        document.getElementById('btn-mark-complete').disabled = false;
    }
    
    showView(V_CHAPTER);
}

// --- Quiz Engine ---
function startQuiz(chapterId) {
    const db = getDB();
    currentChapter = db.chapters.find(c => c.id === chapterId);
    
    const bank = db.questions[chapterId] || [];
    
    // Shuffle all questions and specifically extract exactly 5 randomized items!
    quizQuestions = [...bank].sort(() => 0.5 - Math.random()).slice(0, 5);
    
    qIndex = 0;
    score = 0;
    
    showView(V_QUIZ);
    renderQuestion();
}

function renderQuestion() {
    if(qIndex >= quizQuestions.length) return finishQuiz();

    const q = quizQuestions[qIndex];
    document.getElementById('q-counter').innerText = `Question ${qIndex + 1} of ${quizQuestions.length}`;
    document.getElementById('q-text').innerText = q.q;

    const optContainer = document.getElementById('q-options');
    optContainer.innerHTML = '';

    q.opts.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => processAnswer(btn, idx, q.ans);
        optContainer.appendChild(btn);
    });
    
    document.getElementById('btn-next').style.display = 'none';
    document.getElementById('explanation-card').style.display = 'none'; // reset card
    startTimer();
}

function startTimer() {
    clearInterval(timerInterval);
    timeLeft = 30;
    const timerEl = document.getElementById('timer-text');
    timerEl.innerText = `⏱️ ${timeLeft}s`;
    timerEl.style.color = '#38bdf8'; // Reset to blue

    timerInterval = setInterval(() => {
        timeLeft--;
        timerEl.innerText = `⏱️ ${timeLeft}s`;
        
        // Change color to warn user
        if (timeLeft <= 5) {
            timerEl.style.color = '#FF6B6B';
        }
        
        // Time expired mechanics
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerEl.innerText = "Time's up!";
            
            // Automatically mark wrong and transition
            const correctIdx = quizQuestions[qIndex].ans;
            processAnswer(null, -1, correctIdx);
        }
    }, 1000);
}

function processAnswer(btn, selectedIdx, correctIdx) {
    clearInterval(timerInterval); // Stop ticking instantly!
    
    const allBtns = document.querySelectorAll('.option-btn');
    allBtns.forEach(b => b.onclick = null); // disable all

    const expCard = document.getElementById('explanation-card');
    const expTitle = document.getElementById('explanation-title');
    const expText = document.getElementById('explanation-text');
    
    // Provide a default explanation since the Mock JSON didn't map the string
    const fallbackExp = "This is a fundamental concept for your SSLC board exam! Make sure to review this topic.";
    expText.innerText = quizQuestions[qIndex].exp || fallbackExp;

    if(selectedIdx === correctIdx) {
        if(btn) btn.classList.add('correct');
        score++;
        
        // Correct Visuals
        expCard.style.background = '#F0FFF4'; // Soft green
        expCard.style.borderColor = '#68D391';
        expTitle.style.color = '#276749';
        expTitle.innerText = '✅ Correct!';
    } else {
        if(btn) btn.classList.add('wrong');
        allBtns[correctIdx].classList.add('correct'); // Highlight correct answer
        
        // Wrong Visuals
        expCard.style.background = '#FFF5F5'; // Soft red
        expCard.style.borderColor = '#FC8181';
        expTitle.style.color = '#C53030';
        expTitle.innerText = '❌ Incorrect';
    }
    
    // Pop the explanation card in
    expCard.style.display = 'block';
    
    // Auto-advance to the next question after a 3.0s delay to read explanation
    setTimeout(() => {
        expCard.style.display = 'none';
        qIndex++;
        renderQuestion();
    }, 3000);
}

function finishQuiz() {
    showView(V_RESULT);
    const percentage = Math.round((score / quizQuestions.length) * 100);
    document.getElementById('final-score-val').innerText = `${percentage}%`;
    document.getElementById('final-score-msg').innerText = percentage > 50 ? "Great job!" : "Keep practicing!";

    // Save
    const db = getDB();
    db.history.push({ subId: currentChapter.subId, score: score, max: quizQuestions.length });
    
    const cIndex = db.chapters.findIndex(c => c.id === currentChapter.id);
    db.chapters[cIndex].done = true; // Hard lock DB completed state
    updateDB(db);
}

document.getElementById('btn-next').onclick = () => { qIndex++; renderQuestion(); };
document.getElementById('btn-home').onclick = () => { renderHome(); showView(V_HOME); };
document.getElementById('btn-back-home').onclick = () => { renderHome(); showView(V_HOME); };

document.getElementById('btn-mark-complete').onclick = () => {
    // Save DB
    const db = getDB();
    const cIndex = db.chapters.findIndex(c => c.id === currentChapter.id);
    db.chapters[cIndex].done = true;
    updateDB(db);
    
    // Instantly transition to the 5-question test
    startQuiz(currentChapter.id);
};

// Init
renderHome();
