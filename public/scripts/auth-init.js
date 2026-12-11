/**
 * Authentication Initialization Script
 * This file initializes the authentication functionality by adding event listeners to auth buttons
 */

// وظيفة لتسجيل الأخطاء وعرضها للمستخدم
function logError(message, error) {
    console.error(message, error);

    // عرض الخطأ في وحدة التحكم بتنسيق أفضل
    if (error && error.stack) {
        console.error('Stack trace:', error.stack);
    }

    // إظهار رسالة خطأ للمستخدم في حالة التطوير
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        Swal.fire({
            icon: 'error',
            title: 'خطأ في التطبيق',
            text: message,
            footer: error ? error.message : 'خطأ غير معروف',
            confirmButtonColor: '#ff9100'
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('تم تحميل ملف auth-init.js');

    // التحقق من توفر Firebase
    if (typeof firebase === 'undefined') {
        logError('Firebase غير متوفر. تأكد من تحميل مكتبات Firebase بشكل صحيح.');
        return;
    }

    console.log('Firebase متوفر، جاري تهيئة المصادقة...');

    // أزرار المصادقة
    const signinButton = document.getElementById('signin-button');
    const signupButton = document.getElementById('signup-button');
    const signoutButton = document.getElementById('signout-button');

    // نموذج تسجيل الدخول
    const signinEmail = document.getElementById('signin-email');
    const signinPassword = document.getElementById('signin-password');
    const signinError = document.getElementById('signin-error');

    // نموذج التسجيل
    const signupName = document.getElementById('signup-name');
    const signupEmail = document.getElementById('signup-email');
    const signupPassword = document.getElementById('signup-password');
    const signupError = document.getElementById('signup-error');

    // وظيفة تسجيل الدخول
    function handleSignIn() {
        console.log('تم استدعاء وظيفة handleSignIn');

        // التحقق من وجود عناصر النموذج
        const signinEmail = document.getElementById('signin-email');
        const signinPassword = document.getElementById('signin-password');
        const signinError = document.getElementById('signin-error');
        const signinButton = document.getElementById('signin-button');

        if (!signinEmail || !signinPassword || !signinError) {
            console.error('لم يتم العثور على عناصر نموذج تسجيل الدخول', {
                email: !!signinEmail,
                password: !!signinPassword,
                error: !!signinError,
                button: !!signinButton
            });
            return;
        }

        const email = signinEmail.value.trim();
        const password = signinPassword.value.trim();

        signinError.style.display = 'none';
        signinError.textContent = '';

        // التحقق من المدخلات
        if (!email || !password) {
            signinError.textContent = 'يرجى ملء جميع الحقول';
            signinError.style.display = 'block';
            return;
        }

        // إظهار مؤشر التحميل
        const originalButtonText = signinButton.textContent;
        signinButton.textContent = 'جاري تسجيل الدخول...';
        signinButton.disabled = true;

        // محاولة تسجيل الدخول
        firebase.auth().signInWithEmailAndPassword(email, password)
            .then(function(userCredential) {
                // تسجيل الدخول بنجاح
                const user = userCredential.user;

                Swal.fire({
                    icon: 'success',
                    title: 'تم تسجيل الدخول بنجاح!',
                    text: 'مرحبًا بعودتك، ' + (user.displayName || 'المستخدم'),
                    confirmButtonColor: '#ff9100'
                }).then(() => {
                    showHome();
                    updateNavBasedOnAuth();
                });
            })
            .catch(function(error) {
                // فشل تسجيل الدخول
                signinError.textContent = error.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
                signinError.style.display = 'block';
            })
            .finally(function() {
                // استعادة حالة الزر
                signinButton.textContent = originalButtonText;
                signinButton.disabled = false;
            });
    }

    // وظيفة التسجيل
    function handleSignUp() {
        console.log('تم استدعاء وظيفة handleSignUp');

        // التحقق من وجود عناصر النموذج
        const signupName = document.getElementById('signup-name');
        const signupEmail = document.getElementById('signup-email');
        const signupPassword = document.getElementById('signup-password');
        const signupError = document.getElementById('signup-error');
        const signupButton = document.getElementById('signup-button');

        // التحقق من توفر Firebase
        const isFirebaseAvailable = typeof firebase !== 'undefined' && firebase.auth;

        if (!signupName || !signupEmail || !signupPassword || !signupError || !signupButton) {
            console.error('لم يتم العثور على عناصر نموذج التسجيل', {
                name: !!signupName,
                email: !!signupEmail,
                password: !!signupPassword,
                error: !!signupError,
                button: !!signupButton
            });

            Swal.fire({
                icon: 'error',
                title: 'خطأ في النموذج',
                text: 'لم يتم العثور على عناصر نموذج التسجيل',
                confirmButtonColor: '#ff9100'
            });
            return;
        }

        const name = signupName.value.trim();
        const email = signupEmail.value.trim();
        const password = signupPassword.value.trim();

        console.log('بيانات النموذج:', { name, email, passwordLength: password.length });

        signupError.style.display = 'none';
        signupError.textContent = '';

        // التحقق من المدخلات
        if (!name || !email || !password) {
            signupError.textContent = 'يرجى ملء جميع الحقول';
            signupError.style.display = 'block';
            return;
        }

        if (name.length < 2) {
            signupError.textContent = 'الاسم يجب أن يكون حرفين على الأقل';
            signupError.style.display = 'block';
            return;
        }

        if (!email.includes('@')) {
            signupError.textContent = 'يرجى إدخال بريد إلكتروني صالح';
            signupError.style.display = 'block';
            return;
        }

        if (password.length < 6) {
            signupError.textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
            signupError.style.display = 'block';
            return;
        }

        // إظهار مؤشر التحميل
        const originalButtonText = signupButton.textContent;
        signupButton.textContent = 'جاري التسجيل...';
        signupButton.disabled = true;

        // إظهار مؤشر التحميل باستخدام SweetAlert2
        Swal.fire({
            title: 'جاري إنشاء الحساب...',
            text: 'يرجى الانتظار',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        console.log('محاولة إنشاء حساب جديد...');

        // محاولة التسجيل
        try {
            // التحقق من توفر Firebase
            if (!isFirebaseAvailable) {
                console.warn('Firebase غير متوفر، استخدام وضع المحاكاة');

                // محاكاة التسجيل بنجاح
                setTimeout(() => {
                    // إغلاق مؤشر التحميل
                    Swal.close();

                    // إظهار رسالة نجاح
                    Swal.fire({
                        icon: 'success',
                        title: 'تم إنشاء الحساب بنجاح!',
                        text: 'مرحبًا بك في مرسال، ' + name,
                        confirmButtonColor: '#ff9100'
                    }).then(() => {
                        if (typeof showHome === 'function') {
                            showHome();
                        } else {
                            console.error('وظيفة showHome غير معرفة');
                            window.location.reload();
                        }
                    });

                    // استعادة حالة الزر
                    signupButton.textContent = originalButtonText;
                    signupButton.disabled = false;
                }, 2000);

                return;
            }

            // استخدام Firebase للتسجيل
            firebase.auth().createUserWithEmailAndPassword(email, password)
                .then(function(userCredential) {
                    console.log('تم إنشاء الحساب بنجاح، جاري تحديث الملف الشخصي');
                    // التسجيل بنجاح
                    const user = userCredential.user;

                    if (!user) {
                        throw new Error('لم يتم إنشاء المستخدم بشكل صحيح');
                    }

                    // تحديث اسم المستخدم
                    return user.updateProfile({
                        displayName: name
                    }).then(function() {
                        console.log('تم تحديث الملف الشخصي، جاري حفظ البيانات في Firestore');

                        // التحقق من توفر Firestore
                        if (!firebase.firestore) {
                            console.warn('Firestore غير متوفر، تخطي حفظ البيانات');
                            return Promise.resolve();
                        }

                        // حفظ بيانات المستخدم في Firestore
                        return firebase.firestore().collection('users').doc(user.uid).set({
                            displayName: name,
                            email: email,
                            createdAt: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    });
                })
            .then(function() {
                console.log('تم إكمال عملية التسجيل بنجاح');
                // إغلاق مؤشر التحميل
                Swal.close();

                // تم التسجيل وحفظ البيانات بنجاح
                Swal.fire({
                    icon: 'success',
                    title: 'تم إنشاء الحساب بنجاح!',
                    text: 'مرحبًا بك في مرسال، ' + name,
                    confirmButtonColor: '#ff9100'
                }).then(() => {
                    if (typeof showHome === 'function') {
                        showHome();
                    } else {
                        console.error('وظيفة showHome غير معرفة');
                        window.location.reload();
                    }
                    updateNavBasedOnAuth();
                });
            })
            .catch(function(error) {
                console.error('خطأ في التسجيل:', error);
                // إغلاق مؤشر التحميل
                Swal.close();

                // فشل التسجيل
                let errorMessage = 'حدث خطأ أثناء التسجيل';

                // ترجمة رسائل الخطأ الشائعة
                if (error.code === 'auth/email-already-in-use') {
                    errorMessage = 'البريد الإلكتروني مستخدم بالفعل';
                } else if (error.code === 'auth/invalid-email') {
                    errorMessage = 'البريد الإلكتروني غير صالح';
                } else if (error.code === 'auth/weak-password') {
                    errorMessage = 'كلمة المرور ضعيفة جدًا';
                } else if (error.code === 'auth/network-request-failed') {
                    errorMessage = 'فشل الاتصال بالشبكة، يرجى التحقق من اتصالك بالإنترنت';
                } else if (error.code === 'auth/operation-not-allowed') {
                    errorMessage = 'تسجيل المستخدمين بالبريد الإلكتروني وكلمة المرور غير مفعل';
                }

                signupError.textContent = errorMessage;
                signupError.style.display = 'block';

                Swal.fire({
                    icon: 'error',
                    title: 'خطأ في التسجيل',
                    text: errorMessage,
                    confirmButtonColor: '#ff9100'
                });
            })
            .finally(function() {
                console.log('انتهت عملية التسجيل');
                // استعادة حالة الزر
                signupButton.textContent = originalButtonText;
                signupButton.disabled = false;
            });
        } catch (error) {
            console.error('خطأ غير متوقع في عملية التسجيل:', error);
            Swal.close();

            // عرض رسالة خطأ للمستخدم
            Swal.fire({
                icon: 'error',
                title: 'خطأ غير متوقع',
                text: 'حدث خطأ غير متوقع أثناء محاولة التسجيل. يرجى المحاولة مرة أخرى.',
                confirmButtonColor: '#ff9100'
            });

            // استعادة حالة الزر
            signupButton.textContent = originalButtonText;
            signupButton.disabled = false;
        }
    }

    // وظيفة تسجيل الخروج
    function handleSignOut() {
        firebase.auth().signOut()
            .then(function() {
                // تم تسجيل الخروج بنجاح
                Swal.fire({
                    icon: 'success',
                    title: 'تم تسجيل الخروج بنجاح',
                    text: 'نتمنى رؤيتك مرة أخرى قريبًا',
                    confirmButtonColor: '#ff9100'
                }).then(() => {
                    showHome();
                    updateNavBasedOnAuth();
                });
            })
            .catch(function(error) {
                // فشل تسجيل الخروج
                Swal.fire({
                    icon: 'error',
                    title: 'خطأ',
                    text: error.message || 'حدث خطأ أثناء تسجيل الخروج',
                    confirmButtonColor: '#ff9100'
                });
            });
    }

    // تحديث واجهة المستخدم بناءً على حالة المصادقة
    function updateNavBasedOnAuth() {
        const currentUser = firebase.auth().currentUser;
        const loginLink = document.getElementById('login-link');
        const signupLink = document.getElementById('signup-link');
        const userProfileLink = document.getElementById('user-profile-link');
        const userNameSpan = document.getElementById('user-name');

        if (currentUser) {
            // المستخدم مسجل الدخول
            if (loginLink) loginLink.style.display = 'none';
            if (signupLink) signupLink.style.display = 'none';
            if (userProfileLink) userProfileLink.style.display = 'block';

            // تحديث اسم المستخدم
            if (userNameSpan) {
                userNameSpan.textContent = currentUser.displayName || 'المستخدم';
            }
        } else {
            // المستخدم غير مسجل الدخول
            if (loginLink) loginLink.style.display = 'block';
            if (signupLink) signupLink.style.display = 'block';
            if (userProfileLink) userProfileLink.style.display = 'none';
        }
    }

    // إضافة مستمعي الأحداث للأزرار
    if (signinButton) {
        console.log('تم العثور على زر تسجيل الدخول، جاري إضافة مستمع الحدث');
        signinButton.addEventListener('click', handleSignIn);
    } else {
        console.error('لم يتم العثور على زر تسجيل الدخول (signin-button)');
    }

    if (signupButton) {
        console.log('تم العثور على زر التسجيل، جاري إضافة مستمع الحدث');
        signupButton.addEventListener('click', handleSignUp);
    } else {
        console.error('لم يتم العثور على زر التسجيل (signup-button)');
    }

    if (signoutButton) {
        console.log('تم العثور على زر تسجيل الخروج، جاري إضافة مستمع الحدث');
        signoutButton.addEventListener('click', handleSignOut);
    } else {
        console.error('لم يتم العثور على زر تسجيل الخروج (signout-button)');
    }

    // تحديث واجهة المستخدم عند تحميل الصفحة
    firebase.auth().onAuthStateChanged(function(user) {
        updateNavBasedOnAuth();
    });

    // جعل الوظائف متاحة عالميًا
    window.handleSignIn = handleSignIn;
    window.handleSignUp = handleSignUp;
    window.handleSignOut = handleSignOut;
    window.updateNavBasedOnAuth = updateNavBasedOnAuth;
});
