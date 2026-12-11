// وظائف التطبيق الصوتي
// محاولة استيراد وظائف model-service.js إذا كانت متاحة
let checkApiHealth, detectSign, startContinuousDetection;

try {
    // محاولة الوصول إلى وظائف model-service.js من النطاق العالمي
    if (typeof window.checkApiHealth === 'function') {
        checkApiHealth = window.checkApiHealth;
        detectSign = window.detectSign;
        startContinuousDetection = window.startContinuousDetection;
        console.log('تم استيراد وظائف model-service.js بنجاح');
    }
} catch (error) {
    console.warn('لم يتم العثور على وظائف model-service.js:', error);
}

let currentVoiceText = "";
let recognition = null;
let signDisplayInterval = null; // متغير لتخزين معرف الفاصل الزمني لعرض الإشارات
let isShowingSignsSequentially = false; // متغير للتحكم في عرض الإشارات بالتسلسل

// إظهار التطبيق الصوتي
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

    // تأكد من أن الكيبورد هو العرض الافتراضي
    showKeyboard();

    // إضافة مستمع حدث للضغط على Enter في حقل النص
    const textInput = document.getElementById('text-input');
    if (textInput) {
        textInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                submitText();
            }
        });
    }
}

// إظهار لوحة المفاتيح
function showKeyboard() {
    console.log('تم استدعاء وظيفة showKeyboard');
    const keyboardContainer = document.getElementById('keyboard-container');
    const voiceInputContainer = document.getElementById('voice-input-container');

    if (keyboardContainer) {
        keyboardContainer.style.display = 'block';

        // تمرير التركيز إلى حقل الإدخال النصي
        setTimeout(() => {
            const textInput = document.getElementById('text-input');
            if (textInput) {
                textInput.focus();
            }
        }, 100);
    }

    if (voiceInputContainer) voiceInputContainer.style.display = 'none';

    // تغيير مظهر أيقونات الإدخال
    const keyboardOption = document.querySelector('.input-option:first-child');
    const voiceOption = document.querySelector('.input-option:last-child');

    if (keyboardOption) keyboardOption.style.backgroundColor = '#e9ecef';
    if (voiceOption) voiceOption.style.backgroundColor = '#f8f9fa';

    // تمرير إلى قسم الإدخال
    const inputContainersWrapper = document.querySelector('.input-containers-wrapper');
    if (inputContainersWrapper) {
        inputContainersWrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// إظهار الإدخال الصوتي
function showVoiceInput() {
    console.log('تم استدعاء وظيفة showVoiceInput');
    const keyboardContainer = document.getElementById('keyboard-container');
    const voiceInputContainer = document.getElementById('voice-input-container');

    if (keyboardContainer) keyboardContainer.style.display = 'none';

    if (voiceInputContainer) {
        voiceInputContainer.style.display = 'block';
    }

    // تغيير مظهر أيقونات الإدخال
    const keyboardOption = document.querySelector('.input-option:first-child');
    const voiceOption = document.querySelector('.input-option:last-child');

    if (keyboardOption) keyboardOption.style.backgroundColor = '#f8f9fa';
    if (voiceOption) voiceOption.style.backgroundColor = '#e9ecef';

    // تمرير إلى قسم الإدخال
    const inputContainersWrapper = document.querySelector('.input-containers-wrapper');
    if (inputContainersWrapper) {
        inputContainersWrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// إضافة حرف إلى النص المكتشف
function addLetter(letter) {
    currentVoiceText += letter;
    updateDetectedText();
    showSignGif(letter);
}

// تحديث النص المكتشف في واجهة المستخدم
function updateDetectedText() {
    document.getElementById('voice-detected-text').textContent = 'النص المكتشف: ' + currentVoiceText;
}

// عرض الصورة المتحركة المناسبة للحرف
function showSignGif(letter) {
    const signGif = document.getElementById('sign-gif');

    const variants = { 'إ': 'أ', 'آ': 'ا', 'ة': 'ه', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و' };
    letter = variants[letter] || letter;

    // تحقق من وجود الحرف
    if (!letter || letter.trim() === '') {
        console.debug('تم تمرير حرف فارغ إلى showSignGif');
        signGif.src = '../sign_giffs/placeholder.gif';
        signGif.alt = 'إشارة غير متوفرة';
        return;
    }

    // تحديد مسارات محتملة للصورة المتحركة (للتوافق مع مختلف الهياكل)
    const possiblePaths = [
        `../sign_giffs/${letter}.gif`,  // المسار الرئيسي
        `sign_giffs/${letter}.gif`,     // مسار بديل
        `../sign_giffs/${letter.trim()}.gif`, // تجربة إزالة المسافات
        `sign_giffs/${letter.trim()}.gif`
    ];

    // محاولة تحميل الصورة من المسارات المحتملة
    tryLoadImage(possiblePaths, 0);

    // وظيفة تجربة تحميل الصورة من مسارات متعددة
    function tryLoadImage(paths, index) {
        if (index >= paths.length) {
            // إذا تم تجربة جميع المسارات ولم يتم العثور على الصورة
            console.warn(`لا توجد صورة متحركة للحرف: ${letter} في أي من المسارات المحتملة`);
            signGif.src = '../sign_giffs/placeholder.gif';
            signGif.alt = 'إشارة غير متوفرة';

            // عرض رسالة للمستخدم
            Swal.fire({
                icon: 'info',
                title: 'إشارة غير متوفرة',
                text: `الإشارة للحرف "${letter}" غير متوفرة حالياً`,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
            return;
        }

        const currentPath = paths[index];
        const testImage = new Image();

        testImage.onload = function() {
            // تم العثور على الصورة
            signGif.src = currentPath;
            signGif.alt = `إشارة الحرف ${letter}`;
            console.log(`تم تحميل إشارة الحرف ${letter} من المسار: ${currentPath}`);
        };

        testImage.onerror = function() {
            // تجربة المسار التالي
            tryLoadImage(paths, index + 1);
        };

        testImage.src = currentPath;
    }
}

// إعادة تعيين النص المكتشف
function resetVoiceText() {
    // إيقاف أي عرض جاري للإشارات
    stopSignsSequence();

    currentVoiceText = "";
    updateDetectedText();

    // إعادة الصورة المتحركة الافتراضية
    document.getElementById('sign-gif').src = '../sign_giffs/أ.gif';

    // مسح حقل الإدخال النصي إذا كان موجوداً
    const textInput = document.getElementById('text-input');
    if (textInput) {
        textInput.value = '';
    }
}

// إيقاف عرض متسلسل للإشارات
function stopSignsSequence() {
    if (signDisplayInterval) {
        clearInterval(signDisplayInterval);
        signDisplayInterval = null;
    }

    // إلغاء جميع المؤقتات المعلقة
    const highestTimeoutId = setTimeout(";");
    for (let i = 0; i < highestTimeoutId; i++) {
        clearTimeout(i);
    }

    isShowingSignsSequentially = false;

    // إعادة الصورة المتحركة الافتراضية
    document.getElementById('sign-gif').src = '../sign_giffs/أ.gif';
}

// حذف آخر حرف من النص المكتشف
function deleteLastVoiceLetter() {
    // إيقاف أي عرض جاري للإشارات
    stopSignsSequence();

    if (currentVoiceText.length > 0) {
        currentVoiceText = currentVoiceText.slice(0, -1);
        updateDetectedText();

        // عرض آخر حرف أو الصورة المتحركة الافتراضية
        if (currentVoiceText.length > 0) {
            showSignGif(currentVoiceText.slice(-1));
        } else {
            document.getElementById('sign-gif').src = '../sign_giffs/أ.gif';
        }
    }
}

// تبديل التعرف الصوتي
function toggleVoiceRecognition() {
    if (recognition && recognition.recognizing) {
        stopVoiceRecognition();
    } else {
        startVoiceRecognition();
    }
}

// بدء التعرف الصوتي
function startVoiceRecognition() {
    // إيقاف أي عرض جاري للإشارات
    stopSignsSequence();

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        Swal.fire({
            icon: 'error',
            title: 'غير مدعوم',
            text: 'متصفحك لا يدعم ميزة التعرف على الكلام. جرب Chrome أو Firefox.',
            confirmButtonColor: '#ff9100'
        });
        return;
    }

    recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'ar-SA'; // ضبط اللغة العربية
    recognition.recognizing = true;

    const micButton = document.getElementById('mic-button');
    const voiceStatus = document.getElementById('voice-status');

    micButton.classList.add('recording');
    voiceStatus.textContent = 'جاري الاستماع...';

    recognition.onresult = function(event) {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                // إيقاف أي عرض جاري للإشارات
                stopSignsSequence();

                currentVoiceText = transcript;
                updateDetectedText();

                // عرض إشارات للنص المكتشف
                showSignsForText(currentVoiceText);
            } else {
                interimTranscript += transcript;
                document.getElementById('voice-detected-text').textContent = 'النص المكتشف: ' + interimTranscript + ' (جاري الاستماع...)';
            }
        }
    };

    recognition.onerror = function(event) {
        console.error('خطأ في التعرف الصوتي:', event.error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ في التعرف الصوتي',
            text: 'حدث خطأ أثناء محاولة التعرف على الكلام: ' + event.error,
            confirmButtonColor: '#ff9100'
        });
        stopVoiceRecognition();
    };

    recognition.onend = function() {
        if (recognition.recognizing) {
            stopVoiceRecognition();
        }
    };

    try {
        recognition.start();
    } catch (error) {
        console.error('خطأ في بدء التعرف الصوتي:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'تعذر بدء التعرف الصوتي: ' + error.message,
            confirmButtonColor: '#ff9100'
        });
        stopVoiceRecognition();
    }
}

// إيقاف التعرف الصوتي
function stopVoiceRecognition() {
    if (recognition) {
        recognition.recognizing = false;
        try {
            recognition.stop();
        } catch (error) {
            console.error('خطأ في إيقاف التعرف الصوتي:', error);
        }

        const micButton = document.getElementById('mic-button');
        const voiceStatus = document.getElementById('voice-status');

        micButton.classList.remove('recording');
        voiceStatus.textContent = 'جاهز للاستماع';
    }
}

// وظيفة إرسال النص المكتوب
function submitText() {
    // إيقاف أي عرض سابق للإشارات
    stopSignsSequence();

    // الحصول على النص من حقل الإدخال
    const textInput = document.getElementById('text-input');
    if (!textInput || !textInput.value.trim()) {
        return;
    }

    const text = textInput.value.trim();

    // تحديث النص المكتشف
    currentVoiceText = text;
    updateDetectedText();

    // عرض الإشارات للنص
    showSignsForText(text);

    // مسح حقل الإدخال
    textInput.value = '';
}

// عرض إشارات للنص كاملاً
function showSignsForText(text) {
    if (text.length === 0) return;

    // إيقاف أي عرض سابق للإشارات
    stopSignsSequence();

    // تعيين العلم للإشارة إلى أننا نعرض إشارات بالتسلسل
    isShowingSignsSequentially = true;

    // بداية بالحرف الأول
    let currentIndex = 0;
    const letters = text.split('');

    // عرض الحرف الأول
    showSignGif(letters[currentIndex]);

    // إنشاء وظيفة لعرض الحرف التالي بعد انتظار ثانيتين
    function showNextLetter() {
        currentIndex++;

        // إذا وصلنا إلى نهاية النص، نتوقف
        if (currentIndex >= letters.length) {
            // إعادة الصورة المتحركة الافتراضية بعد الانتهاء
            setTimeout(() => {
                document.getElementById('sign-gif').src = '../sign_giffs/أ.gif';
                isShowingSignsSequentially = false;
            }, 2000);
            return;
        }

        // انتظار ثانيتين ثم عرض الحرف التالي
        setTimeout(() => {
            showSignGif(letters[currentIndex]);
            showNextLetter(); // استدعاء نفس الوظيفة للحرف التالي
        }, 2000);
    }

    // بدء العرض المتسلسل بعد ثانيتين من عرض الحرف الأول
    setTimeout(showNextLetter, 2000);
}

// جعل الوظائف متاحة عالميًا
window.showVoiceApp = showVoiceApp;
window.showKeyboard = showKeyboard;
window.showVoiceInput = showVoiceInput;
window.addLetter = addLetter;
window.resetVoiceText = resetVoiceText;
window.deleteLastVoiceLetter = deleteLastVoiceLetter;
window.toggleVoiceRecognition = toggleVoiceRecognition;
window.submitText = submitText;

// تحميل الوظائف عند بدء التطبيق
document.addEventListener('DOMContentLoaded', () => {
    console.log('تم تحميل ملف voice_app.js');

    // إضافة تحميل وظائف التطبيق الصوتي
    const voiceAppLink = document.getElementById('voice-app-link');
    if (voiceAppLink) {
        voiceAppLink.addEventListener('click', showVoiceApp);
    }

    // إضافة مستمع حدث للضغط على Enter في حقل النص
    const textInput = document.getElementById('text-input');
    if (textInput) {
        textInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                submitText();
            }
        });
    }

    // إضافة مستمعي الأحداث لأزرار التبديل بين الإدخال النصي والصوتي
    const keyboardOption = document.querySelector('.input-option:first-child');
    const voiceOption = document.querySelector('.input-option:last-child');

    if (keyboardOption) {
        keyboardOption.addEventListener('click', showKeyboard);
    }

    if (voiceOption) {
        voiceOption.addEventListener('click', showVoiceInput);
    }

    // عرض لوحة المفاتيح افتراضياً عند تحميل الصفحة
    showKeyboard();
});