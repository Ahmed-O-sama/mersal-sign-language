document.addEventListener('DOMContentLoaded', () => {
    console.log('تم تحميل الصفحة بنجاح');
    // إظهار الصفحة الرئيسية عند التحميل
    showHome();

    // Check if the API is available
    checkApiHealth()
        .then(health => {
            console.log('API Health:', health);
            if (health.status === 'running') {
                console.log('Sign detection API is available');
                // If models are loaded or dummy mode is available, enable detection features
                if (health.models.arabic || health.models.asl || health.dummy_mode) {
    document.getElementById('start-button').disabled = false;

                    // Show warning if in dummy mode
                    if (health.dummy_mode) {
                        console.warn('Warning: Running with dummy detection (demo mode)');
    Swal.fire({
                            icon: 'info',
                            title: 'وضع العرض التوضيحي',
                            text: 'خدمة التعرف على لغة الإشارة تعمل في وضع العرض التوضيحي. ستظهر حروف عشوائية للعرض فقط.',
        confirmButtonColor: '#ff9100'
    });
                    }
                }
            }
        })
        .catch(error => {
            console.warn('Sign detection API is not available:', error);
            document.getElementById('start-button').disabled = true;
            // Show a warning that sign detection might not work
        Swal.fire({
                icon: 'warning',
                title: 'تنبيه',
                text: 'خدمة التعرف على لغة الإشارة غير متصلة. بعض الميزات قد لا تعمل.',
            confirmButtonColor: '#ff9100'
            });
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

    startButton.addEventListener('click', startDetection);
    stopButton.addEventListener('click', stopDetection);
    resetButton.addEventListener('click', resetDetection);
    readButton.addEventListener('click', readSentence);
    translateButton.addEventListener('click', translateSentence);
    languageButton.addEventListener('click', toggleLanguage);
    deleteButton.addEventListener('click', deleteLastLetter);
    exitButton.addEventListener('click', exitDetection);
    userProfileLink.addEventListener('click', showProfile);

    // تحميل الأصوات عند بدء التشغيل
    if ('speechSynthesis' in window) {
        speechSynthesis.onvoiceschanged = () => {
            console.log('الأصوات المتوفرة:', speechSynthesis.getVoices().map(v => ({ name: v.name, lang: v.lang })));
        };
        speechSynthesis.getVoices(); // تحميل الأصوات مبكرًا
        } else {
        console.warn('واجهة SpeechSynthesis غير مدعومة في هذا المتصفح.');
        }

    // Setup Firebase auth state listener
    onAuthStateChange((user) => {
        updateNavBasedOnAuth(user);
    });
});

// Import Firebase auth functions at the top of the file
import { registerUser, loginUser, logoutUser, onAuthStateChange, getUserProfile } from './auth.js';
// Import model service for sign language detection
import { checkApiHealth, detectSign, startContinuousDetection } from './model-service.js';

let videoStream = null;
let detectionInterval = null;
let detectedSentence = [];
let currentLanguage = 'arabic';
let stopDetectionFunction = null; // Store the function to stop continuous detection

function updateNavBasedOnAuth(user) {
    const loginLink = document.getElementById('login-link');
    const signupLink = document.getElementById('signup-link');
    const userProfileLink = document.getElementById('user-profile-link');
    const userNameSpan = document.getElementById('user-name');

    if (user) {
        loginLink.style.display = 'none';
        signupLink.style.display = 'none';
        userProfileLink.style.display = 'block';

        // Get user display name
        if (user.displayName) {
            userNameSpan.textContent = user.displayName;
        } else {
            getUserProfile(user.uid).then(result => {
                if (result.success && result.profile.displayName) {
                    userNameSpan.textContent = result.profile.displayName;
                } else {
                    userNameSpan.textContent = 'المستخدم';
                }
            }).catch(error => {
                userNameSpan.textContent = 'المستخدم';
                console.error("Error getting profile:", error);
            });
        }

        console.log('تم إظهار أيقونة المستخدم:', user.email);
    } else {
        loginLink.style.display = 'block';
        signupLink.style.display = 'block';
        userProfileLink.style.display = 'none';
        console.log('تم إخفاء أيقونة المستخدم');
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

    // Get user profile from Firestore
    getUserProfile(user.uid).then(result => {
        if (result.success) {
            document.getElementById('profile-name').textContent = result.profile.displayName || user.displayName || 'المستخدم';
            document.getElementById('profile-email').textContent = user.email;
            document.getElementById('profile-created').textContent =
                result.profile.createdAt ? new Date(result.profile.createdAt).toLocaleDateString() : 'غير متوفر';
            console.log('تم عرض صفحة الملف الشخصي:', result.profile);
        } else {
            document.getElementById('profile-name').textContent = user.displayName || 'المستخدم';
            document.getElementById('profile-email').textContent = user.email;
            document.getElementById('profile-created').textContent = 'غير متوفر';
            console.warn('تعذر جلب بيانات الملف الشخصي:', result.error);
        }
    }).catch(err => {
        console.error('خطأ في جلب بيانات المستخدم:', err);
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'تعذر جلب بيانات الملف الشخصي',
            confirmButtonColor: '#ff9100'
        });
    });
}

function showCamera() {
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('login-content').style.display = 'none';
    document.getElementById('signup-content').style.display = 'none';
    document.getElementById('profile-content').style.display = 'none';
    document.getElementById('camera-section').style.display = 'block';
    startCamera();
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

async function handleSignIn() {
    const email = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value.trim();
    const error = document.getElementById('signin-error');

    error.style.display = 'none';
    error.textContent = '';

    console.log('محاولة تسجيل الدخول:', { email });

    if (!email || !password) {
        error.textContent = 'يرجى ملء جميع الحقول';
        error.style.display = 'block';
        console.log('خطأ: حقول مفقودة');
        return;
    }

    if (!email.includes('@')) {
        error.textContent = 'يرجى إدخال بريد إلكتروني صالح';
        error.style.display = 'block';
        console.log('خطأ: بريد إلكتروني غير صالح');
        return;
    }

    if (password.length < 6) {
        error.textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        error.style.display = 'block';
        console.log('خطأ: كلمة المرور قصيرة جدًا');
        return;
    }

    try {
        const result = await loginUser(email, password);

        if (!result.success) {
            error.textContent = result.error || 'خطأ غير معروف أثناء تسجيل الدخول';
            error.style.display = 'block';
            console.log('خطأ في تسجيل الدخول:', result.error);
            return;
        }

        Swal.fire({
            icon: 'success',
            title: 'تم تسجيل الدخول!',
            text: 'مرحبًا بك في مرسال',
            confirmButtonColor: '#ff9100'
        }).then(() => {
            showHome();
        });
    } catch (err) {
        console.error('خطأ في تسجيل الدخول:', err);
        error.textContent = 'خطأ في الاتصال: ' + err.message;
        error.style.display = 'block';
    }
}

async function handleSignUp() {
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    const error = document.getElementById('signup-error');

    error.style.display = 'none';
    error.textContent = '';

    console.log('محاولة الاشتراك:', { name, email });

    if (!name || !email || !password) {
        error.textContent = 'يرجى ملء جميع الحقول';
        error.style.display = 'block';
        console.log('خطأ: حقول مفقودة');
        return;
    }

    if (name.length < 2) {
        error.textContent = 'الاسم يجب أن يكون حرفين على الأقل';
        error.style.display = 'block';
        console.log('خطأ: الاسم قصير جدًا');
        return;
    }

    if (!email.includes('@')) {
        error.textContent = 'يرجى إدخال بريد إلكتروني صالح';
        error.style.display = 'block';
        console.log('خطأ: بريد إلكتروني غير صالح');
        return;
    }

    if (password.length < 6) {
        error.textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        error.style.display = 'block';
        console.log('خطأ: كلمة المرور قصيرة جدًا');
        return;
    }

    try {
        const result = await registerUser(email, password, {
            displayName: name,
            createdAt: new Date().toISOString()
        });

        if (!result.success) {
            error.textContent = result.error || 'خطأ غير معروف أثناء إنشاء الحساب';
            error.style.display = 'block';
            console.log('خطأ في الاشتراك:', result.error);
            return;
        }

        Swal.fire({
            icon: 'success',
            title: 'تم إنشاء الحساب!',
            text: 'مرحبًا بك في مرسال، تم تسجيل دخولك تلقائياً',
            confirmButtonColor: '#ff9100'
        }).then(() => {
            document.getElementById('signup-name').value = '';
            document.getElementById('signup-email').value = '';
            document.getElementById('signup-password').value = '';
            showHome();
        });
    } catch (err) {
        console.error('خطأ في الاشتراك:', err);
        error.textContent = 'خطأ في الاتصال: ' + err.message;
        error.style.display = 'block';
    }
}

function handleSignOut() {
    logoutUser().then(() => {
        Swal.fire({
            icon: 'success',
            title: 'تم تسجيل الخروج!',
            text: 'تم تسجيل خروجك بنجاح',
            confirmButtonColor: '#ff9100'
        }).then(() => {
            showHome();
        });
    }).catch(error => {
        console.error('خطأ في تسجيل الخروج:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'حدث خطأ أثناء تسجيل الخروج',
            confirmButtonColor: '#ff9100'
        });
    });
}

function startDetection() {
    const video = document.getElementById('video');
    const startButton = document.getElementById('start-button');
    const stopButton = document.getElementById('stop-button');
    const loading = document.getElementById('loading');
    const outputImage = document.getElementById('output-image');

    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, frameRate: 30 } })
        .then(stream => {
            video.srcObject = stream;
            videoStream = stream;
            startButton.disabled = true;
            stopButton.disabled = false;
            loading.classList.add('show');
            video.style.display = 'block';
            outputImage.style.display = 'none';

            // Start continuous detection using our model service
            stopDetectionFunction = startContinuousDetection(
                video,
                result => {
                    // Handle detection results
                    if (result.error) {
                        console.error('Detection error:', result.error);
                        loading.classList.remove('show');
                        Swal.fire({
                            icon: 'error',
                            title: 'خطأ',
                            text: 'حدث خطأ أثناء الكشف: ' + result.error,
                            confirmButtonColor: '#ff9100'
                        });
                        return;
                    }

                    if (result.detected_letters && result.detected_letters.length > 0) {
                        detectedSentence.push(...result.detected_letters);
                        document.getElementById('sentence').textContent = 'الجملة المكتشفة: ' + detectedSentence.join('');
                        console.log('الكلمات المكتشفة:', detectedSentence);
                    }

                    loading.classList.remove('show');
                },
                currentLanguage, // 'arabic' or 'english'
                2000 // Detection interval in ms
            );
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

function stopDetection() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
        document.getElementById('video').srcObject = null;
    }

    // Stop the continuous detection if it's running
    if (stopDetectionFunction) {
        stopDetectionFunction();
        stopDetectionFunction = null;
    }

    document.getElementById('start-button').disabled = false;
    document.getElementById('stop-button').disabled = true;
    document.getElementById('loading').classList.remove('show');
    document.getElementById('video').style.display = 'block';
    document.getElementById('output-image').style.display = 'none';
}

