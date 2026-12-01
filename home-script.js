// ==========================================================================
// CENTRAL DISTRIBUTED STATE ENGINE
// ==========================================================================
let currentLanguage = 'en';
let medicineSchedule = [];
let breathIntervalId = null;
let breathingActive = false;

// FITNESS ARCHITECTURE REGISTERS
let simulatedSteps = 0;
let customWalkAlarms = [];
let meditationActive = false;
let meditationTimerId = null;
let audioContextInstance = null;
let soundLoopIntervalId = null;

// ==========================================================================
// FULLY TRANSLATED FOUR-WAY INTERFACE MATRIX DICTIONARY
// ==========================================================================
const uiDictionary = {
    en: {
        appName: "Merry", appTagline: "Your Health, Our Priority", welcomeGreet: "Good Morning! 👋", welcomeSub: "Take care of yourself today.", welcomeMotivate: "You are important!", notifTitle: "Notifications", notifItem: "💊 Double check your morning prescription schedules!",
        menuMedTitle: "Medicine Reminder", menuMedDesc: "Set reminders and never miss a dose", menuRelaxTitle: "Relaxation Center", menuRelaxDesc: "Calm your mind, relax your body", menuGamesTitle: "Games Zone", menuGamesDesc: "Play 5 games with 50 levels each", menuAiTitle: "AI Health Assistant", menuAiDesc: "Chat with Merry AI about your health queries",
        popMedHeader: "Active Alarms Pipeline", btnSaveMed: "Save Alarm Tracker", popRelaxHeader: "Core Relaxation Space", popGamesHeader: "Arcade Zone", popGamesBody: "System game modules are running smoothly. Select level inside matrix panels!",
        popSettingsHeader: "Preference Configurations", lblLangSelect: "System Language", btnCloseSettings: "Close Preferences", breathReady: "Ready when you are!", breathIn: "Inhale Slowly... 🌬️", breathOut: "Exhale Slowly... 🍃", btnStartBreath: "Start Breathing Exercise", btnStopBreath: "Stop Exercise"
    },
    am: {
        appName: "መሪ", appTagline: "ለጤናዎ ልዩ ትከረት እንሰጣለን", welcomeGreet: "እንደምን አደሩ! 👋", welcomeSub: "ዛሬ እራስዎን በጥሩ ሁኔታ ይንከባከቡ።", welcomeMotivate: "እርስዎ ለእኛ ትልቅ ዋጋ አለዎት!", notifTitle: "ማሳወቂያዎች", notifItem: "💊 የጠዋት የመድኃኒት መርሃ ግብርዎን ደግመው ያረጋግጡ!",
        menuMedTitle: "የመድኃኒት ማስታወሻ", menuMedDesc: "ማስታወሻዎችን ያዘጋጁ እና አንድም መጠን አያምልጥዎ", menuRelaxTitle: "የማረፊያ ማዕከል", menuRelaxDesc: "አእምሮዎን ያረጋጉ፣ አካልዎን ያዝናኑ", menuGamesTitle: "የጨዋታዎች ክልል", menuGamesDesc: "እያንዳንዳቸው 50 ደረጃዎች ያሏቸው 5 ጨዋታዎችን ይጫወቱ", menuAiTitle: "የአይ መገናኛ ረዳት", menuAiDesc: "ስለ ጤናዎ ሁኔታ መሪ የአይ ረዳትን ያማክሩ",
        popMedHeader: "ንቁ የደወል መርሃ-ግብሮች", btnSaveMed: "ማስታወሻውን መዝግብ", popRelaxHeader: "የአዕምሮ ማረፊያ ቦታ", popGamesHeader: "የመዝናኛ አርኬድ", popGamesBody: "የስርዓቱ ጨዋታዎች በጥሩ ሁኔታ እየሰሩ ነው። ከውስጥ ደረጃ ይምረጡ!",
        popSettingsHeader: "የስርዓት ምርጫዎች ማዋቀሪያ", lblLangSelect: "የስርዓቱ ቋንቋ", btnCloseSettings: "ምርጫዎችን ዝጋ", breathReady: "በፈለጉበት ጊዜ መጀመር ይችላሉ!", breathIn: "በቀስታ ወደ ውስጥ ይተንፍሱ... 🌬️", breathOut: "በቀስታ ወደ ውጭ ይተንፍሱ... 🍃", btnStartBreath: "የመተንፈስ እንቅስቃሴ ጀምር", btnStopBreath: "አቁም"
    },
    om: {
        appName: "Merry", appTagline: "Fayyaan Keessan, Dhimma Keenya", welcomeGreet: "Ganamni Gaarii! 👋", welcomeSub: "Har'a of eeggannoodhaan of kunuunsa.", welcomeMotivate: "Ati nuif baay'ee barbaachisadha!", notifTitle: "Beeksisoota", notifItem: "💊 Sagantaa qoricha keessanii isa ganamaa lameen mirkaneessaa!",
        menuMedTitle: "Yaadachiisa Qorichaa", menuMedDesc: "Yaadachiisa tolchi, qoricha tokkollee hin dabarsin", menuRelaxTitle: "Wiirtuu Boqonnaa", menuRelaxDesc: "Sammuu kee tasgabbeessi, qaama kee booqonsi", menuGamesTitle: "Iddoo Taphaa", menuGamesDesc: "Taphoota 5 sadarkaa 50 qaban taphadhu", menuAiTitle: "Gargaara AI Fayyaa", menuAiDesc: "Waa'ee fayyaa keessanii Merry AI waliin haasa'aa",
        popMedHeader: "Siriidhaan Yaadachisoota Hojjatan", btnSaveMed: "Yaadachiisa Kaasi", popRelaxHeader: "Iddoo Boqonnaa Sammuu", popGamesHeader: "Iddoo Tapha Arkeedii", popGamesBody: "Taphonni sirnichaa guutummaatti hojjechaa jiru. Sadarkaa filadhu!",
        popSettingsHeader: "Mijayoota Filannoo Sirnaa", lblLangSelect: "Afaan Sirnaa", btnCloseSettings: "Cufi", breathReady: "Yoo qophoofte qophiidha!", breathIn: "Suutaan gara keessatti afuuri... 🌬️", breathOut: "Suutaan gara alaatti afuuri... 🍃", btnStartBreath: "Shaakala Afuura Baafachuu Jalqabi", btnStopBreath: "Dhaabi"
    },
    ti: {
        appName: "መሪ", appTagline: "ጥዕናኹም፣ ቀዳምነትና", welcomeGreet: "ከምይ ሓዲርኩም! 👋", welcomeSub: "ሎሚ ባዕልኹም ጽቡቕ ጌርኩም ተኸታተሉ", welcomeMotivate: "ንስኹም ንዓና ኣገዳሲ ኢኹም!", notifTitle: "መተሓሳሰቢታት", notifItem: "💊 ናይ ንግሆ መደብ ፈውሲኹም ድግስኩም አረጋግጹ!",
        menuMedTitle: "መዘኻኸሪ ፈውሲ", menuMedDesc: "መዘኻኸሪታት ኣዳልዉ፣ ሓደ እኳ መጠን ከይሓልፈኩም", menuRelaxTitle: "ማእከል ዕረፍቲ", menuRelaxDesc: "ኣእምሮኹም ኣረጋግኡ፣ አካላትኩም ኣዘናግዑ", menuGamesTitle: "መአከቢ ጸወታታት", menuGamesDesc: "ነፍሲ ወከፎም 50 ደረጃታት ዘለዎም 5 ጸወታታት ተጻወቱ", menuAiTitle: "ረዳት አይ ጥዕና", menuAiDesc: "ብዛዕባ ጥዕናኹም ምስ መሪ አይ ተማያየጡ",
        popMedHeader: "ንቁ መደባት ደወል", btnSaveMed: "ነቲ መዘኻኸሪ ዓቅቦ", popRelaxHeader: "ቦታ ዕረፍቲ ኣእምሮ", popGamesHeader: "መአከቢ ኣርኬድ ጸወታታት", popGamesBody: "ጸወታታት ስርዓት ብዝግባእ ይሰርሑ ኣለዉ። ካብ ውሽጢ ደረጃ ይምረጡ!",
        popSettingsHeader: "ምድላዋት ምርጫ ስርዓት", lblLangSelect: "ቋንቋ ስርዓት", btnCloseSettings: "ምርጫታት ዕጸው", breathReady: "ክትጅምሩ ከለኹም ድሉው እዩ!", breathIn: "ቀስ ኢልኩም ናብ ውሽጢ ኣስተንፍሱ... 🌬️", breathOut: "ቀስ ኢልኩም ናብ ወጻኢ ኣስተንፍሱ... 🍃", btnStartBreath: "ምውስዋስ ምስትንፋስ ጀምር", btnStopBreath: "ኣቋርፅ"
    }
};

