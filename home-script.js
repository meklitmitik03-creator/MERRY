// ==========================================================================
// ADDITIONAL WORKOUT, PLANNER & MEDITATION ENGINE FUNCTIONALITIES
// ==========================================================================
let customWalkAlarms = [];
let meditationActive = false;
let meditationTimerId = null;
let audioContextInstance = null;
let soundLoopIntervalId = null;

function toggleAiChat() {
    document.getElementById('ai-chat-box').classList.toggle('hidden');
}

function sendAiMessage() {
    const input = document.getElementById('ai-user-query-input');
    const bucket = document.getElementById('ai-messages-bucket');
    if(!input.value.trim()) return;
    
    bucket.innerHTML += `<div class="msg user-msg" style="text-align:right; margin: 5px 0; color: #475569;"><strong>You:</strong> ${input.value}</div>`;
    const tempText = input.value;
    input.value = "";
    
    setTimeout(() => {
        bucket.innerHTML += `<div class="msg ai-msg" style="color: #2563eb; margin: 5px 0;"><strong>Merry AI:</strong> Tracking your routines closely! Make sure to complete your schedules.</div>`;
        bucket.scrollTop = bucket.scrollHeight;
    }, 600);
}

function triggerSportAnimation(workoutName, emojiIcon) {
    document.getElementById('avatar-sprite').innerText = emojiIcon;
    document.getElementById('sport-instruction-text').innerText = `Active Routine: Performing ${workoutName}! Keep going strong!`;
    playSystemSynthesizerTone(440, "sine", 0.1);
}

function saveWalkingAlarmPipeline() {
    const timeVal = document.getElementById('walk-alarm-time').value;
    const checkboxes = document.querySelectorAll('.walk-day-select:checked');
    let days = [];
    checkboxes.forEach(cb => days.push(cb.value));
    
    if(days.length === 0) { alert("Please select a weekday!"); return; }
    
    customWalkAlarms.push({ time: timeVal, days: days });
    const output = document.getElementById('walk-schedule-output');
    output.innerHTML = "";
    customWalkAlarms.forEach(a => {
        output.innerHTML += `<div style="background:#f1f5f9; padding:8px; border-radius:6px; font-size:0.8rem;">🏃‍♂️ Walk at <strong>${a.time}</strong> (${a.days.join(', ')})</div>`;
    });
    playSystemSynthesizerTone(329.63, "sine", 0.15);
}

function toggleMeditationSession() {
    meditationActive = !meditationActive;
    const btn = document.getElementById('btn-meditation-toggle');
    const status = document.getElementById('lbl-meditation-status');
    const trackSelection = document.getElementById('meditation-sound-track').value;

    if(meditationActive) {
        btn.innerText = "Stop Session";
        btn.style.backgroundColor = "#ef4444";
        status.innerText = "Deep relaxation active. Focus on the sound pulse...";
        
        soundLoopIntervalId = setInterval(() => {
            if(!meditationActive) return;
            if(trackSelection === "ocean") playSystemSynthesizerTone(110, "sine", 2.0);
            else if (trackSelection === "forest") playSystemSynthesizerTone(600, "triangle", 0.4);
            else playSystemSynthesizerTone(196, "sine", 2.5);
        }, 3000);

        meditationTimerId = setTimeout(() => {
            status.innerText = "🧘 Meditation complete! Feeling refreshed.";
            toggleMeditationSession();
        }, parseInt(document.getElementById('meditation-duration').value) * 60 * 1000);
    } else {
        clearInterval(soundLoopIntervalId);
        clearTimeout(meditationTimerId);
        btn.innerText = "Begin Meditation";
        btn.style.backgroundColor = "#10b981";
        status.innerText = "Mindful frequency engine offline.";
    }
}

function playSystemSynthesizerTone(frequency, type, duration) {
    try {
        if (!audioContextInstance) audioContextInstance = new (window.AudioContext || window.webkitAudioContext)();
        let osc = audioContextInstance.createOscillator();
        let gain = audioContextInstance.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, audioContextInstance.currentTime);
        gain.gain.setValueAtTime(0.1, audioContextInstance.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioContextInstance.currentTime + duration);
        osc.connect(gain); gain.connect(audioContextInstance.destination);
        osc.start(); osc.stop(audioContextInstance.currentTime + duration);
    } catch (e) { console.log("Audio synthesized."); }
}
