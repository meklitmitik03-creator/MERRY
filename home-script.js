// ==========================================================================
// MERRY HEALTH DASHBOARD - MAIN APPLICATION ENGINE (COMPLETE SINGLE ARCHITECTURE)
// ==========================================================================

// Global state tracking modules
let customMedicineReminders = [];
let customWalkAlarms = [];
let applicationTodoList = [];
let notificationEngineCounter = 2;

// Audio contexts and runtime interval loops
let audioContextInstance = null;
let relaxationSoundElement = null;
let meditationSoundLoopId = null;
let meditationSessionTimerId = null;
let stretchingTimerIntervalId = null;
let breathingGuideIntervalId = null;

// Game State Engine
let activeGameType = null;
let activeGameScore = 0;
let activeGameLevel = 1;
let gameSandboxIntervalId = null;
let memorySelectedCards = [];

// ==========================================================================
// INITIALIZATION ON SYSTEM BOOT
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    renderDailyMotivationQuote();
    buildMonthViewCalendarGrid();
    renderActiveTodoListBucket();
    renderMedicineScheduleContainer();
});

// Mock Data Generator
function renderDailyMotivationQuote() {
    const quotes = [
        "Your health is an investment, not an expense. Let's make today count! ✨",
        "Small, consistent progress leads to brilliant, lasting change. Take a deep breath! 🌅",
        "Self-care is how you take your power back. You are doing fantastic! 💙",
        "Believe you can and you are halfway there. Drink some fresh water today! 💧"
    ];
    const targetElement = document.getElementById('daily-motivation-quote');
    if (targetElement) {
        targetElement.innerText = `"${quotes[Math.floor(Math.random() * quotes.length)]}"`;
    }
}

// ==========================================================================
// CENTRALIZED MODAL CONTROLLER OVERLAYS
// ==========================================================================
function openMedicineManager() { document.getElementById('medicine-modal').classList.remove('hidden'); }
function closeMedicineManager() { document.getElementById('medicine-modal').classList.add('hidden'); }

function openRelaxationCenter() { document.getElementById('relaxation-modal').classList.remove('hidden'); }
function closeRelaxationCenter() { 
    document.getElementById('relaxation-modal').classList.add('hidden'); 
    // Clean up running tasks if modal shuts
    if (breathingGuideIntervalId) toggleBreathingGuide();
}

function openExerciseTracker() { document.getElementById('exercise-modal').classList.remove('hidden'); }
function closeExerciseTracker() { document.getElementById('exercise-modal').classList.add('hidden'); }

function openMoodTracker() { document.getElementById('mood-modal').classList.remove('hidden'); }
function closeMoodTracker() { document.getElementById('mood-modal').classList.add('hidden'); }

function openScheduleCompanion() { document.getElementById('schedule-modal').classList.remove('hidden'); }
function closeScheduleCompanion() { document.getElementById('schedule-modal').classList.add('hidden'); }

function openGamesZone() { document.getElementById('games-modal').classList.remove('hidden'); }
function closeGamesZone() { 
    exitToGamesMenu();
    document.getElementById('games-modal').classList.add('hidden'); 
}

function toggleSettings() { document.getElementById('settings-modal').classList.toggle('hidden'); }

function toggleNotifications(event) {
    if(event) event.stopPropagation();
    document.getElementById('notification-dropdown').classList.toggle('hidden');
}

function clearNotifications() {
    const list = document.getElementById('notification-dropdown');
    const badge = document.getElementById('notif-badge');
    if(list) list.innerHTML = `<div class="dropdown-header"><h4>Notifications</h4><button onclick="clearNotifications()">Clear</button></div><div class="dropdown-item" style="color:#64748b;">No new alerts</div>`;
    if(badge) { badge.innerText = "0"; badge.style.display = "none"; }
}

// Close dropdown if clicked outside
window.onclick = function() {
    document.getElementById('notification-dropdown').classList.add('hidden');
};

// ==========================================================================
// SYSTEM PROFILE CONFIGURATIONS & THEMES
// ==========================================================================
function applyDarkMode() {
    const isDark = document.getElementById('dark-mode-toggle').checked;
    const body = document.body;
    if(isDark) {
        body.style.backgroundColor = "#0f172a";
        body.style.color = "#f8fafc";
    } else {
        body.style.backgroundColor = "";
        body.style.color = "";
    }
    playSystemSynthesizerTone(523.25, "sine", 0.1);
}