// ==========================================================================
// TRANSLATION ENGINE OVERRIDE CONTROLLER
// ==========================================================================
function changeAppLanguage(langKey) {
    currentLanguage = langKey;
    const dict = uiDictionary[currentLanguage];
    
    if(document.getElementById('txt-app-name')) document.getElementById('txt-app-name').innerText = dict.appName;
    if(document.getElementById('txt-app-tagline')) document.getElementById('txt-app-tagline').innerText = dict.appTagline;
    if(document.getElementById('txt-welcome-greet')) document.getElementById('txt-welcome-greet').innerText = dict.welcomeGreet;
    if(document.getElementById('txt-welcome-sub')) document.getElementById('txt-welcome-sub').innerText = dict.welcomeSub;
    if(document.getElementById('txt-welcome-motivate')) document.getElementById('txt-welcome-motivate').innerText = dict.welcomeMotivate;
    if(document.getElementById('txt-notif-title')) document.getElementById('txt-notif-title').innerText = dict.notifTitle;
    if(document.getElementById('txt-notif-item')) document.getElementById('txt-notif-item').innerText = dict.notifItem;

    if(document.getElementById('menu-med-title')) document.getElementById('menu-med-title').innerText = dict.menuMedTitle;
    if(document.getElementById('menu-med-desc')) document.getElementById('menu-med-desc').innerText = dict.menuMedDesc;
    if(document.getElementById('menu-relax-title')) document.getElementById('menu-relax-title').innerText = dict.menuRelaxTitle;
    if(document.getElementById('menu-relax-desc')) document.getElementById('menu-relax-desc').innerText = dict.menuRelaxDesc;
    if(document.getElementById('menu-games-title')) document.getElementById('menu-games-title').innerText = dict.menuGamesTitle;
    if(document.getElementById('menu-games-desc')) document.getElementById('menu-games-desc').innerText = dict.menuGamesDesc;
    if(document.getElementById('menu-ai-title')) document.getElementById('menu-ai-title').innerText = dict.menuAiTitle;
    if(document.getElementById('menu-ai-desc')) document.getElementById('menu-ai-desc').innerText = dict.menuAiDesc;

    if(document.getElementById('pop-med-header')) document.getElementById('pop-med-header').innerText = dict.popMedHeader;
    if(document.getElementById('btn-save-med')) document.getElementById('btn-save-med').innerText = dict.btnSaveMed;
    if(document.getElementById('pop-relax-header')) document.getElementById('pop-relax-header').innerText = dict.popRelaxHeader;
    if(document.getElementById('pop-games-header')) document.getElementById('pop-games-header').innerText = dict.popGamesHeader;
    if(document.getElementById('pop-games-body')) document.getElementById('pop-games-body').innerText = dict.popGamesBody;
    if(document.getElementById('pop-settings-header')) document.getElementById('pop-settings-header').innerText = dict.popSettingsHeader;
    if(document.getElementById('lbl-lang-select')) document.getElementById('lbl-lang-select').innerText = dict.lblLangSelect;
    if(document.getElementById('btn-close-settings')) document.getElementById('btn-close-settings').innerText = dict.btnCloseSettings;

    const bubbleBtn = document.getElementById('breath-btn');
    const bubbleTxt = document.getElementById('breath-text');
    if (bubbleBtn && bubbleTxt) {
        if (!breathingActive) {
            bubbleTxt.innerText = dict.breathReady;
            bubbleBtn.innerText = dict.btnStartBreath;
        } else {
            bubbleBtn.innerText = dict.btnStopBreath;
        }
    }
}

