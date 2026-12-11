/**
 * Sign Language Detection Application
 * This file contains functions for sign language detection and manipulation
 */

let videoStream = null;
let detectionInterval = null;
let detectedSentence = [];
let currentLanguage = 'arabic';
let isDetecting = false;

/**
 * Start detection process using camera
 */
function startDetection() {
    const video = document.getElementById('video');
    const startButton = document.getElementById('start-button');
    const stopButton = document.getElementById('stop-button');
    const loading = document.getElementById('loading');

    if (loading) {
        loading.classList.remove('hidden');
    }

    isDetecting = true;

    try {
        navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
            .then(stream => {
                video.srcObject = stream;
                videoStream = stream;
                if (startButton) startButton.disabled = true;
                if (stopButton) stopButton.disabled = false;

                // Connect to server for detection
                detectSignLanguage();
            })
            .catch(err => {
                console.error('Error accessing camera:', err);
                if (loading) {
                    loading.classList.add('hidden');
                }

                Swal.fire({
                    icon: 'error',
                    title: 'خطأ',
                    text: 'تعذر الوصول إلى الكاميرا. تأكد من منح الأذونات اللازمة.',
                    confirmButtonColor: '#ff9100'
                });
                isDetecting = false;
            });
    } catch (error) {
        console.error('Error starting detection:', error);
        if (loading) {
            loading.classList.add('hidden');
        }
        isDetecting = false;
    }
}

/**
 * Detect sign language from video stream.
 * A letter is added only after it is seen in two frames in a row,
 * and is not repeated until the hand changes or leaves the frame.
 */
function detectSignLanguage() {
    const loading = document.getElementById('loading');
    const canvas = document.getElementById('canvas');
    const video = document.getElementById('video');
    const context = canvas.getContext('2d');
    let previous = null;
    let added = null;
    let busy = false;
    let errorShown = false;

    canvas.width = 640;
    canvas.height = 480;
    clearInterval(detectionInterval);

    detectionInterval = setInterval(async () => {
        if (busy || !video.videoWidth) return;
        busy = true;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        try {
            const response = await fetch('/api/detect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: canvas.toDataURL('image/jpeg', 0.8), language: currentLanguage })
            });
            const result = await response.json();
            if (!result.success) throw new Error(result.error);
            if (!isDetecting) return;

            const letter = result.letter;
            if (!letter) {
                added = null;
            } else if (letter === previous && letter !== added) {
                detectedSentence.push(letter);
                added = letter;
                updateSentenceDisplay();
            }
            previous = letter;
        } catch (error) {
            console.error('Detection error:', error);
            if (!errorShown) {
                errorShown = true;
                Swal.fire({ icon: 'error', title: 'خطأ', text: 'تعذر الاتصال بخادم الكشف. شغّل المشروع من run_app.bat' });
            }
        } finally {
            busy = false;
            if (loading) loading.classList.add('hidden');
        }
    }, 800);
}

/**
 * Update the sentence display with current detection
 */
function updateSentenceDisplay() {
    const sentenceElement = document.getElementById('sentence');
    if (sentenceElement) {
        sentenceElement.textContent = 'الجملة المكتشفة: ' + detectedSentence.join('');
    }
}

/**
 * Stop the detection process
 */
function stopDetection() {
    isDetecting = false;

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

    const loading = document.getElementById('loading');
    if (loading) {
        loading.classList.add('hidden');
    }
}

/**
 * Reset the detected sentence
 */
function resetDetection() {
    detectedSentence = [];
    updateSentenceDisplay();
}

/**
 * Read the detected sentence aloud
 */