function resetDetection() {
    detectedSentence = [];
    document.getElementById('sentence').textContent = 'الجملة المكتشفة: ';
    document.getElementById('video').style.display = 'block';
    document.getElementById('output-image').style.display = 'none';
    Swal.fire({
        icon: 'success',
        title: 'تم إعادة تعيين الجملة!',
        showConfirmButton: false,
        timer: 1500,
        confirmButtonColor: '#ff9100'
    });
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

function readSentence() {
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

    const cleanSentence = currentLanguage === 'arabic' ? sentence.replace(/[^\u0600-\u06FF\s]/g, '') : sentence;
    const textToSpeak = cleanSentence || sentence;

    waitForVoices().then(voices => {
        console.log('الأصوات المحملة:', voices.map(v => ({ name: v.name, lang: v.lang })));

        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = currentLanguage === 'arabic' ? 'ar-SA' : 'en-US';
        utterance.volume = 1;
        utterance.rate = 0.7;
        utterance.pitch = 1;

        let selectedVoice = null;
        if (currentLanguage === 'arabic') {
            selectedVoice = voices.find(voice => voice.lang.includes('ar') || voice.lang === 'ar-SA');
            if (!selectedVoice) {
                Swal.fire({
                    icon: 'warning',
                    title: 'صوت عربي غير متوفر',
                    text: 'لم يتم العثور على صوت عربي. سيتم استخدام الصوت الافتراضي.',
                    confirmButtonColor: '#ff9100'
                });
                selectedVoice = voices.find(voice => voice.default) || voices[0];
            }
        } else {
            selectedVoice = voices.find(voice => voice.lang.includes('en') || voice.lang === 'en-US') || voices.find(voice => voice.default) || voices[0];
        }

        if (selectedVoice) {
            utterance.voice = selectedVoice;
            console.log('الصوت المختار:', { name: selectedVoice.name, lang: selectedVoice.lang });
        } else {
            console.warn('لم يتم العثور على أي صوت.');
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: 'لم يتم العثور على أي صوت متاح.',
                confirmButtonColor: '#ff9100'
            });
            return;
        }

        speechSynthesis.cancel();
        utterance.onstart = () => console.log('بدء النطق:', textToSpeak);
        utterance.onend = () => console.log('انتهى النطق');
        utterance.onerror = (event) => {
            console.error('خطأ في ال��طق:', event.error);
            Swal.fire({
                icon: 'error',
                title: 'خطأ في النطق',
                text: `حدث خطأ أثناء النطق: ${event.error}`,
                confirmButtonColor: '#ff9100'
            });
        };

        speechSynthesis.speak(utterance);
    }).catch(err => {
        console.error('خطأ في تحميل الأصوات:', err);
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'تعذر تحميل الأصوات. جرب متصفحًا آخر مثل Chrome.',
            confirmButtonColor: '#ff9100'
        });
    });
}