// ==========================================================================
// MODAL CONTROLLER OVERLAYS
// ==========================================================================
function toggleSettings() { document.getElementById('settings-modal').classList.toggle('hidden'); }
function toggleNotifications(e) { e.stopPropagation(); document.getElementById('notification-dropdown').classList.toggle('hidden'); }

function openMedicineManager() { document.getElementById('medicine-modal').classList.remove('hidden'); }
function closeMedicineManager() { document.getElementById('medicine-modal').classList.add('hidden'); }

function openRelaxationCenter() { document.getElementById('relaxation-modal').classList.remove('hidden'); }
function closeRelaxationCenter() { 
    document.getElementById('relaxation-modal').classList.add('hidden'); 
    if(breathingActive) toggleBreathingGuide(); 
}

function openGamesZone() { document.getElementById('games-modal').classList.remove('hidden'); }
function closeGamesZone() { document.getElementById('games-modal').classList.add('hidden'); }

function openSportManager() { document.getElementById('sport-modal').classList.remove('hidden'); }
function closeSportManager() { 
    document.getElementById('sport-modal').classList.add('hidden'); 
    if(meditationActive) toggleMeditationSession(); 
}

function openAiAssistant() { document.getElementById('ai-modal').classList.remove('hidden'); }
function closeAiAssistant() { document.getElementById('ai-modal').classList.add('hidden'); }

