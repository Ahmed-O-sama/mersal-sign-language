/**
 * Authentication Handler Functions
 * This file connects the UI with Firebase authentication
 */

// استخدام وظائف Firebase المعرفة في auth.js
// نظرًا لأن هذا الملف يتم تحميله كوحدة، يمكننا استيراد الوظائف من auth.js
let registerUser, loginUser, logoutUser, getCurrentUser, onAuthStateChange, getUserProfile;

// محاولة استيراد الوظائف من auth.js
try {
    const authModule = await import('../auth.js');
    registerUser = authModule.registerUser;
    loginUser = authModule.loginUser;
    logoutUser = authModule.logoutUser;
    getCurrentUser = authModule.getCurrentUser;
    onAuthStateChange = authModule.onAuthStateChange;
    getUserProfile = authModule.getUserProfile;
    console.log("تم استيراد وظائف المصادقة بنجاح");
} catch (error) {
    console.error("خطأ في استيراد وظائف المصادقة:", error);

    // وظائف بديلة في حالة فشل الاستيراد
    registerUser = (_email, _password, _profile) => ({ success: false, error: "وظيفة التسجيل غير متاحة" });
    loginUser = (_email, _password) => ({ success: false, error: "وظيفة تسجيل الدخول غير متاحة" });
    logoutUser = () => ({ success: false, error: "وظيفة تسجيل الخروج غير متاحة" });
    getCurrentUser = () => null;
    onAuthStateChange = (_callback) => {};
    getUserProfile = (_uid) => ({ success: false, error: "وظيفة الحصول على الملف الشخصي غير متاحة" });
}

// Handle user registration
async function handleSignUp() {
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    const error = document.getElementById('signup-error');

    error.style.display = 'none';
    error.textContent = '';

    // Validate input
    if (!name || !email || !password) {
        error.textContent = 'يرجى ملء جميع الحقول';
        error.style.display = 'block';
        return;
    }

    if (name.length < 2) {
        error.textContent = 'الاسم يجب أن يكون حرفين على الأقل';
        error.style.display = 'block';
        return;
    }

    if (!email.includes('@')) {
        error.textContent = 'يرجى إدخال بريد إلكتروني صالح';
        error.style.display = 'block';
        return;
    }

    if (password.length < 6) {
        error.textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        error.style.display = 'block';
        return;
    }

    // Show loading indicator
    const signupButton = document.querySelector('#signup-form button');
    const originalButtonText = signupButton.textContent;
    signupButton.textContent = 'جاري التسجيل...';
    signupButton.disabled = true;

    try {
        // Register with Firebase
        const result = await registerUser(email, password, {
            displayName: name
        });

        if (result.success) {
            // Registration successful
            Swal.fire({
                icon: 'success',
                title: 'تم إنشاء الحساب بنجاح!',
                text: 'مرحبًا بك في مرسال، ' + name,
                confirmButtonColor: '#ff9100'
            }).then(() => {
                showHome();
                updateNavBasedOnAuth();
            });
        } else {
            // Registration failed
            error.textContent = result.error || 'حدث خطأ أثناء التسجيل';
            error.style.display = 'block';
        }
    } catch (err) {
        error.textContent = err.message || 'حدث خطأ أثناء التسجيل';
        error.style.display = 'block';
    } finally {
        // Restore button state
        signupButton.textContent = originalButtonText;
        signupButton.disabled = false;
    }
}

// Handle user login
async function handleSignIn() {
    const email = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value.trim();
    const error = document.getElementById('signin-error');

    error.style.display = 'none';
    error.textContent = '';

    if (!email || !password) {
        error.textContent = 'يرجى ملء جميع الحقول';
        error.style.display = 'block';
        return;
    }

    // Show loading indicator
    const signinButton = document.querySelector('#signin-form button');
    const originalButtonText = signinButton.textContent;
    signinButton.textContent = 'جاري تسجيل الدخول...';
    signinButton.disabled = true;

    try {
        // Login with Firebase
        const result = await loginUser(email, password);

        if (result.success) {
            // Get user profile
            const profileResult = await getUserProfile(result.user.uid);
            const userName = profileResult.success ?
                profileResult.profile.displayName || result.user.displayName || 'المستخدم' :
                result.user.displayName || 'المستخدم';

            // Login successful
            Swal.fire({
                icon: 'success',
                title: 'تم تسجيل الدخول بنجاح!',
                text: 'مرحبًا بعودتك، ' + userName,
                confirmButtonColor: '#ff9100'
            }).then(() => {
                showHome();
                updateNavBasedOnAuth();
            });
        } else {
            // Login failed
            error.textContent = result.error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
            error.style.display = 'block';
        }
    } catch (err) {
        error.textContent = err.message || 'حدث خطأ أثناء تسجيل الدخول';
        error.style.display = 'block';
    } finally {
        // Restore button state
        signinButton.textContent = originalButtonText;
        signinButton.disabled = false;
    }
}

