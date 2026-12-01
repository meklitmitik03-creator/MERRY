
let systemVibrationActive = true;

// 1. SWITCH BETWEEN LOGIN & SIGNUP (UPDATES LOGO GREETING STRINGS)
function switchAuthMode(mode) {
    const greeting = document.getElementById('txt-auth-greeting');
    const loginForm = document.getElementById('form-login');
    const signupForm = document.getElementById('form-signup');
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');

    // Close open context menus automatically
    document.getElementById('lang-menu').classList.add('hidden');
    document.getElementById('access-menu').classList.add('hidden');

    if (mode === 'login') {
        greeting.innerText = "Welcome Back!";
        loginForm.classList.remove('hidden');
        signupForm.classList.add('hidden');
        tabLogin.classList.add('active');
        tabSignup.classList.remove('active');
    } else {
        greeting.innerText = "Welcome!";
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
        tabLogin.classList.remove('active');
        tabSignup.classList.add('active');
    }
    triggerDeviceHapticVibration(30);
}

// 2. TOGGLE PASSWORD VISIBILITY 
function togglePasswordVisibility(inputId) {
    const target = document.getElementById(inputId);
    if(target.type === "password") {
        target.type = "text";
    } else {
        target.type = "password";
    }
    triggerDeviceHapticVibration(15);
}

// 3. UTILITY LAYER CONTEXT MENUS TOGGLE
function toggleUtilityDropdown(menuId) {
    const target = document.getElementById(menuId);
    const menus = ['lang-menu', 'access-menu'];
    
    menus.forEach(m => {
        if(m !== menuId) document.getElementById(m).classList.add('hidden');
    });
    target.classList.toggle('hidden');
    triggerDeviceHapticVibration(20);
}

// 4. ROLE REDIRECTION ROUTINE ENGINE
function handleAuthSubmit(event, mode) {
    event.preventDefault();
    
    let targetRole = "user";
    if (mode === 'signup') {
        targetRole = document.querySelector('input[name="account-type"]:checked').value;
        const pass = document.getElementById('signup-pass').value;
        const confirm = document.getElementById('signup-confirm').value;
        if(pass !== confirm) {
            alert("Passwords do not match!");
            return;
        }
    }

    executeRoleNavigationRouting(targetRole);
}

function continueAsGuest() {
    executeRoleNavigationRouting('user');
}

function executeRoleNavigationRouting(role) {
    triggerDeviceHapticVibration(100);
    if (role === "user") {
        // Direct route redirect execution to home dashboard file
        window.location.href = "home.html";
    } else if (role === "caregiver") {
        // Safe alert pipeline to catch upcoming workflow logic later
        alert("Caregiver Dashboard pipeline module detected! Configuration file build step assigned for phase 2.");
    }
}

// 5. ACCESSIBILITY MODIFIER COMPONENT RUNTIME
function toggleAccessibilityFeature(type) {
    if (type === 'dark') {
        document.body.classList.toggle('accessibility-dark-mode');
    } else if (type === 'text') {
        document.body.classList.toggle('accessibility-large-text');
    } else if (type === 'vibe') {
        systemVibrationActive = !systemVibrationActive;
        alert(systemVibrationActive ? "Vibration Feedback: Enabled" : "Vibration Feedback: Disabled");
    } else if (type === 'tts') {
        const activeGreeting = document.getElementById('txt-auth-greeting').innerText;
        if ('speechSynthesis' in window) {
            let msg = new SpeechSynthesisUtterance("Merry Application Entrance Portal. " + activeGreeting);
            window.speechSynthesis.speak(msg);
        } else {
            alert("Text-to-speech feature not fully supported inside this viewport engine.");
        }
    }
    triggerDeviceHapticVibration(40);
}

// 6. HARDWARE VIBRATION INTERACTION UTILITY
function triggerDeviceHapticVibration(duration) {
    if (systemVibrationActive && navigator.vibrate) {
        navigator.vibrate(duration);
    }
}

function setAuthLanguage(lang) {
    alert(`Language switched to: ${lang}. UI Engine dictionary linked.`);
    document.getElementById('lang-menu').classList.add('hidden');
}
