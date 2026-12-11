// نسخة بسيطة من Gproj.js بدون استيرادات

document.addEventListener('DOMContentLoaded', () => {
    console.log('تم تحميل الصفحة بنجاح');
    // إظهار الصفحة الرئيسية عند التحميل
    showHome();

    // تحديث قائمة التنقل بناءً على حالة تسجيل الدخول
    updateNavBasedOnAuth();

    // إعداد أزرار التطبيق
    const startButton = document.getElementById('start-button');
    const stopButton = document.getElementById('stop-button');
    const resetButton = document.getElementById('reset-button');
    const readButton = document.getElementById('read-button');
    const translateButton = document.getElementById('translate-button');
    const languageButton = document.getElementById('language-button');
    const deleteButton = document.getElementById('delete-button');
    const exitButton = document.getElementById('exit-button');
    const userProfileLink = document.getElementById('user-profile-link');
    // إعداد زر التطبيق الصوتي
    const voiceAppLink = document.getElementById('voice-app-link');
    // إعداد أزرار تسجيل الدخول والاشتراك
    const signinButton = document.getElementById('signin-button');
    const signupButton = document.getElementById('signup-button');
    const signoutButton = document.getElementById('signout-button');

    if (startButton) startButton.addEventListener('click', startDetection);
    if (stopButton) stopButton.addEventListener('click', stopDetection);
    if (resetButton) resetButton.addEventListener('click', resetDetection);
    if (readButton) readButton.addEventListener('click', readSentence);
    if (translateButton) translateButton.addEventListener('click', translateSentence);
    if (languageButton) languageButton.addEventListener('click', toggleLanguage);
    if (deleteButton) deleteButton.addEventListener('click', deleteLastLetter);
    if (exitButton) exitButton.addEventListener('click', exitDetection);
    if (userProfileLink) userProfileLink.addEventListener('click', showProfile);
    // ربط زر التطبيق الصوتي
    if (voiceAppLink) voiceAppLink.addEventListener('click', showVoiceApp);
    // ربط أزرار تسجيل الدخول والاشتراك
    if (signinButton) signinButton.addEventListener('click', handleSignIn);
    if (signupButton) signupButton.addEventListener('click', handleSignUp);
    if (signoutButton) signoutButton.addEventListener('click', handleSignOut);

    // إضافة مستمع حدث للزر "تحويل الفيديو إلى نص" في الصفحة الرئيسية
    const videoToTextButton = document.querySelector('.service-card.middle-card .btn-try');
    if (videoToTextButton) {
        videoToTextButton.addEventListener('click', function() {
            // بدلاً من استدعاء showCamera() سنقوم بفتح صفحة التطبيق مباشرة
            showApp();
            // بدء الكشف بعد فتح صفحة التطبيق
            setTimeout(() => {
                if (!videoStream) { // نتأكد أن الكشف لم يبدأ بعد
                    startDetection();
                }
            }, 1000); // انتظر ثانية واحدة لتأكد من تحميل الصفحة
        });
    }
});

let videoStream = null;
let detectionInterval = null;
let detectedSentence = [];
let currentLanguage = 'arabic';

// وظائف إدارة المستخدمين المبسطة
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

function saveUser(user) {
    const users = getUsers();
    // تحقق مما إذا كان البريد الإلكتروني موجودًا بالفعل
    const existingUserIndex = users.findIndex(u => u.email === user.email);

    if (existingUserIndex >= 0) {
        // تحديث المستخدم الموجود
        users[existingUserIndex] = user;
    } else {
        // إضافة مستخدم جديد
        users.push(user);
    }

    localStorage.setItem('users', JSON.stringify(users));
}

function findUserByEmail(email) {
    const users = getUsers();
    return users.find(user => user.email === email);
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

function setCurrentUser(user) {
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        localStorage.removeItem('currentUser');
    }
}

function updateNavBasedOnAuth() {
    // استخدام Firebase بدلاً من التخزين المحلي
    if (typeof firebase !== 'undefined' && firebase.auth) {
        // سيتم التعامل مع حالة المصادقة من خلال check-auth.js
        console.log('تم تفويض التحقق من المصادقة إلى check-auth.js');
    } else {
        console.error('Firebase غير متاح، الرجوع إلى التخزين المحلي');
        // الرجوع إلى التخزين المحلي كاحتياطي
        const user = getCurrentUser();
        const loginLink = document.getElementById('login-link');
        const signupLink = document.getElementById('signup-link');
        const userProfileLink = document.getElementById('user-profile-link');
        const userNameSpan = document.getElementById('user-name');

        if (user) {
            if (loginLink) loginLink.style.display = 'none';
            if (signupLink) signupLink.style.display = 'none';
            if (userProfileLink) userProfileLink.style.display = 'block';
            if (userNameSpan) userNameSpan.textContent = user.name;
            console.log('تم إظهار أيقونة المستخدم:', user.name);
        } else {
            if (loginLink) loginLink.style.display = 'block';
            if (signupLink) signupLink.style.display = 'block';
            if (userProfileLink) userProfileLink.style.display = 'none';
            console.log('تم إخفاء أيقونة المستخدم');
        }
    }
}