// ==========================================================================
// MEDICINE MANAGEMENT MODULE & URGENT SCHEDULER
// ==========================================================================
function addNewMedicine() {
    const name = document.getElementById('med-name').value.trim();
    const type = document.getElementById('med-type').value;
    const dose = document.getElementById('med-dose').value.trim();
    const freq = document.getElementById('med-frequency').value;
    const time = document.getElementById('med-alarm-time').value;

    if(!name || !dose || !time) {
        alert("Please complete all medicine inputs!");
        return;
    }

    const medObject = { id: Date.now(), name, type, dose, freq, time };
    customMedicineReminders.push(medObject);
    
    // Clear Input UI Fields
    document.getElementById('med-name').value = "";
    document.getElementById('med-dose').value = "";
    document.getElementById('med-alarm-time').value = "";

    renderMedicineScheduleContainer();
    setupActiveMedicineSystemDaemon(medObject);
}

function renderMedicineScheduleContainer() {
    const container = document.getElementById('active-med-list');
    if(!container) return;
    if(customMedicineReminders.length === 0) {
        container.innerHTML = `<p style="font-size:0.85rem; color:#64748b; text-align:center;">No scheduled alarms yet.</p>`;
        return;
    }

    container.innerHTML = customMedicineReminders.map(m => `
        <div style="background:#f1f5f9; padding:10px; border-radius:8px; display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; border-left:4px solid #a855f7;">
            <div>
                <strong style="color:#1e293b; font-size:0.9rem;">${m.type} ${m.name}</strong>
                <p style="margin:2px 0 0 0; font-size:0.75rem; color:#64748b;">${m.dose} • ${m.freq} at <span style="font-weight:bold; color:#a855f7;">${m.time}</span></p>
            </div>
            <button onclick="removeMedicineReminders(${m.id})" style="background:transparent; border:none; color:#ef4444; font-size:1.1rem; cursor:pointer;">&times;</button>
        </div>
    `).join('');
}

function removeMedicineReminders(id) {
    customMedicineReminders = customMedicineReminders.filter(m => m.id !== id);
    renderMedicineScheduleContainer();
}

function setupActiveMedicineSystemDaemon(med) {
    // Check loop simulating a cron-job alarm watch
    const alarmChecker = setInterval(() => {
        const now = new Date();
        const currentClock = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
        
        // Match with array element presence
        const stillExists = customMedicineReminders.some(m => m.id === med.id);
        if(!stillExists) {
            clearInterval(alarmChecker);
            return;
        }

        if(currentClock === med.time) {
            triggerUrgentAlarmDashboard(med);
            clearInterval(alarmChecker); // Fire once per target instance window trigger
        }
    }, 15000);
}

function triggerUrgentAlarmDashboard(med) {
    document.getElementById('alarm-med-name').innerText = `${med.type} ${med.name}`;
    document.getElementById('alarm-med-details').innerText = `Dosage Target: ${med.dose} (${med.freq})`;
    document.getElementById('alarm-med-time').innerText = `Scheduled Time: ${med.time}`;
    document.getElementById('alarm-alert-modal').classList.remove('hidden');
    
    // Play system emergency tone sound sequence
    let count = 0;
    const soundBurst = setInterval(() => {
        if(document.getElementById('alarm-alert-modal').classList.contains('hidden')) {
            clearInterval(soundBurst);
            return;
        }
        playSystemSynthesizerTone(880, "square", 0.3);
    }, 1000);
}

function dismissAlarm() {
    document.getElementById('alarm-alert-modal').classList.add('hidden');
    playSystemSynthesizerTone(523.25, "sine", 0.1);
}

function snoozeAlarm() {
    document.getElementById('alarm-alert-modal').classList.add('hidden');
    alert("Alarm snoozed for 5 minutes.");
}

// ==========================================================================
// EXERCISE TRACKER ENGINE & SPORT MATRIX STREAKS
// ==========================================================================
function addSteps() {
    const stepNode = document.getElementById('step-count');
    if(!stepNode) return;
    let currentSteps = parseInt(stepNode.innerText.replace(/,/g, ''));
    currentSteps += 500;
    stepNode.innerText = currentSteps.toLocaleString();
    playSystemSynthesizerTone(392, "sine", 0.08);
}