// Handle user logout
async function handleSignOut() {
    try {
        const result = await logoutUser();

        if (result.success) {
            Swal.fire({
                icon: 'success',
                title: 'تم تسجيل الخروج بنجاح',
                text: 'نتمنى رؤيتك مرة أخرى قريبًا',
                confirmButtonColor: '#ff9100'
            }).then(() => {
                showHome();
                updateNavBasedOnAuth();
            });
        } else {
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: result.error || 'حدث خطأ أثناء تسجيل الخروج',
                confirmButtonColor: '#ff9100'
            });
        }
    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: err.message || 'حدث خطأ أثناء تسجيل الخروج',
            confirmButtonColor: '#ff9100'
        });
    }
}

// Update navigation based on authentication state
function updateNavBasedOnAuth() {
    const currentUser = getCurrentUser();
    const loginLink = document.getElementById('login-link');
    const signupLink = document.getElementById('signup-link');
    const userProfileLink = document.getElementById('user-profile-link');
    const userNameSpan = document.getElementById('user-name');

    if (currentUser) {
        // User is logged in
        if (loginLink) loginLink.style.display = 'none';
        if (signupLink) signupLink.style.display = 'none';
        if (userProfileLink) userProfileLink.style.display = 'block';

        // Update user name display
        if (userNameSpan) {
            getUserProfile(currentUser.uid).then(result => {
                if (result.success) {
                    userNameSpan.textContent = result.profile.displayName || currentUser.displayName || 'المستخدم';
                } else {
                    userNameSpan.textContent = currentUser.displayName || 'المستخدم';
                }
            }).catch(() => {
                userNameSpan.textContent = currentUser.displayName || 'المستخدم';
            });
        }
    } else {
        // User is logged out
        if (loginLink) loginLink.style.display = 'block';
        if (signupLink) signupLink.style.display = 'block';
        if (userProfileLink) userProfileLink.style.display = 'none';
    }
}

// Initialize authentication state listener
function initAuth() {
    onAuthStateChange(user => {
        if (user) {
            console.log('User is signed in:', user.email);
        } else {
            console.log('User is signed out');
        }
        updateNavBasedOnAuth();
    });
}

// Load profile data for the user profile page
function loadProfileData() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showLogin();
        return;
    }

    const profileName = document.getElementById('profile-name');
    const profileEmail = document.getElementById('profile-email');
    const profileCreated = document.getElementById('profile-created');

    if (profileName) profileName.textContent = 'جاري التحميل...';
    if (profileEmail) profileEmail.textContent = currentUser.email || 'غير متوفر';

    getUserProfile(currentUser.uid).then(result => {
        if (result.success) {
            const profile = result.profile;
            if (profileName) profileName.textContent = profile.displayName || currentUser.displayName || 'المستخدم';

            // Format created date if available
            if (profileCreated && profile.createdAt) {
                const createdDate = profile.createdAt.toDate ?
                    profile.createdAt.toDate() :
                    new Date(profile.createdAt);

                profileCreated.textContent = createdDate.toLocaleDateString('ar-EG');
            } else if (profileCreated) {
                profileCreated.textContent = 'غير متوفر';
            }
        } else {
            if (profileName) profileName.textContent = currentUser.displayName || 'المستخدم';
            if (profileCreated) profileCreated.textContent = 'غير متوفر';
        }
    }).catch(err => {
        console.error('Error loading profile:', err);
        if (profileName) profileName.textContent = currentUser.displayName || 'المستخدم';
        if (profileCreated) profileCreated.textContent = 'غير متوفر';
    });
}

// Document ready event listener
document.addEventListener('DOMContentLoaded', () => {
    // Initialize authentication
    initAuth();

    // Add event listeners for auth buttons
    const signupButton = document.querySelector('#signup-form button');
    if (signupButton) {
        signupButton.addEventListener('click', handleSignUp);
    }

    const signinButton = document.querySelector('#signin-form button');
    if (signinButton) {
        signinButton.addEventListener('click', handleSignIn);
    }

    const signoutButton = document.querySelector('#profile-content button');
    if (signoutButton) {
        signoutButton.addEventListener('click', handleSignOut);
    }

    // Handle navigation
    document.getElementById('login-link')?.addEventListener('click', () => {
        showLogin();
    });

    document.getElementById('signup-link')?.addEventListener('click', () => {
        showSignup();
    });

    document.getElementById('user-profile-link')?.addEventListener('click', () => {
        showProfile();
        loadProfileData();
    });
});

// Export functions
window.handleSignUp = handleSignUp;
window.handleSignIn = handleSignIn;
window.handleSignOut = handleSignOut;
window.updateNavBasedOnAuth = updateNavBasedOnAuth;
window.loadProfileData = loadProfileData;