// Navigation functions
function showHome() {
    console.log('Showing home page');
    document.getElementById('home-content').style.display = 'block';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('home-link').classList.add('active');

    if (typeof stopDetection === 'function') {
        stopDetection();
    }

    // Clear URL hash without triggering hashchange event
    if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname);
    }
}

function showApp() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'block';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('app-link').classList.add('active');
}

function showVoiceApp() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'block';

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('voice-app-link').classList.add('active');
}

function showLogin() {
    console.log('Showing login page');
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'block';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('login-link').classList.add('active');

    // Update URL hash without triggering hashchange event
    if (window.location.hash !== '#login') {
        history.replaceState(null, '', '#login');
    }
}

function showSignup() {
    console.log('Showing signup page');
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'block';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('signup-link').classList.add('active');

    // Update URL hash without triggering hashchange event
    if (window.location.hash !== '#signup') {
        history.replaceState(null, '', '#signup');
    }
}

function showProfile() {
    console.log('showProfile called');

    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'block';
    document.getElementById('camera-section').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    // No need to add active class as profile doesn't have a nav link

    // تحديث URL
    history.replaceState(null, '', '#profile');

    // تحديث بيانات الملف الشخصي
    updateProfileInfo();
}

// وظيفة تحديث بيانات الملف الشخصي
function updateProfileInfo() {
    console.log('updateProfileInfo called');

    // التحقق من وجود Supabase
    if (typeof window.supabaseClient === 'undefined') {
        console.error('Supabase client is not defined');
        return;
    }

    // التحقق من وجود جلسة
    window.supabaseClient.auth.getSession().then(({ data }) => {
        if (data.session) {
            const user = data.session.user;
            console.log('User data:', user);

            // تحديث بيانات الملف الشخصي
            const profileName = document.getElementById('profile-name');
            const profileEmail = document.getElementById('profile-email');
            const profileCreated = document.getElementById('profile-created');

            if (profileName) {
                profileName.textContent = user.user_metadata?.displayName || 'المستخدم';
            }

            if (profileEmail) {
                profileEmail.textContent = user.email;
            }

            if (profileCreated) {
                const createdAt = new Date(user.created_at);
                profileCreated.textContent = createdAt.toLocaleDateString('ar-EG');
            }

            // محاولة الحصول على بيانات إضافية من جدول المستخدمين
            window.supabaseClient
                .from('users')
                .select('display_name')
                .eq('id', user.id)
                .single()
                .then(({ data: userData, error }) => {
                    console.log('User data fetch:', { userData, error });
                    if (!error && userData && userData.display_name && profileName) {
                        profileName.textContent = userData.display_name;
                    }
                });
        } else {
            console.warn('No active session found');

            // استخدام بيانات localStorage
            const userName = localStorage.getItem('userName');
            const userEmail = localStorage.getItem('userEmail');

            const profileName = document.getElementById('profile-name');
            const profileEmail = document.getElementById('profile-email');

            if (profileName && userName) {
                profileName.textContent = userName;
            }

            if (profileEmail && userEmail) {
                profileEmail.textContent = userEmail;
            }
        }
    }).catch(error => {
        console.error('Error getting session:', error);
    });
}

// Make navigation functions globally available
window.showHome = showHome;
window.showApp = showApp;
window.showVoiceApp = showVoiceApp;
window.showLogin = showLogin;
window.showSignup = showSignup;
window.showProfile = showProfile;
window.updateProfileInfo = updateProfileInfo;