let stretchingTimerActive = false;
let stretchSecondsLeft = 120;
function toggleWorkoutTimer() {
    const btn = document.getElementById('workout-btn');
    const lbl = document.getElementById('workout-timer-label');
    
    if(stretchingTimerActive) {
        clearInterval(stretchingTimerIntervalId);
        stretchingTimerActive = false;
        btn.innerText = "Start Stretch";
        btn.style.backgroundColor = "#2563eb";
    } else {
        stretchingTimerActive = true;
        btn.innerText = "Pause Stretch";
        btn.style.backgroundColor = "#ef4444";
        
        stretchingTimerIntervalId = setInterval(() => {
            if(stretchSecondsLeft <= 0) {
                clearInterval(stretchingTimerIntervalId);
                stretchingTimerActive = false;
                lbl.innerText = "Time Remaining: 02:00";
                stretchSecondsLeft = 120;
                btn.innerText = "Start Stretch";
                btn.style.backgroundColor = "#2563eb";
                alert("Stretching session complete! Great job stretching those limbs!");
                return;
            }
            stretchSecondsLeft--;
            let mins = String(Math.floor(stretchSecondsLeft / 60)).padStart(2,'0');
            let secs = String(stretchSecondsLeft % 60).padStart(2,'0');
            lbl.innerText = `Time Remaining: ${mins}:${secs}`;
        }, 1000);
    }
}

function triggerSportAnimation(workoutName, emojiIcon) {
    const avatar = document.getElementById('avatar-sprite');
    const textDesc = document.getElementById('sport-instruction-text');
    if(avatar && textDesc) {
        avatar.innerText = emojiIcon;
        textDesc.innerText = `Active Routine: Performing ${workoutName}! Keep moving, feel the rhythm! 🔥`;
        playSystemSynthesizerTone(440, "sine", 0.1);
    }
}

function saveWalkingAlarmPipeline() {
    const timeVal = document.getElementById('walk-alarm-time').value;
    const checkboxes = document.querySelectorAll('.walk-day-select:checked');
    let selectedDays = [];
    checkboxes.forEach(cb => selectedDays.push(cb.value));

    if(selectedDays.length === 0) {
        alert("Please check at least one day box for your evening walk routine!");
        return;
    }

    customWalkAlarms.push({ id: Date.now(), time: timeVal, days: selectedDays });
    
    const outputBox = document.getElementById('walk-schedule-output');
    if(outputBox) {
        outputBox.innerHTML = customWalkAlarms.map(w => `
            <div style="background:#e0f2fe; color:#0369a1; padding:8px 12px; border-radius:8px; font-size:0.8rem; font-weight:600; display:flex; justify-content:between; align-items:center;">
                <span>🌆 Walk set at ${w.time} on (${w.days.join(', ')})</span>
            </div>
        `).join('');
    }
    playSystemSynthesizerTone(329.63, "sine", 0.15);
}

// ==========================================================================
// DEEP RELAXATION ENGINE & MINDFUL MEDITATION MATRIX
// ==========================================================================
let breathingStateActive = false;
let breathingCounterPhase = 0; // 0: In, 1: Hold, 2: Out
function toggleBreathingGuide() {
    const btn = document.getElementById('breath-btn');
    const bubble = document.getElementById('breathing-bubble');
    const txt = document.getElementById('breath-text');

    if(breathingStateActive) {
        clearInterval(breathingGuideIntervalId);
        breathingStateActive = false;
        btn.innerText = "Start Breathing Exercise";
        txt.innerText = "Ready to calm down?";
        if(bubble) { bubble.style.transform = "scale(1)"; bubble.style.background = "#22c55e"; }
    } else {
        breathingStateActive = true;
        btn.innerText = "Stop Breathing Exercise";
        
        breathingGuideIntervalId = setInterval(() => {
            if(breathingCounterPhase === 0) {
                txt.innerText = "🌬️ Breathe In Deeply...";
                if(bubble) { bubble.style.transform = "scale(1.6)"; bubble.style.background = "#3b82f6"; }
                playSystemSynthesizerTone(261.63, "sine", 0.5);
                breathingCounterPhase = 1;
            } else if(breathingCounterPhase === 1) {
                txt.innerText = "🛑 Hold that breath...";
                breathingCounterPhase = 2;
            } else {
                txt.innerText = "💨 Exhale slowly out...";
                if(bubble) { bubble.style.transform = "scale(1)"; bubble.style.background = "#22c55e"; }
                playSystemSynthesizerTone(196.00, "sine", 0.5);
                breathingCounterPhase = 0;
            }
        }, 4000);
    }
}

