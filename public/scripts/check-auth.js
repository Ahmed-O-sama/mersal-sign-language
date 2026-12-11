/**
 * ملف للتحقق من حالة تسجيل الدخول باستخدام Supabase
 */

console.log('check-auth.js loaded');

// تنفيذ الكود عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('check-auth.js: DOM Content Loaded');

    // التحقق من تحميل Supabase
    if (typeof window.supabaseClient === 'undefined') {
        console.error('لم يتم تحميل Supabase بشكل صحيح');

        // محاولة تحميل Supabase بعد فترة قصيرة
        setTimeout(checkSupabaseLoaded, 1000);
        return;
    } else {
        console.log('check-auth.js: Supabase is loaded');
    }

    // التحقق من وجود جلسة مخزنة
    checkStoredSession();
});

// وظيفة للتحقق من تحميل Supabase
function checkSupabaseLoaded() {
    if (typeof window.supabaseClient === 'undefined') {
        console.error('فشل تحميل Supabase بعد المحاولة الثانية');
        return;
    }

    console.log('تم تحميل Supabase بنجاح بعد التأخير');
    checkStoredSession();
}

// وظيفة للتحقق من وجود جلسة مخزنة
function checkStoredSession() {
    // التحقق من وجود جلسة مخزنة في localStorage
    window.supabaseClient.auth.getSession()
        .then(({ data: { session } }) => {
            if (session) {
                console.log('تم العثور على جلسة مخزنة:', session.user.email);
                // تهيئة المصادقة باستخدام الجلسة المخزنة
                initializeAuth();
            } else {
                console.log('لم يتم العثور على جلسة مخزنة');
                // تهيئة المصادقة بدون جلسة
                initializeAuth();
            }
        })
        .catch(error => {
            console.error('خطأ في التحقق من الجلسة المخزنة:', error);
            // تهيئة المصادقة في حالة حدوث خطأ
            initializeAuth();
        });
}

// وظيفة تهيئة المصادقة
function initializeAuth() {
    // الوصول إلى العناصر
    const loginLink = document.getElementById('login-link');
    const signupLink = document.getElementById('signup-link');
    const userProfileLink = document.getElementById('user-profile-link');
    const userNameSpan = document.getElementById('user-name');
    const signoutButton = document.getElementById('signout-button');

    // مراقبة حالة المصادقة
    const { data: authListener } = window.supabaseClient.auth.onAuthStateChange((event, session) => {
        const user = session?.user;

        if (user) {
            // المستخدم مسجل الدخول
            console.log('المستخدم مسجل الدخول:', user.email);

            if (loginLink) loginLink.style.display = 'none';
            if (signupLink) signupLink.style.display = 'none';
            if (userProfileLink) userProfileLink.style.display = 'block';

            // تحديث اسم المستخدم
            if (userNameSpan) {
                // محاولة الحصول على اسم المستخدم من البيانات المخزنة
                const displayName = user.user_metadata?.displayName || 'المستخدم';
                userNameSpan.textContent = displayName;

                // محاولة الحصول على بيانات إضافية من جدول المستخدمين
                window.supabaseClient
                    .from('users')
                    .select('display_name')
                    .eq('id', user.id)
                    .single()
                    .then(({ data, error }) => {
                        if (!error && data && data.display_name) {
                            userNameSpan.textContent = data.display_name;
                        }
                    })
                    .catch(error => {
                        console.warn('خطأ في الحصول على بيانات المستخدم:', error);
                    });
            }
        } else {
            // المستخدم غير مسجل الدخول
            console.log('المستخدم غير مسجل الدخول');

            if (loginLink) loginLink.style.display = 'block';
            if (signupLink) signupLink.style.display = 'block';
            if (userProfileLink) userProfileLink.style.display = 'none';
        }
    });

    // معالجة تسجيل الخروج
    if (signoutButton) {
        signoutButton.addEventListener('click', function() {
            window.supabaseClient.auth.signOut()
                .then(function() {
                    console.log('تم تسجيل الخروج بنجاح');

                    // مسح localStorage عند تسجيل الخروج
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
                        if (typeof showHome === 'function') {
                            showHome();
                        } else {
                            window.location.reload();
                        }
                    });
                })
                .catch(function(error) {
                    console.error('خطأ في تسجيل الخروج:', error);
                });
        });
    }
}

// وظيفة تحديث واجهة المستخدم بناءً على حالة المصادقة
function updateNavBasedOnAuth() {
    console.log('updateNavBasedOnAuth called');

    if (!window.supabaseClient) {
        console.error('updateNavBasedOnAuth: Supabase client is not defined');
        return;
    }

    window.supabaseClient.auth.getUser().then(({ data }) => {
        console.log('updateNavBasedOnAuth: getUser result', data);

        const user = data?.user;
        const loginLink = document.getElementById('login-link');
        const signupLink = document.getElementById('signup-link');
        const userProfileLink = document.getElementById('user-profile-link');
        const userNameSpan = document.getElementById('user-name');

        console.log('updateNavBasedOnAuth: Elements', {
            loginLink: !!loginLink,
            signupLink: !!signupLink,
            userProfileLink: !!userProfileLink,
            userNameSpan: !!userNameSpan
        });

        if (user) {
            // المستخدم مسجل الدخول
            console.log('updateNavBasedOnAuth: User is logged in', user.email);

            if (loginLink) {
                loginLink.style.display = 'none';
                console.log('updateNavBasedOnAuth: Hide login link');
            }

            if (signupLink) {
                signupLink.style.display = 'none';
                console.log('updateNavBasedOnAuth: Hide signup link');
            }

            if (userProfileLink) {
                userProfileLink.style.display = 'block';
                userProfileLink.style.removeProperty('display');
                console.log('updateNavBasedOnAuth: Show profile link');
            }

            // تحديث اسم المستخدم
            if (userNameSpan) {
                // محاولة الحصول على اسم المستخدم من البيانات المخزنة
                const displayName = user.user_metadata?.displayName || 'المستخدم';
                userNameSpan.textContent = displayName;
                console.log('updateNavBasedOnAuth: Set user name to', displayName);

                // محاولة الحصول على بيانات إضافية من جدول المستخدمين
                window.supabaseClient
                    .from('users')
                    .select('display_name')
                    .eq('id', user.id)
                    .single()
                    .then(({ data, error }) => {
                        console.log('updateNavBasedOnAuth: User data fetch result', { data, error });
                        if (!error && data && data.display_name) {
                            userNameSpan.textContent = data.display_name;
                            console.log('updateNavBasedOnAuth: Updated user name to', data.display_name);
                        }
                    })
                    .catch(error => {
                        console.warn('خطأ في الحصول على بيانات المستخدم:', error);
                    });
            }
        } else {
            // المستخدم غير مسجل الدخول
            console.log('updateNavBasedOnAuth: User is not logged in');

            if (loginLink) {
                loginLink.style.display = 'block';
                console.log('updateNavBasedOnAuth: Show login link');
            }

            if (signupLink) {
                signupLink.style.display = 'block';
                console.log('updateNavBasedOnAuth: Show signup link');
            }

            if (userProfileLink) {
                userProfileLink.style.display = 'none';
                console.log('updateNavBasedOnAuth: Hide profile link');
            }
        }
    }).catch(error => {
        console.error('updateNavBasedOnAuth: Error getting user', error);
    });
}

// جعل الوظائف متاحة عالميًا
window.updateNavBasedOnAuth = updateNavBasedOnAuth;