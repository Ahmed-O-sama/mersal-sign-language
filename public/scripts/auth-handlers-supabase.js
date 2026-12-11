/**
 * Authentication Handler Functions for Supabase
 * This file connects the UI with Supabase authentication
 */

// استخدام وظائف Supabase المعرفة في supabase-auth.js
let registerUser, loginUser, logoutUser, getCurrentUser, onAuthStateChange, getUserProfile;

// محاولة استيراد الوظائف من supabase-auth.js
document.addEventListener('DOMContentLoaded', async function() {
    try {
        const authModule = await import('./supabase-auth.js');
        registerUser = authModule.registerUser;
        loginUser = authModule.loginUser;
        logoutUser = authModule.logoutUser;
        getCurrentUser = authModule.getCurrentUser;
        onAuthStateChange = authModule.onAuthStateChange;
        getUserProfile = authModule.getUserProfile;
        console.log("تم استيراد وظائف المصادقة من Supabase بنجاح");
        
        // تهيئة المصادقة
        initAuth();
        
        // إضافة مستمعي الأحداث للأزرار
        setupEventListeners();
    } catch (error) {
        console.error("خطأ في استيراد وظائف المصادقة من Supabase:", error);
        
        // وظائف بديلة في حالة فشل الاستيراد
        setupFallbackFunctions();
    }
});

// وظيفة إعداد الوظائف البديلة
function setupFallbackFunctions() {
    registerUser = (_email, _password, _profile) => ({ success: false, error: "وظيفة التسجيل غير متاحة" });
    loginUser = (_email, _password) => ({ success: false, error: "وظيفة تسجيل الدخول غير متاحة" });
    logoutUser = () => ({ success: false, error: "وظيفة تسجيل الخروج غير متاحة" });
    getCurrentUser = () => null;
    onAuthStateChange = (_callback) => {};
    getUserProfile = (_uid) => ({ success: false, error: "وظيفة الحصول على الملف الشخصي غير متاحة" });
}

// وظيفة إضافة مستمعي الأحداث
function setupEventListeners() {
    // أزرار المصادقة
    const signupButton = document.getElementById('signup-button');
    const signinButton = document.getElementById('signin-button');
    const signoutButton = document.getElementById('signout-button');
    
    if (signupButton) {
        signupButton.addEventListener('click', handleSignUp);
    }
    
    if (signinButton) {
        signinButton.addEventListener('click', handleSignIn);
    }
    
    if (signoutButton) {
        signoutButton.addEventListener('click', handleSignOut);
    }
    
    // روابط التنقل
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
}

// وظيفة تهيئة المصادقة
function initAuth() {
    onAuthStateChange(user => {
        if (user) {
            console.log('المستخدم مسجل الدخول:', user.email);
        } else {
            console.log('المستخدم غير مسجل الدخول');
        }
        updateNavBasedOnAuth();
    });
}

// وظيفة تحديث واجهة المستخدم بناءً على حالة المصادقة
function updateNavBasedOnAuth() {
    getCurrentUser().then(user => {
        const loginLink = document.getElementById('login-link');
        const signupLink = document.getElementById('signup-link');
        const userProfileLink = document.getElementById('user-profile-link');
        const userNameSpan = document.getElementById('user-name');
        
        if (user) {
            // المستخدم مسجل الدخول
            if (loginLink) loginLink.style.display = 'none';
            if (signupLink) signupLink.style.display = 'none';
            if (userProfileLink) userProfileLink.style.display = 'block';
            
            // تحديث اسم المستخدم
            if (userNameSpan) {
                const displayName = user.user_metadata?.displayName || 'المستخدم';
                userNameSpan.textContent = displayName;
            }
        } else {
            // المستخدم غير مسجل الدخول
            if (loginLink) loginLink.style.display = 'block';
            if (signupLink) signupLink.style.display = 'block';
            if (userProfileLink) userProfileLink.style.display = 'none';
        }
    });
}