function updateRelaxationSound() {
    if(relaxationSoundElement) {
        alert("Soundscape updated! Toggle playback controls to experience the audio track change.");
    }
}

let dynamicSoundActiveState = false;
function toggleRelaxationSound() {
    const btn = document.getElementById('relax-sound-btn');
    dynamicSoundActiveState = !dynamicSoundActiveState;
    if(dynamicSoundActiveState) {
        btn.innerText = "Stop Audio Playback";
        btn.style.background = "#ef4444";
        alert("Playing generated algorithmic ambient soundscape relaxation tone track!");
    } else {
        btn.innerText = "Play Ambient Sound";
        btn.style.background = "";
    }
}

let meditationActive = false;
function toggleMeditationSession() {
    meditationActive = !meditationActive;
    const btn = document.getElementById('btn-meditation-toggle');
    const status = document.getElementById('lbl-meditation-status');
    const track = document.getElementById('meditation-sound-track').value;
    const duration = parseInt(document.getElementById('meditation-duration').value);

    if(meditationActive) {
        btn.innerText = "Stop Session";
        btn.style.backgroundColor = "#ef4444";
        status.innerText = `Deep wellness session active. Focusing your mind for ${duration} Min...`;
        
        meditationSoundLoopId = setInterval(() => {
            if(!meditationActive) return;
            if(track === "ocean") playSystemSynthesizerTone(110, "sine", 1.5);
            else if(track === "forest") playSystemSynthesizerTone(480, "triangle", 0.3);
            else playSystemSynthesizerTone(220, "sine", 2.2);
        }, 3000);

        meditationSessionTimerId = setTimeout(() => {
            status.innerText = "🧘 Meditation complete! Your mind is perfectly centered.";
            toggleMeditationSession();
        }, duration * 60 * 1000);
    } else {
        clearInterval(meditationSoundLoopId);
        clearTimeout(meditationSessionTimerId);
        btn.innerText = "Begin Meditation";
        btn.style.backgroundColor = "#10b981";
        status.innerText = "Mindful frequency engine offline.";
    }
}

// ==========================================================================
// CORE SCHEDULE HANDLER: WATER, TIMELINE TO-DOS & CALENDAR MATRIX
// ==========================================================================
function logWaterSip() {
    playSystemSynthesizerTone(587.33, "sine", 0.12);
    alert("Refreshing hydration sip logged! Keep your water goal active today.");
}

function logMood(moodLabel, moodEmoji) {
    const statusBox = document.getElementById('current-mood-text');
    if(statusBox) {
        statusBox.innerHTML = `Checked-in Level: <span style="font-size:1.2rem;">${moodEmoji}</span> <strong>${moodLabel}</strong> at ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    }
    playSystemSynthesizerTone(493.88, "sine", 0.1);
}

function buildMonthViewCalendarGrid() {
    const wrapper = document.getElementById('calendar-grid-wrapper');
    if(!wrapper) return;
    
    // Inject 31 interactive blocks for month tracking metrics
    for(let i = 1; i <= 31; i++) {
        const cell = document.createElement('div');
        cell.style.padding = "10px 2px";
        cell.style.background = "#ffffff";
        cell.style.borderRadius = "6px";
        cell.style.cursor = "pointer";
        cell.style.color = "#334155";
        cell.style.border = "1px solid #e2e8f0";
        cell.innerText = i;
        cell.onclick = () => {
            let note = prompt(`Enter custom clinical reminder or wellness highlight text for Day ${i}:`);
            if(note) {
                cell.style.background = "#3b82f6";
                cell.style.color = "#ffffff";
                cell.title = note;
                alert(`Saved under Day ${i}: "${note}"`);
            }
        };
        wrapper.appendChild(cell);
    }
}

function addNewTodoItem() {
    const textInput = document.getElementById('todo-input-text');
    const priority = document.getElementById('todo-time-context').value;
    
    if(!textInput || !textInput.value.trim()) return;

    applicationTodoList.push({
        id: Date.now(),
        text: textInput.value.trim(),
        context: priority
    });

    textInput.value = "";
    renderActiveTodoListBucket();
}

function renderActiveTodoListBucket() {
    const bucket = document.getElementById('todo-list-render-bucket');
    if(!bucket) return;

    if(applicationTodoList.length === 0) {
        bucket.innerHTML = `<p style="font-size:0.8rem; color:#94a3b8; text-align:center;">No agenda details pinned yet.</p>`;
        return;
    }

    bucket.innerHTML = applicationTodoList.map(t => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; padding:8px 12px; border-radius:8px; border-left:4px solid ${t.context === 'upcoming' ? '#eab308':'#22c55e'};">
            <span style="font-size:0.8rem; font-weight:500; color:#334155;">${t.text} [${t.context.toUpperCase()}]</span>
            <button onclick="deleteTodoNode(${t.id})" style="background:transparent; border:none; color:#ef4444; font-weight:bold; cursor:pointer;">&times;</button>
        </div>
    `).join('');
}

