/**
 * Application Loader
 * Initializes all modules in the correct order
 */

// Initialize the application when document is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing application...');
    
    // Load all modules in sequence
    initModules()
        .then(() => {
            console.log('All modules loaded successfully');
        })
        .catch(error => {
            console.error('Error loading modules:', error);
        });
});

/**
 * Initializes all application modules
 */
async function initModules() {
    try {
        // 1. Check if Firebase is available
        if (typeof firebase !== 'undefined') {
            console.log('Firebase SDK detected');
        } else {
            console.warn('Firebase SDK not detected, some features may not work');
        }
        
        // 2. Load Firebase configuration if not already loaded
        if (typeof firebaseConfig === 'undefined') {
            await loadScript('scripts/firebase-config.js');
        }
        
        // 3. Load authentication module
        await loadScript('scripts/auth_handlers.js');
        
        // 4. Load navigation module
        await loadScript('scripts/app_navigation.js');
        
        // 5. Load voice application module
        await loadScript('scripts/voice_app.js');
        
        // 6. Load detection application module
        await loadScript('scripts/detection_app.js');
        
        // 7. Load any other modules
        
        // Initialize UI state based on current URL
        initUIState();
        
        return true;
    } catch (error) {
        console.error('Module initialization failed:', error);
        throw error;
    }
}

/**
 * Dynamically loads a JavaScript file
 * @param {string} src - Script source path
 * @returns {Promise} - Resolves when script is loaded
 */
function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.type = 'module';
        script.src = src;
        script.onload = () => resolve();
        script.onerror = (error) => reject(new Error(`Failed to load script: ${src}`));
        document.head.appendChild(script);
    });
}

/**
 * Initializes UI state based on URL or default state
 */
function initUIState() {
    // Parse URL hash if present
    const hash = window.location.hash.substring(1);
    
    // Select the appropriate view based on hash
    switch (hash) {
        case 'app':
            showApp();
            break;
        case 'voice':
            showVoiceApp();
            break;
        case 'login':
            showLogin();
            break;
        case 'signup':
            showSignup();
            break;
        case 'profile':
            // Check if user is logged in first
            if (getCurrentUser()) {
                showProfile();
                loadProfileData();
            } else {
                showLogin();
            }
            break;
        default:
            // Default to home page
            showHome();
    }
    
    // Update navigation based on authentication state
    if (typeof updateNavBasedOnAuth === 'function') {
        updateNavBasedOnAuth();
    }
}

// Update hash when navigating between pages
window.showHome = function() {
    document.getElementById('home-content').style.display = 'block';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('home-link').classList.add('active');
    
    window.location.hash = '';
    
    // Stop any ongoing detection
    if (typeof stopDetection === 'function') {
        stopDetection();
    }
};

window.showApp = function() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'block';
    document.getElementById('voice-app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('app-link').classList.add('active');
    
    window.location.hash = 'app';
};

window.showVoiceApp = function() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'block';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('voice-app-link').classList.add('active');
    
    window.location.hash = 'voice';
    
    // Initialize keyboard display by default
    if (typeof showKeyboard === 'function') {
        showKeyboard();
    }
};

window.showLogin = function() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'block';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('login-link').classList.add('active');
    
    window.location.hash = 'login';
};

window.showSignup = function() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'block';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('signup-link').classList.add('active');
    
    window.location.hash = 'signup';
};

window.showProfile = function() {
    // Check if user is logged in
    if (typeof getCurrentUser === 'function' && !getCurrentUser()) {
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'يرجى تسجيل الدخول أولاً',
            confirmButtonColor: '#ff9100'
        }).then(() => showLogin());
        return;
    }

    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'block';
    document.getElementById('camera-section').style.display = 'none';
    
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    const profileLink = document.getElementById('user-profile-link').querySelector('.nav-link');
    if (profileLink) profileLink.classList.add('active');
    
    window.location.hash = 'profile';
    
    // Load profile data
    if (typeof loadProfileData === 'function') {
        loadProfileData();
    }
};