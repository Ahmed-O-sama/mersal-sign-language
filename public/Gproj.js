// تعريف متغيرات عالمية للوصول إلى وظائف Firebase والخدمات الأخرى
let auth, db;
let registerUser, loginUser, logoutUser, onAuthStateChange, getUserProfile;
let checkApiHealth, detectSign, startContinuousDetection;

// وظيفة للتحقق من وجود الوظائف المطلوبة
function initializeServices() {
    // محاولة الوصول إلى وظائف Firebase
    if (window.firebaseAuth && window.firebaseDb) {
        auth = window.firebaseAuth;
        db = window.firebaseDb;
    }

    // محاولة الوصول إلى وظائف المصادقة
    if (window.registerUser && window.loginUser && window.logoutUser &&
        window.onAuthStateChange && window.getUserProfile) {
        registerUser = window.registerUser;
        loginUser = window.loginUser;
        logoutUser = window.logoutUser;
        onAuthStateChange = window.onAuthStateChange;
        getUserProfile = window.getUserProfile;
    }

    // محاولة الوصول إلى وظائف خدمة النموذج
    if (window.checkApiHealth && window.detectSign && window.startContinuousDetection) {
        checkApiHealth = window.checkApiHealth;
        detectSign = window.detectSign;
        startContinuousDetection = window.startContinuousDetection;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('تم تحميل الصفحة بنجاح');

    // تهيئة الخدمات
    initializeServices();

    // إظهار الصفحة الرئيسية عند التحميل
    showHome();

    // التحقق من حالة API للتطبيق الرئيسي
    checkApiHealth('mainApp')
        .then(health => {
            console.log('حالة API للتطبيق الرئيسي:', health);
            if (health.status === 'running') {
                console.log('API الكشف عن لغة الإشارة متاح');
                // إذا كانت النماذج محملة أو وضع العرض التوضيحي متاح، تمكين ميزات الكشف
                if (health.models.arabic || health.models.asl || health.dummy_mode) {
                    document.getElementById('start-button').disabled = false;

                    // عرض تحذير إذا كان في وضع العرض التوضيحي
                    if (health.dummy_mode) {
                        console.warn('تحذير: تشغيل التطبيق الرئيسي مع كشف وهمي (وضع العرض التوضيحي)');
                        Swal.fire({
                            icon: 'info',
                            title: 'وضع العرض التوضيحي',
                            text: 'خدمة التعرف على لغة الإشارة تعمل في وضع العرض التوضيحي. ستظهر حروف عشوائية للعرض فقط.',
                            confirmButtonColor: '#ff9100'
                        });
                    } else {
                        console.log('تشغيل التطبيق الرئيسي مع كشف حقيقي');
                    }
                } else {
                    console.warn('لم يتم تحميل أي نماذج');
                    Swal.fire({
                        icon: 'warning',
                        title: 'النماذج غير متاحة',
                        text: 'لم يتم تحميل نماذج الكشف عن لغة الإشارة. يرجى المحاولة مرة أخرى لاحقًا.',
                        confirmButtonColor: '#ff9100'
                    });
                }
            } else {
                console.error('API الكشف عن لغة الإشارة غير متاح');
                Swal.fire({
                    icon: 'error',
                    title: 'الخدمة غير متاحة',
                    text: 'خدمة التعرف على لغة الإشارة غير متاحة حاليًا. سيتم استخدام وضع العرض التوضيحي.',
                    confirmButtonColor: '#ff9100'
                });
            }
        })
        .catch(error => {
            console.error('خطأ في التحقق من حالة API:', error);
            Swal.fire({
                icon: 'error',
                title: 'خطأ في الاتصال',
                text: 'تعذر الاتصال بخدمة التعرف على لغة الإشارة. سيتم استخدام وضع العرض التوضيحي.',
                confirmButtonColor: '#ff9100'
            });
        });

    // التحقق من حالة API للتطبيق الصوتي
    checkApiHealth('voiceApp')
        .then(health => {
            console.log('حالة API للتطبيق الصوتي:', health);
            if (health.dummy_mode) {
                console.log('تشغيل التطبيق الصوتي في وضع العرض التوضيحي');
            }
        });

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

    // إعداد أزرار تسجيل الدخول والتسجيل
    const signInButton = document.querySelector('#signin-form button');
    const signUpButton = document.querySelector('#signup-form button');

    if (signInButton) {
        signInButton.addEventListener('click', handleSignIn);
    }

    if (signUpButton) {
        signUpButton.addEventListener('click', handleSignUp);
    }

    // إعداد مراقب حالة المصادقة
    onAuthStateChange((user) => {
        updateNavBasedOnAuth(user);
    });
});