function translateSentence() {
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

    try {
        const response = fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(sentence)}&langpair=${currentLanguage === 'arabic' ? 'ar|en' : 'en|ar'}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = response.json();
        const translatedText = data.responseData.translatedText;
        console.log('الجملة المترجمة:', translatedText);

        Swal.fire({
            icon: 'success',
            title: 'الترجمة',
            text: `الجملة المترجمة إلى ${currentLanguage === 'arabic' ? 'الإنجليزية' : 'العربية'}: ${translatedText}`,
            confirmButtonColor: '#ff9100'
        });
    } catch (error) {
        console.error('خطأ في الترجمة:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ في الترجمة',
            text: 'حدث خطأ أثناء محاولة الترجمة. تأكد من اتصالك بالإنترنت.',
            confirmButtonColor: '#ff9100'
        });
    }
}

function toggleLanguage() {
    currentLanguage = currentLanguage === 'arabic' ? 'english' : 'arabic';
    console.log('اللغة الحالية:', currentLanguage);
    document.getElementById('language-button').textContent =
        currentLanguage === 'arabic' ? 'تبديل إلى الإنجليزية' : 'تبديل إلى العربية';
    resetDetection();
}

function deleteLastLetter() {
    detectedSentence.pop();
    document.getElementById('sentence').textContent = 'الجملة المكتشفة: ' + detectedSentence.join('');
}

function exitDetection() {
    stopDetection();
    showHome();
}