// ==========================================================================
// AI ASSISTANT ENGAGEMENT MECHANISM
// ==========================================================================
function sendAiMessage() {
    const input = document.getElementById('ai-user-input');
    const box = document.getElementById('ai-chat-box');
    const text = input.value.trim();
    if(!text) return;

    box.innerHTML += `<div style="text-align: right; color: #475569; margin-bottom: 8px;"><strong>You:</strong> ${text}</div>`;
    input.value = "";

    setTimeout(() => {
        box.innerHTML += `<div style="color: #2563eb; margin-bottom: 8px;"><strong>Merry AI:</strong> Tracking your inputs carefully! Keep up with your scheduled fitness and medicine regimens.</div>`;
        box.scrollTop = box.scrollHeight;
    }, 700);
}

// ==========================================================================
// FITNESS CORE & AUDIO ENGINE ROUTINES
// ==========================================================================
function triggerSportAnimation(workoutName, emojiIcon) {
    const screen = document.getElementById('sport-animation-screen');
    const label = document.getElementById('sport-instruction-text');
    const avatar = document.getElementById('avatar-sprite');
    
    avatar.innerText = emojiIcon;
    label.innerText = `Active Routine: Performing ${workoutName}! Feel the energy.`;
    
    screen.classList.remove('active-animation-pulse');
    void screen.offsetWidth; 
    screen.classList.add('active-animation-pulse');
    
    playSystemSynthesizerTone(440, "sine", 0.1);
}

function incrementStepTracker(amount) {
    simulatedSteps += amount;
    document.getElementById('lbl-step-count').innerText = simulatedSteps.toLocaleString();
    playSystemSynthesizerTone(587.33, "triangle", 0.05);
}

function resetStepTracker() {
    simulatedSteps = 0;
    document.getElementById('lbl-step-count').innerText = "0";
}

function saveWalkingAlarmPipeline() {
    const timeVal = document.getElementById('walk-alarm-time').value;
    const dayCheckboxes = document.querySelectorAll('.walk-day-select:checked');
    let selectedDays = [];
    dayCheckboxes.forEach(cb => selectedDays.push(cb.value));
    
    if(selectedDays.length === 0) {
        alert("Please select at least one day for your evening walk routine!");
        return;
    }

    customWalkAlarms.push({ time: timeVal, days: selectedDays, id: Date.now() });
    
    const container = document.getElementById('walk-schedule-output');
    container.innerHTML = "";
    customWalkAlarms.forEach(alarm => {
        const item = document.createElement('div');
        item.className = "med-schedule-item";
        item.innerHTML = `<strong>🌆 Walk Tracker</strong> <span>⏰ ${alarm.time} (${alarm.days.join(', ')})</span>`;
        container.appendChild(item);
    });
    
    playSystemSynthesizerTone(329.63, "sine", 0.2);
}

