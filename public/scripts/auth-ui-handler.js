/**
 * ملف لربط وظائف المصادقة بواجهة المستخدم
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('تم تحميل معالج واجهة المستخدم للمصادقة');
    
    // الحصول على عناصر واجهة المستخدم
    const signinForm = document.getElementById('signin-form');
    const signinButton = document.getElementById('signin-button');
    const signinEmail = document.getElementById('signin-email');
    const signinPassword = document.getElementById('signin-password');
    const signinError = document.getElementById('signin-error');
    
    const signupForm = document.getElementById('signup-form');
    const signupButton = document.getElementById('signup-button');
    const signupName = document.getElementById('signup-name');
    const signupEmail = document.getElementById('signup-email');
    const signupPassword = document.getElementById('signup-password');
    const signupError = document.getElementById('signup-error');
    
    const signoutButton = document.getElementById('signout-button');
    
    const loginLink = document.getElementById('login-link');
    const signupLink = document.getElementById('signup-link');
    const userProfileLink = document.getElementById('user-profile-link');
    const userNameSpan = document.getElementById('user-name');
    
    const profileName = document.getElementById('profile-name');
    const profileEmail = document.getElementById('profile-email');
    const profileCreated = document.getElementById('profile-created');
    
    // وظيفة تحديث واجهة المستخدم بناءً على حالة تسجيل الدخول
    function updateUIBasedOnAuth(user) {
        console.log('تحديث واجهة المستخدم بناءً على حالة المصادقة:', user ? user.email : 'لا يوجد مستخدم');
        
        if (user) {
            // المستخدم مسجل الدخول
            if (loginLink) loginLink.style.display = 'none';
            if (signupLink) signupLink.style.display = 'none';
            if (userProfileLink) userProfileLink.style.display = 'block';
            
            // تحديث اسم المستخدم
            if (userNameSpan) {
                userNameSpan.textContent = user.displayName || 'المستخدم';
            }
            
            // تحديث صفحة الملف الشخصي
            updateProfilePage(user);
        } else {
            // المستخدم غير مسجل الدخول
            if (loginLink) loginLink.style.display = 'block';
            if (signupLink) signupLink.style.display = 'block';
            if (userProfileLink) userProfileLink.style.display = 'none';
        }
    }
    
    // وظيفة تحديث صفحة الملف الشخصي
    function updateProfilePage(user) {
        if (!user) return;
        
        // تحديث المعلومات الأساسية
        if (profileName) profileName.textContent = user.displayName || 'غير متوفر';
        if (profileEmail) profileEmail.textContent = user.email || 'غير متوفر';
        
        // الحصول على بيانات إضافية من Firestore
        window.firebaseAuth.getUserData(user.uid)
            .then(function(result) {
                if (result.success && result.data) {
                    const userData = result.data;
                    
                    // تحديث تاريخ الإنشاء إذا كان متوفرًا
                    if (profileCreated && userData.createdAt) {
                        const date = userData.createdAt.toDate();
                        const formattedDate = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
                        profileCreated.textContent = formattedDate;
                    }
                }
            })
            .catch(function(error) {
                console.error('خطأ في الحصول على بيانات المستخدم:', error);
            });
    }
    
    // مراقبة حالة تسجيل الدخول
    window.firebaseAuth.onAuthStateChanged(function(user) {
        updateUIBasedOnAuth(user);
    });
    
    // معالجة تسجيل الدخول
    if (signinForm) {
        signinForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = signinEmail.value.trim();
            const password = signinPassword.value.trim();
            
            // إخفاء رسالة الخطأ السابقة
            if (signinError) signinError.textContent = '';
            
            // التحقق من المدخلات
            if (!email || !password) {
                if (signinError) signinError.textContent = 'يرجى ملء جميع الحقول';
                return;
            }
            
            // تعطيل الزر وعرض مؤشر التحميل
            if (signinButton) {
                const originalText = signinButton.textContent;
                signinButton.textContent = 'جارٍ تسجيل الدخول...';
                signinButton.disabled = true;
            }

            // عرض مؤشر التحميل
            Swal.fire({
                title: 'جارٍ تسجيل الدخول...',
                text: 'يرجى الانتظار',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });
            
            // محاولة تسجيل الدخول
            window.firebaseAuth.signIn(email, password)
                .then(function(result) {
                    if (result.success) {
                        // تسجيل الدخول بنجاح
                        console.log('تم تسجيل الدخول بنجاح!');
                        
                        Swal.fire({
                            icon: 'success',
                            title: 'تم تسجيل الدخول بنجاح!',
                            text: 'مرحبًا بعودتك، ' + (result.user.displayName || 'المستخدم'),
                            confirmButtonColor: '#ff9100'
                        }).then(() => {
                            // إعادة تعيين النموذج
                            if (signinForm) signinForm.reset();
                            
                            // الانتقال إلى الصفحة الرئيسية
                            if (typeof showHome === 'function') {
                                showHome();
                            }
                        });
                    } else {
                        // فشل تسجيل الدخول
                        console.error('فشل تسجيل الدخول:', result.error);
                        
                        Swal.fire({
                            icon: 'error',
                            title: 'فشل تسجيل الدخول',
                            text: result.error,
                            confirmButtonColor: '#ff9100'
                        });
                        
                        if (signinError) signinError.textContent = result.error;
                    }
                })
                .catch(function(error) {
                    console.error('خطأ غير متوقع أثناء تسجيل الدخول:', error);
                    
                    Swal.fire({
                        icon: 'error',
                        title: 'خطأ غير متوقع',
                        text: 'حدث خطأ غير متوقع أثناء محاولة تسجيل الدخول',
                        confirmButtonColor: '#ff9100'
                    });
                    
                    if (signinError) signinError.textContent = 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                })
                .finally(function() {
                    // إعادة تفعيل الزر
                    if (signinButton) {
                        signinButton.textContent = 'تسجيل الدخول';
                        signinButton.disabled = false;
                    }
                    
                    // إغلاق مؤشر التحميل إذا كان لا يزال مفتوحًا
                    if (Swal.isLoading()) {
                        Swal.close();
                    }
                });
        });
    }
    
    // معالجة إنشاء حساب جديد
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = signupName.value.trim();
            const email = signupEmail.value.trim();
            const password = signupPassword.value.trim();
            
            // إخفاء رسالة الخطأ السابقة
            if (signupError) signupError.textContent = '';
            
            // التحقق من المدخلات
            if (!name || !email || !password) {
                if (signupError) signupError.textContent = 'يرجى ملء جميع الحقول';
                return;
            }
            
            if (name.length < 2) {
                if (signupError) signupError.textContent = 'الاسم يجب أن يكون حرفين على الأقل';
                return;
            }
            
            if (!email.includes('@')) {
                if (signupError) signupError.textContent = 'يرجى إدخال بريد إلكتروني صالح';
                return;
            }
            
            if (password.length < 6) {
                if (signupError) signupError.textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
                return;
            }
            
            // تعطيل الزر وعرض مؤشر التحميل
            if (signupButton) {
                const originalText = signupButton.textContent;
                signupButton.textContent = 'جارٍ إنشاء الحساب...';
                signupButton.disabled = true;
            }
            
            // عرض مؤشر التحميل
            Swal.fire({
                title: 'جارٍ إنشاء الحساب...',
                text: 'يرجى الانتظار',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });
            
            // بيانات المستخدم الإضافية
            const userData = {
                displayName: name,
                role: 'user',
                preferences: {
                    language: 'ar',
                    notifications: true
                }
            };
            
            // محاولة إنشاء حساب جديد
            window.firebaseAuth.signUp(email, password, userData)
                .then(function(result) {
                    if (result.success) {
                        // إنشاء الحساب بنجاح
                        console.log('تم إنشاء الحساب بنجاح!');
                        
                        Swal.fire({
                            icon: 'success',
                            title: 'تم إنشاء الحساب بنجاح!',
                            text: 'مرحبًا بك في مرسال، ' + name,
                            confirmButtonColor: '#ff9100'
                        }).then(() => {
                            // إعادة تعيين النموذج
                            if (signupForm) signupForm.reset();
                            
                            // الانتقال إلى الصفحة الرئيسية
                            if (typeof showHome === 'function') {
                                showHome();
                            }
                        });
                    } else {
                        // فشل إنشاء الحساب
                        console.error('فشل إنشاء الحساب:', result.error);
                        
                        Swal.fire({
                            icon: 'error',
                            title: 'فشل إنشاء الحساب',
                            text: result.error,
                            confirmButtonColor: '#ff9100'
                        });
                        
                        if (signupError) signupError.textContent = result.error;
                    }
                })
                .catch(function(error) {
                    console.error('خطأ غير متوقع أثناء إنشاء الحساب:', error);
                    
                    Swal.fire({
                        icon: 'error',
                        title: 'خطأ غير متوقع',
                        text: 'حدث خطأ غير متوقع أثناء محاولة إنشاء الحساب',
                        confirmButtonColor: '#ff9100'
                    });
                    
                    if (signupError) signupError.textContent = 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                })
                .finally(function() {
                    // إعادة تفعيل الزر
                    if (signupButton) {
                        signupButton.textContent = 'إنشاء حساب';
                        signupButton.disabled = false;
                    }
                    
                    // إغلاق مؤشر التحميل إذا كان لا يزال مفتوحًا
                    if (Swal.isLoading()) {
                        Swal.close();
                    }
                });
        });
    }
    
    // معالجة تسجيل الخروج
    if (signoutButton) {
        signoutButton.addEventListener('click', function() {
            // عرض مؤشر التحميل
            Swal.fire({
                title: 'جارٍ تسجيل الخروج...',
                text: 'يرجى الانتظار',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });
            
            window.firebaseAuth.signOut()
                .then(function(result) {
                    if (result.success) {
                        // تسجيل الخروج بنجاح
                        Swal.fire({
                            icon: 'success',
                            title: 'تم تسجيل الخروج بنجاح',
                            text: 'نتمنى رؤيتك مرة أخرى قريبًا',
                            confirmButtonColor: '#ff9100'
                        }).then(() => {
                            if (typeof showHome === 'function') {
                                showHome();
                            }
                        });
                    } else {
                        // فشل تسجيل الخروج
                        Swal.fire({
                            icon: 'error',
                            title: 'خطأ',
                            text: result.error || 'حدث خطأ أثناء تسجيل الخروج',
                            confirmButtonColor: '#ff9100'
                        });
                    }
                })
                .catch(function(error) {
                    console.error('خطأ غير متوقع أثناء تسجيل الخروج:', error);
                    
                    Swal.fire({
                        icon: 'error',
                        title: 'خطأ غير متوقع',
                        text: 'حدث خطأ غير متوقع أثناء محاولة تسجيل الخروج',
                        confirmButtonColor: '#ff9100'
                    });
                })
                .finally(function() {
                    // إغلاق مؤشر التحميل إذا كان لا يزال مفتوحًا
                    if (Swal.isLoading()) {
                        Swal.close();
                    }
                });
        });
    }
});