function showHome() {
    document.getElementById('home-content').style.display = 'block';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('home-link').classList.add('active');
    stopDetection();
}

function showApp() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'block';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('app-link').classList.add('active');
}

function showLogin() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'block';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('login-link').classList.add('active');
    console.log('تم إظهار صفحة تسجيل الدخول');
}

function showSignup() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'block';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('signup-link').classList.add('active');
    console.log('تم إظهار صفحة الاشتراك');
}

function showProfile() {
    // استخدام Firebase بدلاً من التخزين المحلي
    if (typeof firebase !== 'undefined' && firebase.auth) {
        const firebaseUser = firebase.auth().currentUser;
        if (!firebaseUser) {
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
        document.getElementById('login-content').style.display = 'none';
        document.getElementById('signup-content').style.display = 'none';
        document.getElementById('profile-content').style.display = 'block';
        document.getElementById('camera-section').style.display = 'none';
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        document.getElementById('user-profile-link').querySelector('.nav-link').classList.add('active');

        document.getElementById('profile-name').textContent = firebaseUser.displayName || "المستخدم";
        document.getElementById('profile-email').textContent = firebaseUser.email || "غير متوفر";
        document.getElementById('profile-created').textContent = firebaseUser.metadata.creationTime || 'غير متوفر';
    } else {
        // الرجوع إلى التخزين المحلي كاحتياطي
        const user = getCurrentUser();
        if (!user) {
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
        document.getElementById('login-content').style.display = 'none';
        document.getElementById('signup-content').style.display = 'none';
        document.getElementById('profile-content').style.display = 'block';
        document.getElementById('camera-section').style.display = 'none';
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        document.getElementById('user-profile-link').querySelector('.nav-link').classList.add('active');

        document.getElementById('profile-name').textContent = user.name || "المستخدم";
        document.getElementById('profile-email').textContent = user.email || "غير متوفر";
        document.getElementById('profile-created').textContent = user.createdAt || 'غير متوفر';
    }
}

function showCamera() {
    // بدلاً من إظهار قسم الكاميرا المنفصل، سنستخدم وظيفة showApp للانتقال إلى صفحة التطبيق
    showApp();

    // بدء الكشف تلقائيًا
    setTimeout(() => {
        if (!videoStream) {
            startDetection();
        }
    }, 1000);
}
function startCamera() {
    const video = document.getElementById('camera');
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.srcObject = stream;
        })
        .catch(err => {
            console.error('خطأ في الوصول إلى الكاميرا:', err);
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: 'تعذر الوصول إلى الكاميرا. تأكد من منح الأذونات اللازمة.',
                confirmButtonColor: '#ff9100'
            });
        });
}

function stopCameraOnly() {
    const video = document.getElementById('camera');
    const stream = video.srcObject;
    if (stream) {
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        video.srcObject = null;
    }
}

function handleSignIn() {
    const email = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value.trim();
    const error = document.getElementById('signin-error');

    error.style.display = 'none';
    error.textContent = '';

    console.log('محاولة تسجيل الدخول:', { email });

    if (!email || !password) {
        error.textContent = 'يرجى ملء جميع الحقول';
        error.style.display = 'block';
        return;
    }

    // استخدام Firebase بدلاً من التخزين المحلي
    if (typeof firebase !== 'undefined' && firebase.auth) {
        // تعطيل الزر وعرض مؤشر التحميل
        const signinButton = document.getElementById('signin-button');
        if (signinButton) {
            signinButton.textContent = 'جارٍ تسجيل الدخول...';
            signinButton.disabled = true;
        }

        firebase.auth().signInWithEmailAndPassword(email, password)
            .then((userCredential) => {
                // تم تسجيل الدخول بنجاح
                const user = userCredential.user;
                console.log('تم تسجيل الدخول بنجاح باستخدام Firebase:', user.email);

                Swal.fire({
                    icon: 'success',
                    title: 'تم تسجيل الدخول بنجاح!',
                    text: 'مرحبًا بعودتك، ' + (user.displayName || user.email),
                    confirmButtonColor: '#ff9100'
                }).then(() => {
                    showHome();
                });
            })
            .catch((error) => {
                console.error('خطأ في تسجيل الدخول باستخدام Firebase:', error);

                // عرض رسالة الخطأ المناسبة
                if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                    error.textContent = "البريد الإلكتروني أو كلمة المرور غير صحيحة";
                } else if (error.code === 'auth/invalid-email') {
                    error.textContent = "البريد الإلكتروني غير صالح";
                } else {
                    error.textContent = "حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.";
                }
                error.style.display = 'block';
            })
            .finally(() => {
                // إعادة تفعيل الزر
                if (signinButton) {
                    signinButton.textContent = 'تسجيل الدخول';
                    signinButton.disabled = false;
                }
            });
    } else {
        // الرجوع إلى التخزين المحلي كاحتياطي
        const user = findUserByEmail(email);

        if (user && user.password === password) {
            setCurrentUser(user);
            updateNavBasedOnAuth();

            Swal.fire({
                icon: 'success',
                title: 'تم تسجيل الدخول بنجاح!',
                text: 'مرحبًا بعودتك، ' + user.name,
                confirmButtonColor: '#ff9100'
            }).then(() => {
                showHome();
            });
        } else {
            error.textContent = "البريد الإلكتروني أو كلمة المرور غير صحيحة";
            error.style.display = 'block';
        }
    }
}

