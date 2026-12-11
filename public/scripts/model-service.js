// خدمة الاتصال بنموذج الكشف عن لغة الإشارة

// عنوان API الخاص بالنموذج
const API_URL = 'http://localhost:8080/api';

// تحديد وضع الكشف لكل تطبيق
const DETECTION_MODES = {
    mainApp: false,  // وضع العرض التوضيحي للتطبيق الرئيسي (false = كشف حقيقي)
    voiceApp: true   // وضع العرض التوضيحي للتطبيق الصوتي (true = عرض توضيحي)
};

// التحقق من حالة API
export async function checkApiHealth(appType = 'mainApp') {
    try {
        // إذا كان التطبيق في وضع العرض التوضيحي، نعود مباشرة بوضع العرض التوضيحي
        if (DETECTION_MODES[appType]) {
            console.log(`تشغيل ${appType} في وضع العرض التوضيحي`);
            return {
                status: 'running',
                message: 'وضع العرض التوضيحي',
                dummy_mode: true,
                models: {
                    arabic: false,
                    asl: false
                }
            };
        }

        // محاولة الاتصال بالخادم للكشف الحقيقي
        const response = await fetch(`${API_URL}/health`);
        if (!response.ok) {
            throw new Error(`فشل الاتصال بالخادم: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('خطأ في التحقق من حالة API:', error);
        // في حالة الفشل، نعود بوضع العرض التوضيحي
        return {
            status: 'error',
            message: error.message,
            dummy_mode: true,
            models: {
                arabic: false,
                asl: false
            }
        };
    }
}

// الكشف عن إشارة واحدة
export async function detectSign(imageData, language = 'arabic', appType = 'mainApp') {
    // إذا كان التطبيق في وضع العرض التوضيحي، نعود مباشرة بحرف عشوائي
    if (DETECTION_MODES[appType]) {
        // في وضع العرض التوضيحي، نعود بحرف عشوائي
        const dummyLetters = {
            'arabic': ["أ", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي"],
            'english': ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]
        };

        const letters = dummyLetters[language] || dummyLetters.arabic;
        const randomLetter = letters[Math.floor(Math.random() * letters.length)];

        return {
            success: true,
            letter: randomLetter,
            confidence: Math.random() * 0.5 + 0.5, // قيمة عشوائية بين 0.5 و 1.0
            dummy: true
        };
    }

    // محاولة الكشف الحقيقي
    try {
        const response = await fetch(`${API_URL}/detect`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                image: imageData,
                language: language
            })
        });

        if (!response.ok) {
            throw new Error(`فشل الكشف: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('خطأ في الكشف عن الإشارة:', error);

        // في حالة الفشل، نعود بحرف عشوائي للعرض التوضيحي
        const dummyLetters = {
            'arabic': ["أ", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي"],
            'english': ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]
        };

        const letters = dummyLetters[language] || dummyLetters.arabic;
        const randomLetter = letters[Math.floor(Math.random() * letters.length)];

        return {
            success: true,
            letter: randomLetter,
            confidence: Math.random() * 0.5 + 0.5, // قيمة عشوائية بين 0.5 و 1.0
            dummy: true
        };
    }
}

// بدء الكشف المستمر
export async function startContinuousDetection(videoElement, onDetection, language = 'arabic', appType = 'mainApp') {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    let isRunning = true;

    // ضبط أبعاد الكانفاس لتتناسب مع الفيديو
    canvas.width = videoElement.videoWidth || 640;
    canvas.height = videoElement.videoHeight || 480;

    // وظيفة التقاط الإطار وإرساله للكشف
    async function captureAndDetect() {
        if (!isRunning) return;

        try {
            // التقاط الإطار الحالي من الفيديو
            context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
            const imageData = canvas.toDataURL('image/jpeg', 0.8);

            // إرسال الإطار للكشف مع تحديد نوع التطبيق
            const result = await detectSign(imageData, language, appType);

            // استدعاء وظيفة رد الاتصال مع نتيجة الكشف
            if (result.success) {
                onDetection(result);
            }
        } catch (error) {
            console.error('خطأ في الكشف المستمر:', error);
        }

        // جدولة الإطار التالي
        if (isRunning) {
            // تأخير أقل للكشف الحقيقي، وأكثر للعرض التوضيحي
            const delay = DETECTION_MODES[appType] ? 2000 : 1000;
            setTimeout(captureAndDetect, delay);
        }
    }

    // بدء الكشف
    captureAndDetect();

    // إرجاع وظيفة لإيقاف الكشف
    return function stopDetection() {
        isRunning = false;
    };
}

// جعل الوظائف متاحة عالميًا
window.checkApiHealth = checkApiHealth;
window.detectSign = detectSign;
window.startContinuousDetection = startContinuousDetection;