let videoStream = null;
let detectionInterval = null;
let detectedSentence = [];
let currentLanguage = 'arabic';
let stopDetectionFunction = null; // تخزين وظيفة إيقاف الكشف المستمر

// تحديث شريط التنقل بناءً على حالة المصادقة
function updateNavBasedOnAuth(user) {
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

// وظائف التنقل بين الصفحات
function showHome() {
    document.getElementById('home-content').style.display = 'block';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'none';
    document.getElementById('voice-app-content').style.display = 'none';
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
    document.getElementById('voice-app-content').style.display = 'none';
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
    document.getElementById('voice-app-content').style.display = 'none';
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
    document.getElementById('voice-app-content').style.display = 'none';
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById('signup-link').classList.add('active');
    console.log('تم إظهار صفحة الاشتراك');
}

function showProfile() {
    // التحقق من تسجيل الدخول
    if (!auth.currentUser) {
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'يرجى تسجيل الدخول أولاً',
            confirmButtonColor: '#ff9100'
        }).then(() => showLogin());
        return;
    }

    // الحصول على معلومات المستخدم
    getUserProfile().then(user => {
        if (!user) {
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: 'تعذر الحصول على معلومات المستخدم',
                confirmButtonColor: '#ff9100'
            });
            return;
        }

        document.getElementById('home-content').style.display = 'none';
        document.getElementById('app-content').style.display = 'none';
        document.getElementById('login-content').style.display = 'none';
        document.getElementById('signup-content').style.display = 'none';
        document.getElementById('profile-content').style.display = 'block';
        document.getElementById('camera-section').style.display = 'none';
        document.getElementById('voice-app-content').style.display = 'none';
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        document.getElementById('user-profile-link').querySelector('.nav-link').classList.add('active');

        document.getElementById('profile-name').textContent = user.name || "المستخدم";
        document.getElementById('profile-email').textContent = user.email || "غير متوفر";
        document.getElementById('profile-created').textContent = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'غير متوفر';
    });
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

// وظائف المصادقة
async function handleSignIn() {
    console.log('تم استدعاء وظيفة handleSignIn');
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

    try {
        // تسجيل الدخول باستخدام Firebase
        if (typeof loginUser !== 'function') {
            console.error('وظيفة loginUser غير معرفة');
            error.textContent = "حدث خطأ في النظام. يرجى المحاولة مرة أخرى لاحقًا.";
            error.style.display = 'block';
            return;
        }

        const result = await loginUser(email, password);

        if (result.success) {
            Swal.fire({
                icon: 'success',
                title: 'تم تسجيل الدخول بنجاح!',
                text: 'مرحبًا بعودتك، ' + result.user.name,
                confirmButtonColor: '#ff9100'
            }).then(() => {
                showHome();
            });
        } else {
            error.textContent = result.error || "البريد الإلكتروني أو كلمة المرور غير صحيحة";
            error.style.display = 'block';
        }
    } catch (err) {
        console.error('خطأ في تسجيل الدخول:', err);
        error.textContent = "حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.";
        error.style.display = 'block';
    }
}

async function handleSignUp() {
    console.log('تم استدعاء وظيفة handleSignUp');
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    const error = document.getElementById('signup-error');

    error.style.display = 'none';
    error.textContent = '';

    console.log('محاولة إنشاء حساب:', { name, email });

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

    try {
        // تسجيل المستخدم باستخدام Firebase
        if (typeof registerUser !== 'function') {
            console.error('وظيفة registerUser غير معرفة');
            error.textContent = "حدث خطأ في النظام. يرجى المحاولة مرة أخرى لاحقًا.";
            error.style.display = 'block';
            return;
        }

        const result = await registerUser(name, email, password);

        if (result.success) {
            Swal.fire({
                icon: 'success',
                title: 'تم إنشاء الحساب بنجاح!',
                text: 'مرحبًا بك في مرسال، ' + name,
                confirmButtonColor: '#ff9100'
            }).then(() => {
                showHome();
            });
        } else {
            error.textContent = result.error || "حدث خطأ أثناء إنشاء الحساب";
            error.style.display = 'block';
        }
    } catch (err) {
        console.error('خطأ في إنشاء الحساب:', err);
        error.textContent = "حدث خطأ أثناء إنشاء الحساب. يرجى المحاولة مرة أخرى.";
        error.style.display = 'block';
    }
}