function handleSignUp() {
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    const error = document.getElementById('signup-error');

    error.style.display = 'none';
    error.textContent = '';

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

    // استخدام Firebase بدلاً من التخزين المحلي
    if (typeof firebase !== 'undefined' && firebase.auth) {
        // تعطيل الزر وعرض مؤشر التحميل
        const signupButton = document.getElementById('signup-button');
        if (signupButton) {
            signupButton.textContent = 'جارٍ إنشاء الحساب...';
            signupButton.disabled = true;
        }

        firebase.auth().createUserWithEmailAndPassword(email, password)
            .then((userCredential) => {
                // تم إنشاء الحساب بنجاح
                const user = userCredential.user;

                // تحديث اسم المستخدم
                return user.updateProfile({
                    displayName: name
                }).then(() => {
                    console.log('تم إنشاء الحساب بنجاح باستخدام Firebase:', user.email);

                    Swal.fire({
                        icon: 'success',
                        title: 'تم إنشاء الحساب بنجاح!',
                        text: 'مرحبًا بك في مرسال، ' + name,
                        confirmButtonColor: '#ff9100'
                    }).then(() => {
                        showHome();
                    });
                });
            })
            .catch((error) => {
                console.error('خطأ في إنشاء الحساب باستخدام Firebase:', error);

                // عرض رسالة الخطأ المناسبة
                if (error.code === 'auth/email-already-in-use') {
                    error.textContent = "البريد الإلكتروني مستخدم بالفعل";
                } else if (error.code === 'auth/invalid-email') {
                    error.textContent = "البريد الإلكتروني غير صالح";
                } else if (error.code === 'auth/weak-password') {
                    error.textContent = "كلمة المرور ضعيفة جدًا";
                } else {
                    error.textContent = "حدث خطأ أثناء إنشاء الحساب. يرجى المحاولة مرة أخرى.";
                }
                error.style.display = 'block';
            })
            .finally(() => {
                // إعادة تفعيل الزر
                if (signupButton) {
                    signupButton.textContent = 'إنشاء حساب';
                    signupButton.disabled = false;
                }
            });
    } else {
        // الرجوع إلى التخزين المحلي كاحتياطي
        // تحقق مما إذا كان المستخدم موجودًا بالفعل
        const existingUser = findUserByEmail(email);
        if (existingUser) {
            error.textContent = 'البريد الإلكتروني مستخدم بالفعل';
            error.style.display = 'block';
            return;
        }

        // إنشاء مستخدم جديد
        const newUser = {
            name: name,
            email: email,
            password: password,
            createdAt: new Date().toLocaleDateString()
        };

        // حفظ المستخدم
        saveUser(newUser);
        setCurrentUser(newUser);
        updateNavBasedOnAuth();

        Swal.fire({
            icon: 'success',
            title: 'تم إنشاء الحساب بنجاح!',
            text: 'مرحبًا بك في مرسال، ' + name,
            confirmButtonColor: '#ff9100'
        }).then(() => {
            showHome();
        });
    }
}