// وظيفة معالجة تسجيل الدخول
async function handleSignIn() {
    const signinEmail = document.getElementById('signin-email');
    const signinPassword = document.getElementById('signin-password');
    const signinError = document.getElementById('signin-error');
    const signinButton = document.getElementById('signin-button');
    
    if (!signinEmail || !signinPassword) {
        console.error('عناصر نموذج تسجيل الدخول غير موجودة');
        return;
    }
    
    const email = signinEmail.value.trim();
    const password = signinPassword.value;
    
    if (!email || !password) {
        if (signinError) {
            signinError.textContent = 'يرجى إدخال البريد الإلكتروني وكلمة المرور';
            signinError.style.display = 'block';
        }
        return;
    }
    
    // تغيير حالة الزر
    const originalButtonText = signinButton.textContent;
    signinButton.textContent = 'جارٍ تسجيل الدخول...';
    signinButton.disabled = true;
    
    try {
        // تسجيل الدخول باستخدام Supabase
        const result = await loginUser(email, password);
        
        if (result.success) {
            // تسجيل الدخول بنجاح
            Swal.fire({
                icon: 'success',
                title: 'تم تسجيل الدخول بنجاح!',
                text: 'مرحبًا بعودتك، ' + (result.user.user_metadata?.displayName || 'المستخدم'),
                confirmButtonColor: '#ff9100'
            }).then(() => {
                showHome();
                updateNavBasedOnAuth();
            });
        } else {
            // فشل تسجيل الدخول
            if (signinError) {
                signinError.textContent = result.error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
                signinError.style.display = 'block';
            }
        }
    } catch (err) {
        if (signinError) {
            signinError.textContent = err.message || 'حدث خطأ أثناء تسجيل الدخول';
            signinError.style.display = 'block';
        }
    } finally {
        // استعادة حالة الزر
        signinButton.textContent = originalButtonText;
        signinButton.disabled = false;
    }
}

// وظيفة معالجة التسجيل
async function handleSignUp() {
    const signupName = document.getElementById('signup-name');
    const signupEmail = document.getElementById('signup-email');
    const signupPassword = document.getElementById('signup-password');
    const signupError = document.getElementById('signup-error');
    const signupButton = document.getElementById('signup-button');
    
    if (!signupName || !signupEmail || !signupPassword) {
        console.error('عناصر نموذج التسجيل غير موجودة');
        return;
    }
    
    const name = signupName.value.trim();
    const email = signupEmail.value.trim();
    const password = signupPassword.value;
    
    if (!name || !email || !password) {
        if (signupError) {
            signupError.textContent = 'يرجى إدخال جميع البيانات المطلوبة';
            signupError.style.display = 'block';
        }
        return;
    }
    
    // تغيير حالة الزر
    const originalButtonText = signupButton.textContent;
    signupButton.textContent = 'جارٍ إنشاء الحساب...';
    signupButton.disabled = true;
    
    try {
        // التسجيل باستخدام Supabase
        const result = await registerUser(email, password, {
            displayName: name
        });
        
        if (result.success) {
            // التسجيل بنجاح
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
            // فشل التسجيل
            if (signupError) {
                signupError.textContent = result.error || 'حدث خطأ أثناء التسجيل';
                signupError.style.display = 'block';
            }
        }
    } catch (err) {
        if (signupError) {
            signupError.textContent = err.message || 'حدث خطأ أثناء التسجيل';
            signupError.style.display = 'block';
        }
    } finally {
        // استعادة حالة الزر
        signupButton.textContent = originalButtonText;
        signupButton.disabled = false;
    }
}

// وظيفة معالجة تسجيل الخروج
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
            console.error('خطأ في تسجيل الخروج:', result.error);
        }
    } catch (error) {
        console.error('خطأ في تسجيل الخروج:', error);
    }
}

// وظيفة تحميل بيانات الملف الشخصي
function loadProfileData() {
    getCurrentUser().then(user => {
        if (!user) {
            showLogin();
            return;
        }
        
        const profileName = document.getElementById('profile-name');
        const profileEmail = document.getElementById('profile-email');
        const profileCreated = document.getElementById('profile-created');
        
        if (profileName) {
            profileName.textContent = user.user_metadata?.displayName || 'غير متوفر';
        }
        
        if (profileEmail) {
            profileEmail.textContent = user.email || 'غير متوفر';
        }
        
        if (profileCreated) {
            const createdAt = user.created_at ? new Date(user.created_at) : null;
            profileCreated.textContent = createdAt ? createdAt.toLocaleDateString('ar-EG') : 'غير متوفر';
        }
        
        // محاولة الحصول على بيانات إضافية من جدول المستخدمين
        getUserProfile(user.id).then(result => {
            if (result.success && result.profile) {
                if (profileName) {
                    profileName.textContent = result.profile.display_name || user.user_metadata?.displayName || 'غير متوفر';
                }
                
                if (profileCreated && result.profile.created_at) {
                    const createdAt = new Date(result.profile.created_at);
                    profileCreated.textContent = createdAt.toLocaleDateString('ar-EG');
                }
            }
        }).catch(error => {
            console.warn('خطأ في الحصول على بيانات الملف الشخصي:', error);
        });
    });
}

// تصدير الوظائف
window.handleSignUp = handleSignUp;
window.handleSignIn = handleSignIn;
window.handleSignOut = handleSignOut;
window.updateNavBasedOnAuth = updateNavBasedOnAuth;
window.loadProfileData = loadProfileData;
