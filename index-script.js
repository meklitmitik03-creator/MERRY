let systemVibrationActive = true;

function switchAuthMode(mode) {
    const greeting = document.getElementById('txt-auth-greeting');
    const loginForm = document.getElementById('form-login');
    const signupForm = document.getElementById('form-signup');
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');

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

function togglePasswordVisibility(inputId) {
    const target = document.getElementById(inputId);
    target.type = target.type === "password" ? "text" : "password";
    triggerDeviceHapticVibration(15);
}

function toggleUtilityDropdown(menuId) {
    const target = document.getElementById(menuId);
    ['lang-menu', 'access-menu'].forEach(m => {
        if(m !== menuId) document.getElementById(m).classList.add('hidden');
    });
    target.classList.toggle('hidden');
    triggerDeviceHapticVibration(20);
}

function handleAuthSubmit(event, mode) {
    event.preventDefault();
    let role = "user";
    if (mode === 'signup') {
        role = document.querySelector('input[name="account-type"]:checked').value;
        if(document.getElementById('signup-pass').value !== document.getElementById('signup-confirm').value) {
            alert("Passwords do not match!");
            return;
        }
    }
    executeRoleNavigationRouting(role);
}

function continueAsGuest() { executeRoleNavigationRouting('user'); }

function executeRoleNavigationRouting(role) {
    triggerDeviceHapticVibration(100);
    if (role === "user") {
        window.location.href = "home.html";
    } else {
        alert("Caregiver Module Dashboard entry point detected. Configuration mapped for upcoming sprint cycles!");
    }
}

function toggleAccessibilityFeature(type) {
    if (type === 'dark') document.body.classList.toggle('accessibility-dark-mode');
    if (type === 'text') document.body.classList.toggle('accessibility-large-text');
    if (type === 'vibe') {
        systemVibrationActive = !systemVibrationActive;
        alert(systemVibrationActive ? "Vibration Enabled" : "Vibration Disabled");
    }
    if (type === 'tts' && 'speechSynthesis' in window) {
        window.speechSynthesis.speak(new SpeechSynthesisUtterance("Merry App Portal Platform. " + document.getElementById('txt-auth-greeting').innerText));
    }
    triggerDeviceHapticVibration(40);
}

function triggerDeviceHapticVibration(duration) {
    if (systemVibrationActive && navigator.vibrate) navigator.vibrate(duration);
}

function setAuthLanguage(lang) {
    alert(`Language linked to: ${lang.toUpperCase()}`);
    document.getElementById('lang-menu').classList.add('hidden');
}