function handleSignOut() {
    // استخدام Firebase بدلاً من التخزين المحلي
    if (typeof firebase !== 'undefined' && firebase.auth) {
        firebase.auth().signOut()
            .then(function() {
                console.log('تم تسجيل الخروج بنجاح من Firebase');
                showHome();

                Swal.fire({
                    icon: 'success',
                    title: 'تم تسجيل الخروج بنجاح',
                    text: 'نتمنى رؤيتك مرة أخرى قريبًا',
                    confirmButtonColor: '#ff9100'
                });
            })
            .catch(function(error) {
                console.error('خطأ في تسجيل الخروج من Firebase:', error);

                // الرجوع إلى التخزين المحلي كاحتياطي
                setCurrentUser(null);
                updateNavBasedOnAuth();
                showHome();

                Swal.fire({
                    icon: 'success',
                    title: 'تم تسجيل الخروج بنجاح',
                    text: 'نتمنى رؤيتك مرة أخرى قريبًا',
                    confirmButtonColor: '#ff9100'
                });
            });
    } else {
        // الرجوع إلى التخزين المحلي كاحتياطي
        setCurrentUser(null);
        updateNavBasedOnAuth();
        showHome();

        Swal.fire({
            icon: 'success',
            title: 'تم تسجيل الخروج بنجاح',
            text: 'نتمنى رؤيتك مرة أخرى قريبًا',
            confirmButtonColor: '#ff9100'
        });
    }
}

function startDetection() {
    const video = document.getElementById('video');
    const startButton = document.getElementById('start-button');
    const stopButton = document.getElementById('stop-button');
    const loading = document.getElementById('loading');

    if (loading) {
        loading.classList.add('show');
    }

    try {
        navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
            .then(stream => {
                video.srcObject = stream;
                videoStream = stream;
                if (startButton) startButton.disabled = true;
                if (stopButton) stopButton.disabled = false;

                // محاولة الاتصال بالخادم للكشف
                try {
                    // بديل للاتصال بالخادم - يضيف حروف عشوائية
                detectionInterval = setInterval(() => {
                        if (loading) {
                            loading.classList.remove('show');
                        }

                    // إضافة حرف عشوائي للتجربة
                    const letters = ["أ", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر"];
                    const randomLetter = letters[Math.floor(Math.random() * letters.length)];
                    detectedSentence.push(randomLetter);
    const sentenceElement = document.getElementById('sentence');
                        if (sentenceElement) {
                            sentenceElement.textContent = 'الجملة المكتشفة: ' + detectedSentence.join('');
}
                    }, 3000);
                } catch (e) {
                    console.error('خطأ في الاتصال بخادم الكشف:', e);
                    if (loading) {
                        loading.classList.remove('show');
                    }
                }
            })
            .catch(err => {
                console.error('خطأ في الوصول إلى الكاميرا:', err);
                if (loading) {
                    loading.classList.remove('show');
                }

                Swal.fire({
                    icon: 'error',
                    title: 'خطأ',
                    text: 'تعذر الوصول إلى الكاميرا. تأكد من منح الأذونات اللازمة.',
                    confirmButtonColor: '#ff9100'
                });
            });
    } catch (error) {
        console.error('خطأ في بدء الكشف:', error);
        if (loading) {
            loading.classList.remove('show');
        }
    }
}
function stopDetection() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
    if (detectionInterval) {
        clearInterval(detectionInterval);
        detectionInterval = null;
    }

    const video = document.getElementById('video');
    if (video) video.srcObject = null;

    const startButton = document.getElementById('start-button');
    const stopButton = document.getElementById('stop-button');
    if (startButton) startButton.disabled = false;
    if (stopButton) stopButton.disabled = true;
}

function resetDetection() {
    detectedSentence = [];
    const sentenceElement = document.getElementById('sentence');
    if (sentenceElement) sentenceElement.textContent = 'الجملة المكتشفة: ';
}

function readSentence() {
    const sentence = detectedSentence.join('');
    if (!sentence) {
        alert('لا توجد جملة مكتشفة');
        return;
}

    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.lang = 'ar-SA';
        speechSynthesis.speak(utterance);
    } else {
        alert('متصفحك لا يدعم ميزة تحويل النص إلى كلام');
    }
}

function translateSentence() {
    const sentence = detectedSentence.join('');
    if (!sentence) {
        alert('لا توجد جملة مكتشفة');
        return;
    }

    alert(`ترجمة الجملة "${sentence}" إلى اللغة ${currentLanguage === 'arabic' ? 'الإنجليزية' : 'العربية'}`);
}

function toggleLanguage() {
    currentLanguage = currentLanguage === 'arabic' ? 'english' : 'arabic';
    const languageButton = document.getElementById('language-button');
    if (languageButton) {
        languageButton.textContent = currentLanguage === 'arabic' ? 'تبديل إلى الإنجليزية' : 'تبديل إلى العربية';
    }
    resetDetection();
}

function deleteLastLetter() {
    detectedSentence.pop();
    const sentenceElement = document.getElementById('sentence');
    if (sentenceElement) sentenceElement.textContent = 'الجملة المكتشفة: ' + detectedSentence.join('');
}

function exitDetection() {
    stopDetection();
    showHome();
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