// Handle URL hash changes
window.addEventListener('hashchange', function() {
    const hash = window.location.hash.substring(1);
    console.log('Hash changed to:', hash);

    switch(hash) {
        case 'login':
            showLogin();
            break;
        case 'signup':
            showSignup();
            break;
        case 'app':
            showApp();
            break;
        case 'voice-app':
            showVoiceApp();
            break;
        case 'profile':
            showProfile();
            break;
        default:
            // If no hash or unrecognized hash, show home
            if (!hash) {
                showHome();
            }
    }
});

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Check initial hash on page load
    const initialHash = window.location.hash.substring(1);
    console.log('Initial hash:', initialHash);

    switch(initialHash) {
        case 'login':
            showLogin();
            break;
        case 'signup':
            showSignup();
            break;
        case 'app':
            showApp();
            break;
        case 'voice-app':
            showVoiceApp();
            break;
        case 'profile':
            showProfile();
            break;
        // Default to home if no hash or unrecognized hash
    }

    // تفعيل زر تسجيل الخروج في صفحة الملف الشخصي
    const signoutButton = document.getElementById('signout-button');
    if (signoutButton) {
        signoutButton.addEventListener('click', function() {
            console.log('Signout button clicked');

            // التحقق من وجود Supabase
            if (typeof window.supabaseClient === 'undefined') {
                console.error('Supabase client is not defined');
                return;
            }

            // تسجيل الخروج
            window.supabaseClient.auth.signOut()
                .then(() => {
                    console.log('Signed out successfully');

                    // مسح localStorage
                    localStorage.removeItem('userLoggedIn');
                    localStorage.removeItem('userName');
                    localStorage.removeItem('userEmail');

                    // عرض رسالة نجاح
                    Swal.fire({
                        icon: 'success',
                        title: 'تم تسجيل الخروج بنجاح',
                        text: 'نتمنى رؤيتك مرة أخرى قريبًا',
                        confirmButtonColor: '#ff9100'
                    }).then(() => {
                        // الانتقال للصفحة الرئيسية
                        window.location.href = 'Gproj.html';
                    });
                })
                .catch(error => {
                    console.error('Error signing out:', error);

                    // عرض رسالة خطأ
                    Swal.fire({
                        icon: 'error',
                        title: 'خطأ في تسجيل الخروج',
                        text: 'حدث خطأ أثناء تسجيل الخروج. يرجى المحاولة مرة أخرى.',
                        confirmButtonColor: '#ff9100'
                    });
                });
        });
    }
    // Handle tab switching
    const tabs = document.querySelectorAll('.app-tab');
    const sections = {
        'home': document.getElementById('home-content'),
        'signin': document.getElementById('signin-content'),
        'signup': document.getElementById('signup-content'),
        'profile': document.getElementById('profile-content'),
        'camera': document.getElementById('camera-section')
    };

    // Set default active tab
    tabs[0].classList.add('active');
    sections['home'].style.display = 'block';

    // Tab click handler
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));

            // Add active class to clicked tab
            this.classList.add('active');

            // Hide all sections
            Object.values(sections).forEach(section => {
                section.style.display = 'none';
            });

            // Show corresponding section
            const target = this.getAttribute('data-target');
            sections[target].style.display = 'block';
        });
    });

    // Handle keyboard input toggle
    const inputOptions = document.querySelectorAll('.input-option');
    inputOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove active class from all options
            inputOptions.forEach(opt => opt.classList.remove('active'));

            // Add active class to clicked option
            this.classList.add('active');

            // Show corresponding input method
            const inputType = this.getAttribute('data-input');
            document.querySelector('.keyboard-container').style.display =
                inputType === 'keyboard' ? 'block' : 'none';
            document.querySelector('.voice-input-container').style.display =
                inputType === 'voice' ? 'block' : 'none';
        });
    });

    // We're not adding event listeners for auth buttons here
    // because they are handled in auth-init.js
    console.log('Auth buttons will be handled by auth-init.js');

    // Initialize keyboard
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        key.addEventListener('click', function() {
            const input = document.querySelector('.keyboard-container input');
            if (input) {
                input.value += this.textContent;
            }
        });
    });

    // Chatbot toggle
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotContainer = document.getElementById('chatbot-container');
    if (chatbotToggle && chatbotContainer) {
        chatbotToggle.addEventListener('click', function() {
            chatbotContainer.classList.toggle('active');
        });
    }

    // Chatbot send message
    const chatbotSend = document.getElementById('chatbot-send');
    const chatbotInput = document.getElementById('chatbot-input');
    const chatbotMessages = document.getElementById('chatbot-messages');

    if (chatbotSend && chatbotInput && chatbotMessages) {
        chatbotSend.addEventListener('click', function() {
            const message = chatbotInput.value.trim();
            if (message) {
                // Add user message
                const userMessage = document.createElement('div');
                userMessage.className = 'message user-message';
                userMessage.textContent = message;
                chatbotMessages.appendChild(userMessage);

                // Add bot response (simulated)
                setTimeout(() => {
                    const botMessage = document.createElement('div');
                    botMessage.className = 'message bot-message';
                    botMessage.textContent = 'جارٍ معالجة طلبك...';
                    chatbotMessages.appendChild(botMessage);
                    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
                }, 500);

                chatbotInput.value = '';
                chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
            }
        });

        // Enter key to send message
        chatbotInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                chatbotSend.click();
            }
        });

        // Clear chat
        const chatbotClear = document.getElementById('chatbot-clear');
        if (chatbotClear) {
            chatbotClear.addEventListener('click', function() {
                chatbotMessages.innerHTML = '';
            });
        }
    }
});