function readSentence() {
    const sentence = detectedSentence.join('');
    if (!sentence) {
        Swal.fire({
            icon: 'info',
            title: 'تنبيه',
            text: 'لا توجد جملة مكتشفة',
            confirmButtonColor: '#ff9100'
        });
        return;
    }

    // إظهار إشعار بأن القراءة بدأت
    Swal.fire({
        icon: 'info',
        title: 'جاري القراءة',
        text: 'يتم الآن قراءة النص: ' + sentence,
        confirmButtonColor: '#ff9100',
        timer: 3000,
        timerProgressBar: true
    });

    if ('speechSynthesis' in window) {
        // إيقاف أي قراءة سابقة
        speechSynthesis.cancel();

        // إنشاء كائن جديد للقراءة
        const utterance = new SpeechSynthesisUtterance(sentence);

        // تعيين اللغة حسب اللغة الحالية
        utterance.lang = currentLanguage === 'arabic' ? 'ar-SA' : 'en-US';

        // تعيين سرعة ونبرة الصوت
        utterance.rate = 0.9; // سرعة أبطأ قليلاً من المعتاد
        utterance.pitch = 1.0; // نبرة صوت طبيعية

        // تعيين مستوى الصوت
        utterance.volume = 1.0; // أعلى مستوى للصوت

        // بدء القراءة
        speechSynthesis.speak(utterance);
    } else {
        Swal.fire({
            icon: 'error',
            title: 'غير مدعوم',
            text: 'متصفحك لا يدعم ميزة تحويل النص إلى كلام',
            confirmButtonColor: '#ff9100'
        });
    }
}

/**
 * Translate the detected sentence using Google Translate
 */
function translateSentence() {
    const sentence = detectedSentence.join('');
    if (!sentence) {
        Swal.fire({
            icon: 'info',
            title: 'تنبيه',
            text: 'لا توجد جملة مكتشفة',
            confirmButtonColor: '#ff9100'
        });
        return;
    }

    // تحديد لغة المصدر والهدف
    const sourceLang = currentLanguage === 'arabic' ? 'ar' : 'en';
    const targetLang = currentLanguage === 'arabic' ? 'en' : 'ar';

    // إظهار مؤشر التحميل
    Swal.fire({
        title: 'جاري الترجمة...',
        text: 'يرجى الانتظار',
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    // فتح نافذة ترجمة جوجل مباشرة
    const googleTranslateUrl = `https://translate.google.com/?sl=${sourceLang}&tl=${targetLang}&text=${encodeURIComponent(sentence)}&op=translate`;

    // فتح الترجمة في نافذة جديدة
    window.open(googleTranslateUrl, '_blank');

    // إغلاق مؤشر التحميل
    Swal.close();
}

/**
 * Toggle between Arabic and English detection
 */
function toggleLanguage() {
    currentLanguage = currentLanguage === 'arabic' ? 'english' : 'arabic';
    const languageButton = document.getElementById('language-button');
    if (languageButton) {
        languageButton.textContent = currentLanguage === 'arabic' ? 'تبديل إلى الإنجليزية' : 'تبديل إلى العربية';
    }
    resetDetection();

    Swal.fire({
        icon: 'success',
        title: 'تم تغيير اللغة',
        text: `تم التبديل إلى ${currentLanguage === 'arabic' ? 'العربية' : 'الإنجليزية'}`,
        confirmButtonColor: '#ff9100',
        timer: 1500
    });
}

/**
 * Delete the last detected letter
 */
function deleteLastLetter() {
    if (detectedSentence.length > 0) {
        detectedSentence.pop();
        updateSentenceDisplay();
    } else {
        Swal.fire({
            icon: 'info',
            title: 'تنبيه',
            text: 'لا توجد حروف للحذف',
            confirmButtonColor: '#ff9100',
            timer: 1500
        });
    }
}

/**
 * Exit detection and return to home screen
 */
function exitDetection() {
    stopDetection();
    showHome();
}

// Export functions to global scope
window.startDetection = startDetection;
window.stopDetection = stopDetection;
window.resetDetection = resetDetection;
window.readSentence = readSentence;
window.translateSentence = translateSentence;
window.toggleLanguage = toggleLanguage;
window.deleteLastLetter = deleteLastLetter;
window.exitDetection = exitDetection;