function deleteTodoNode(id) {
    applicationTodoList = applicationTodoList.filter(t => t.id !== id);
    renderActiveTodoListBucket();
}

// ==========================================================================
// MERRY ARCADE INTERACTIVE PLATFORM (5 RECREATIONAL WORKOUT GAME SCHEMES)
// ==========================================================================
function launchGame(gameKey) {
    activeGameType = gameKey;
    activeGameScore = 0;
    activeGameLevel = 1;
    
    document.getElementById('games-menu-list').classList.add('hidden');
    document.getElementById('active-game-viewport').classList.remove('hidden');
    
    document.getElementById('game-level-indicator').innerText = `Level ${activeGameLevel} / 50`;
    document.getElementById('active-game-score').innerText = `Score: ${activeGameScore}`;
    
    bootSpecificGameSandboxStage();
}

function exitToGamesMenu() {
    clearInterval(gameSandboxIntervalId);
    activeGameType = null;
    document.getElementById('active-game-viewport').classList.add('hidden');
    document.getElementById('games-menu-list').classList.remove('hidden');
    document.getElementById('game-sandbox-stage').innerHTML = "";
}

function bootSpecificGameSandboxStage() {
    const stage = document.getElementById('game-sandbox-stage');
    stage.innerHTML = "";
    clearInterval(gameSandboxIntervalId);
    
    if (activeGameType === 'memory') {
        document.getElementById('active-game-title').innerText = "🧠 Memory Token Matcher";
        // Simple pairs array logic base setup
        let tokens = ['🥗','🥦','🍎','💧','🧘','🏃‍♂️'];
        let subset = tokens.slice(0, Math.min(3 + Math.floor(activeGameLevel/10), tokens.length));
        let boardPool = [...subset, ...subset].sort(() => Math.random() - 0.5);
        
        stage.style.display = "grid";
        stage.style.gridTemplateColumns = "repeat(4, 1fr)";
        stage.style.gap = "8px";
        
        memorySelectedCards = [];
        boardPool.forEach((t, index) => {
            const card = document.createElement('div');
            card.style.height = "55px";
            card.style.background = "#3b82f6";
            card.style.borderRadius = "6px";
            card.style.display = "flex";
            card.style.alignItems = "center";
            card.style.justifyContent = "center";
            card.style.fontSize = "1.5rem";
            card.style.cursor = "pointer";
            card.innerText = "❓";
            card.dataset.token = t;
            
            card.onclick = () => {
                if(card.innerText !== "❓" || memorySelectedCards.length >= 2) return;
                card.innerText = card.dataset.token;
                card.style.background = "#ffffff";
                memorySelectedCards.push(card);
                
                if(memorySelectedCards.length === 2) {
                    setTimeout(() => {
                        if(memorySelectedCards[0].dataset.token === memorySelectedCards[1].dataset.token) {
                            memorySelectedCards[0].style.visibility = "hidden";
                            memorySelectedCards[1].style.visibility = "hidden";
                            activeGameScore += 20;
                            playSystemSynthesizerTone(659.25, "sine", 0.1);
                            
                            // Check if clear to promote tier levels
                            const visibleRemaining = Array.from(stage.children).filter(c => c.style.visibility !== "hidden");
                            if(visibleRemaining.length === 0) {
                                upgradeGameDifficultyTier();
                            }
                        } else {
                            memorySelectedCards[0].innerText = "❓";
                            memorySelectedCards[0].style.background = "#3b82f6";
                            memorySelectedCards[1].innerText = "❓";
                            memorySelectedCards[1].style.background = "#3b82f6";
                            playSystemSynthesizerTone(150, "sawtooth", 0.15);
                        }
                        memorySelectedCards = [];
                        document.getElementById('active-game-score').innerText = `Score: ${activeGameScore}`;
                    }, 600);
                }
            };
            stage.appendChild(card);
        });
        
    } else if (activeGameType === 'breathing') {
        document.getElementById('active-game-title').innerText = "🎈 Target Balloon Popper";
        stage.style.display = "block";
        stage.style.position = "relative";
        stage.style.height = "180px";
        stage.style.background = "#f1f5f9";
        stage.style.borderRadius = "12px";
        stage.style.overflow = "hidden";
        
        function spawnTargetBalloon() {
            stage.innerHTML = "";
            const target = document.createElement('div');
            target.innerText = "🎈";
            target.style.fontSize = "2.5rem";
            target.style.position = "absolute";
            target.style.cursor = "pointer";
            target.style.left = `${Math.random() * 80 + 5}%`;
            target.style.top = `${Math.random() * 60 + 10}%`;
            
            let clicked = false;
            target.onclick = () => {
                clicked = true;
                activeGameScore += 10;
                document.getElementById('active-game-score').innerText = `Score: ${activeGameScore}`;
                playSystemSynthesizerTone(800, "sine", 0.05);
                upgradeGameDifficultyTier();
            };
            stage.appendChild(target);
        }
        spawnTargetBalloon();
        
    } else if (activeGameType === 'focus') {
        document.getElementById('active-game-title').innerText = "🔢 Math Focus Sharpener";
        stage.style.display = "flex";
        stage.style.flexDirection = "column";
        stage.style.alignItems = "center";
        stage.style.gap = "10px";
        
        let valA = Math.floor(Math.random() * (10 + activeGameLevel));
        let valB = Math.floor(Math.random() * 10);
        let correctResult = valA + valB;
        
        const questionText = document.createElement('h3');
        questionText.innerText = `Compute: ${valA} + ${valB} = ?`;
        stage.appendChild(questionText);
        
        const answerInput = document.createElement('input');
        answerInput.type = "number";
        answerInput.style.padding = "6px";
        answerInput.style.width = "80px";
        answerInput.style.textAlign = "center";
        stage.appendChild(answerInput);
        
        const submitBtn = document.createElement('button');
        submitBtn.className = "play-small-btn";
        submitBtn.innerText = "Verify";
        submitBtn.onclick = () => {
            if(parseInt(answerInput.value) === correctResult) {
                activeGameScore += 15;
                document.getElementById('active-game-score').innerText = `Score: ${activeGameScore}`;
                playSystemSynthesizerTone(587.33, "sine", 0.08);
                upgradeGameDifficultyTier();
            } else {
                alert("Incorrect entry! Recalculate focus matrix.");
                playSystemSynthesizerTone(130, "triangle", 0.2);
            }
        };
        stage.appendChild(submitBtn);
        
    } else if (activeGameType === 'reflex') {
        document.getElementById('active-game-title').innerText = "⚡ Reflex Tap Engine";
        stage.style.display = "flex";
        stage.style.justifyContent = "center";
        stage.style.alignItems = "center";
        stage.style.height = "140px";
        
        const clickerBtn = document.createElement('button');
        clickerBtn.innerText = "Wait for Trigger...";
        clickerBtn.style.padding = "15px 30px";
        clickerBtn.style.background = "#94a3b8";
        clickerBtn.style.color = "#ffffff";
        clickerBtn.style.border = "none";
        clickerBtn.style.borderRadius = "8px";
        clickerBtn.style.fontWeight = "bold";
        
        let triggerFired = false;
        stage.appendChild(clickerBtn);
        
        setTimeout(() => {
            triggerFired = true;
            clickerBtn.innerText = "TAP QUICKLY! ⚡";
            clickerBtn.style.background = "#22c55e";
            clickerBtn.onclick = () => {
                if(triggerFired) {
                    activeGameScore += 25;
                    document.getElementById('active-game-score').innerText = `Score: ${activeGameScore}`;
                    playSystemSynthesizerTone(783.99, "sine", 0.07);
                    upgradeGameDifficultyTier();
                }
            };
        }, 1000 + Math.random() * 2000);
        
    } else if (activeGameType === 'wordle') {
        document.getElementById('active-game-title').innerText = "📝 Wellness Word Guesser";
        stage.style.display = "flex";
        stage.style.flexDirection = "column";
        stage.style.alignItems = "center";
        stage.style.gap = "8px";
        
        let pool = ["calm", "walk", "diet", "heal", "mind", "care", "rest"];
        let targetWord = pool[Math.floor(Math.random() * pool.length)];
        
        const hint = document.createElement('p');
        hint.innerText = `Hint Clue: 4 Characters. Unscramble entry matrix parameters.`;
        hint.style.fontSize = "0.75rem";
        hint.style.color = "#64748b";
        stage.appendChild(hint);
        
        const wordInput = document.createElement('input');
        wordInput.maxLength = 4;
        wordInput.style.padding = "5px";
        wordInput.style.textAlign = "center";
        wordInput.style.textTransform = "uppercase";
        stage.appendChild(wordInput);
        
        const checkBtn = document.createElement('button');
        checkBtn.className = "play-small-btn";
        checkBtn.innerText = "Submit Word Guess";
        checkBtn.onclick = () => {
            if(wordInput.value.toLowerCase() === targetWord) {
                activeGameScore += 30;
                document.getElementById('active-game-score').innerText = `Score: ${activeGameScore}`;
                playSystemSynthesizerTone(698.46, "sine", 0.1);
                upgradeGameDifficultyTier();
            } else {
                alert(`Wrong guess entry! The hidden wellness word parameters was: "${targetWord}"`);
                bootSpecificGameSandboxStage();
            }
        };
        stage.appendChild(checkBtn);
    }
}