async function handleSignOut() {
    const result = await logoutUser();

    if (result.success) {
        Swal.fire({
            icon: 'success',
            title: 'تم تسجيل الخروج بنجاح',
            text: 'نتمنى رؤيتك مرة أخرى قريبًا',
            confirmButtonColor: '#ff9100'
        });
        showHome();
    } else {
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'حدث خطأ أثناء تسجيل الخروج: ' + result.error,
            confirmButtonColor: '#ff9100'
        });
    }
}

// وظائف الكشف عن لغة الإشارة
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

                // الاتصال بخدمة الكشف
                checkApiHealth('mainApp').then(health => {
                    if (health.status === 'running' || health.dummy_mode) {
                        // بدء الكشف المستمر
                        stopDetectionFunction = startContinuousDetection(
                            video,
                            (result) => {
                                if (loading) {
                                    loading.classList.remove('show');
                                }

                                // إضافة الحرف المكتشف إلى الجملة
                                if (result.letter) {
                                    detectedSentence.push(result.letter);
                                    const sentenceElement = document.getElementById('sentence');
                                    if (sentenceElement) {
                                        sentenceElement.textContent = 'الجملة المكتشفة: ' + detectedSentence.join('');
                                    }
                                }
                            },
                            currentLanguage,
                            'mainApp'
                        );
                    } else {
                        // استخدام وضع العرض التوضيحي
                        if (loading) {
                            loading.classList.remove('show');
                        }

                        detectionInterval = setInterval(() => {
                            // إضافة حرف عشوائي للتجربة (اللغة العربية فقط)
                            const letters = ["أ", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي"];
                            const randomLetter = letters[Math.floor(Math.random() * letters.length)];
                            detectedSentence.push(randomLetter);
                            const sentenceElement = document.getElementById('sentence');
                            if (sentenceElement) {
                                sentenceElement.textContent = 'الجملة المكتشفة: ' + detectedSentence.join('');
                            }
                        }, 3000);
                    }
                }).catch(err => {
                    console.error('خطأ في الاتصال بخادم الكشف:', err);
                    if (loading) {
                        loading.classList.remove('show');
                    }

                    // استخدام وضع العرض التوضيحي
                    detectionInterval = setInterval(() => {
                        // إضافة حرف عشوائي للتجربة (اللغة العربية فقط)
                        const letters = ["أ", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي"];
                        const randomLetter = letters[Math.floor(Math.random() * letters.length)];
                        detectedSentence.push(randomLetter);
                        const sentenceElement = document.getElementById('sentence');
                        if (sentenceElement) {
                            sentenceElement.textContent = 'الجملة المكتشفة: ' + detectedSentence.join('');
                        }
                    }, 3000);
                });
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

    if (stopDetectionFunction) {
        stopDetectionFunction();
        stopDetectionFunction = null;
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

async function readSentence() {
    const sentence = detectedSentence.join('').trim();
    if (!sentence) {
        Swal.fire({
            icon: 'warning',
            title: 'لا توجد جملة مكتشفة!',
            text: 'يرجى بدء الكشف أولاً.',
            confirmButtonColor: '#ff9100'
        });
        return;
    }

    console.log('محاولة قراءة:', sentence, 'باللغة:', currentLanguage);

    if (!('speechSynthesis' in window)) {
        Swal.fire({
            icon: 'error',
            title: 'غير مدعوم',
            text: 'متصفحك لا يدعم ميزة تحويل النص إلى كلام. جرب Chrome أو Firefox.',
            confirmButtonColor: '#ff9100'
        });
        return;
    }

    // تنظيف النص حسب اللغة
    let cleanSentence;
    if (currentLanguage === 'arabic') {
        cleanSentence = sentence.replace(/[^\u0600-\u06FF\s]/g, '');
    } else {
        cleanSentence = sentence.replace(/[^A-Za-z\s]/g, '');
    }
    const textToSpeak = cleanSentence || sentence;

    // انتظار تحميل الأصوات
    try {
        const voices = await waitForVoices();

        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.rate = 0.9; // سرعة أبطأ قليلاً

        // اختيار الصوت المناسب حسب اللغة
        let selectedVoice = null;
        if (currentLanguage === 'arabic') {
            selectedVoice = voices.find(voice => voice.lang.includes('ar'));
            utterance.lang = 'ar-SA';
        } else {
            selectedVoice = voices.find(voice => voice.lang.includes('en'));
            utterance.lang = 'en-US';
        }

        if (selectedVoice) {
            utterance.voice = selectedVoice;
            console.log('الصوت المختار:', { name: selectedVoice.name, lang: selectedVoice.lang });
        } else {
            console.warn('لم يتم العثور على أي صوت.');
            Swal.fire({
                icon: 'warning',
                title: 'تحذير',
                text: 'لم يتم العثور على أي صوت متاح للغة المحددة. سيتم استخدام الصوت الافتراضي.',
                confirmButtonColor: '#ff9100'
            });
        }

        speechSynthesis.cancel();
        utterance.onstart = () => console.log('بدء النطق:', textToSpeak);
        utterance.onend = () => console.log('انتهى النطق');
        utterance.onerror = (event) => {
            console.error('خطأ في النطق:', event.error);
            Swal.fire({
                icon: 'error',
                title: 'خطأ في النطق',
                text: `حدث خطأ أثناء النطق: ${event.error}`,
                confirmButtonColor: '#ff9100'
            });
        };

        speechSynthesis.speak(utterance);
    } catch (err) {
        console.error('خطأ في تحميل الأصوات:', err);
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'تعذر تحميل الأصوات. جرب متصفحًا آخر مثل Chrome.',
            confirmButtonColor: '#ff9100'
        });
    }
}

function waitForVoices(timeout = 5000) {
    return new Promise((resolve, reject) => {
        let voices = speechSynthesis.getVoices();
        if (voices.length > 0) {
            resolve(voices);
            return;
        }

        const startTime = Date.now();
        speechSynthesis.onvoiceschanged = () => {
            voices = speechSynthesis.getVoices();
            if (voices.length > 0) {
                resolve(voices);
            }
        };

        setTimeout(() => {
            if (voices.length === 0) {
                reject(new Error('انتهت مهلة تحميل الأصوات.'));
            }
        }, timeout);
    });
}

async function translateSentence() {
    const sentence = detectedSentence.join('').trim();
    if (!sentence) {
        Swal.fire({
            icon: 'warning',
            title: 'لا توجد جملة مكتشفة!',
            text: 'يرجى بدء الكشف أولاً.',
            confirmButtonColor: '#ff9100'
        });
        return;
    }

    console.log('محاولة ترجمة:', sentence, 'من:', currentLanguage);

    // هنا يمكن إضافة اتصال بخدمة ترجمة حقيقية
    // لكن في هذا المثال سنستخدم رسالة بسيطة

    Swal.fire({
        icon: 'info',
        title: 'الترجمة',
        text: `ترجمة الجملة "${sentence}" من اللغة ${currentLanguage === 'arabic' ? 'العربية' : 'الإنجليزية'} إلى اللغة ${currentLanguage === 'arabic' ? 'الإنجليزية' : 'العربية'}`,
        confirmButtonColor: '#ff9100'
    });
}

function toggleLanguage() {
    // تبديل بين اللغة العربية والإنجليزية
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

function showCamera() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'block';
    document.getElementById('voice-app-content').style.display = 'none';

    // بدء الكاميرا
    const camera = document.getElementById('camera');
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            camera.srcObject = stream;
            videoStream = stream;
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
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
    showHome();
}

// تصدير الوظائف للاستخدام في ملفات أخرى
window.showHome = showHome;
window.showApp = showApp;
window.showLogin = showLogin;
window.showSignup = showSignup;
window.showProfile = showProfile;
window.showVoiceApp = showVoiceApp;
window.handleSignIn = handleSignIn;
window.handleSignUp = handleSignUp;
window.handleSignOut = handleSignOut;
window.startDetection = startDetection;
window.stopDetection = stopDetection;
window.resetDetection = resetDetection;
window.readSentence = readSentence;
window.translateSentence = translateSentence;
window.toggleLanguage = toggleLanguage;
window.deleteLastLetter = deleteLastLetter;
window.exitDetection = exitDetection;
window.showCamera = showCamera;
window.stopCameraOnly = stopCameraOnly;

// تصدير وظائف model-service.js للاستخدام في ملفات أخرى
window.checkApiHealth = checkApiHealth;
window.detectSign = detectSign;
window.startContinuousDetection = startContinuousDetection;