function playSystemSynthesizerTone(frequency, type, duration) {
    try {
        if (!audioContextInstance) audioContextInstance = new (window.AudioContext || window.webkitAudioContext)();
        let osc = audioContextInstance.createOscillator();
        let gain = audioContextInstance.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, audioContextInstance.currentTime);
        gain.gain.setValueAtTime(0.15, audioContextInstance.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioContextInstance.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioContextInstance.destination);
        osc.start();
        osc.stop(audioContextInstance.currentTime + duration);
    } catch (e) { console.log("Audio context initialized."); }
}

function toggleMeditationSession() {
    meditationActive = !meditationActive;
    const btn = document.getElementById('btn-meditation-toggle');
    const status = document.getElementById('lbl-meditation-status');
    const sphere = document.getElementById('meditation-sphere-node');
    const trackSelection = document.getElementById('meditation-sound-track').value;

    if(meditationActive) {
        btn.innerText = "Halt Zen Meditation Session";
        btn.style.backgroundColor = "#ef4444";
        status.innerText = "Deep meditation active. Listen closely to the smooth audio channel...";
        sphere.classList.add('spinning-meditation-sphere');
        
        soundLoopIntervalId = setInterval(() => {
            if(!meditationActive) return;
            if(trackSelection === "ocean") { playSystemSynthesizerTone(110, "sine", 2.5); }
            else if (trackSelection === "forest") { playSystemSynthesizerTone(880, "triangle", 0.3); }
            else { playSystemSynthesizerTone(196, "sine", 3.0); }
        }, 4000);

        meditationTimerId = setTimeout(() => {
            status.innerText = "🧘 Session Complete! Awakening cycle triggered.";
            playSystemSynthesizerTone(523.25, "sine", 1.5);
            toggleMeditationSession(); 
        }, parseInt(document.getElementById('meditation-duration').value) * 60 * 1000);
    } else {
        clearInterval(soundLoopIntervalId);
        clearTimeout(meditationTimerId);
        btn.innerText = "Begin Zen Meditation";
        btn.style.backgroundColor = "#10b981";
        status.innerText = "Mindful awareness mode initialized.";
        sphere.classList.remove('spinning-meditation-sphere');
    }
}

// ==========================================================================
// DEEP RESPIRATION ELEMENTS
// ==========================================================================
function toggleBreathingGuide() {
    const bubble = document.getElementById('breathing-bubble');
    const label = document.getElementById('breath-text');
    const btn = document.getElementById('breath-btn');
    const dict = uiDictionary[currentLanguage];
    breathingActive = !breathingActive;

    if (breathingActive) {
        btn.innerText = dict.btnStopBreath;
        btn.style.background = "#ef4444";
        let cycle = 0;
        function step() {
            if (!breathingActive) return;
            if (cycle % 2 === 0) {
                bubble.classList.add('inhale'); label.innerText = dict.breathIn;
            } else {
                bubble.classList.remove('inhale'); label.innerText = dict.breathOut;
            }
            cycle++;
        }
        step(); breathIntervalId = setInterval(step, 4000);
    } else {
        clearInterval(breathIntervalId); 
        bubble.classList.remove('inhale');
        label.innerText = dict.breathReady; 
        btn.innerText = dict.btnStartBreath; 
        btn.style.background = "#2563eb";
    }
}

function addNewMedicine() {
    const name = document.getElementById('med-name').value.trim();
    const time = document.getElementById('med-alarm-time').value;
    if(!name || !time) return;
    
    const container = document.getElementById('active-med-list');
    const row = document.createElement('div');
    row.className = "med-schedule-item";
    row.innerHTML = `<strong>💊 ${name}</strong> <span class="med-item-time">⏰ ${time}</span>`;
    container.appendChild(row);
    
    document.getElementById('med-name').value = "";
    document.getElementById('med-alarm-time').value = "";
}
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