function upgradeGameDifficultyTier() {
    if(activeGameLevel < 50) {
        activeGameLevel++;
        document.getElementById('game-level-indicator').innerText = `Level ${activeGameLevel} / 50`;
        alert(`Excellent work! Advanced up to Level ${activeGameLevel}!`);
        bootSpecificGameSandboxStage();
    } else {
        alert("🎉 Sensational! You have completed the highest capability level 50 metrics!");
        exitToGamesMenu();
    }
}

// ==========================================================================
// FLOATING SMART AI EMBEDDED CONSOLE RESPONDER
// ==========================================================================
function toggleAiChat() {
    document.getElementById('ai-chat-box').classList.toggle('hidden');
}

function sendAiMessage() {
    const inputField = document.getElementById('ai-user-query-input');
    const messagesContainer = document.getElementById('ai-messages-bucket');
    
    if(!inputField || !inputField.value.trim()) return;
    
    const userMessageText = inputField.value.trim();
    
    // Append client markup node
    messagesContainer.innerHTML += `
        <div class="msg user-msg" style="text-align:right; margin: 8px 0; color: #475569; font-size:0.85rem;">
            <strong>You:</strong> ${userMessageText}
        </div>
    `;
    
    inputField.value = "";
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Simulate thinking delay cycle
    setTimeout(() => {
        messagesContainer.innerHTML += `
            <div class="msg ai-msg" style="color: #2563eb; background:#f0fdf4; padding:6px; border-radius:6px; margin: 8px 0; font-size:0.85rem; border-left:3px solid #2563eb;">
                <strong>Merry AI:</strong> Pinned your clinical health routine logs! Maintain tracking milestones properly.
            </div>
        `;
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        playSystemSynthesizerTone(523.25, "sine", 0.05);
    }, 600);
}

// ==========================================================================
// AUDIO LOGIC FREQUENCY SYNTHESIZER BEAT CORE
// ==========================================================================
function playSystemSynthesizerTone(frequency, type, duration) {
    try {
        const checkVibeNode = document.getElementById('settings-vib');
        if(checkVibeNode && !checkVibeNode.checked) return; // Silent if haptics toggled off

        if (!audioContextInstance) {
            audioContextInstance = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        let oscillator = audioContextInstance.createOscillator();
        let gainNode = audioContextInstance.createGain();
        
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, audioContextInstance.currentTime);
        
        gainNode.gain.setValueAtTime(0.1, audioContextInstance.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContextInstance.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContextInstance.destination);
        
        oscillator.start();
        oscillator.stop(audioContextInstance.currentTime + duration);
    } catch (error) {
        console.error("Audio Synthesizer Engine initialization deferred until user interaction event.", error);
    }
}
