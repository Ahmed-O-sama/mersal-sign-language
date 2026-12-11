// تهيئة الشات بوت
document.addEventListener('DOMContentLoaded', function() {
    console.log("تم تحميل ملف chatbot.js");

    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotContainer = document.getElementById('chatbot-container');
    const chatbotMessages = document.getElementById('chatbot-messages');
    const chatbotInput = document.getElementById('chatbot-input');
    const chatbotSend = document.getElementById('chatbot-send');
    const chatbotClear = document.getElementById('chatbot-clear');

    if (!chatbotToggle || !chatbotContainer || !chatbotMessages || !chatbotInput || !chatbotSend || !chatbotClear) {
        console.error("لم يتم العثور على عناصر الشات بوت في الصفحة");
        return;
    }

    // رسائل الترحيب
    const welcomeMessages = [
        "مرحباً بك في مرسال! كيف يمكنني مساعدتك اليوم؟",
        "أنا هنا للإجابة على أسئلتك حول لغة الإشارة وخدماتنا.",
        "يمكنك سؤالي عن كيفية استخدام التطبيق أو عن لغة الإشارة."
    ];

    // الردود المحددة مسبقاً
    const predefinedResponses = {
        "مرحبا": "مرحباً بك! كيف يمكنني مساعدتك اليوم؟",
        "السلام عليكم": "وعليكم السلام ورحمة الله وبركاته! كيف يمكنني مساعدتك؟",
        "ما هي لغة الإشارة": "لغة الإشارة هي لغة مرئية تستخدم حركات اليدين والجسم للتواصل، وهي الطريقة الأساسية للتواصل بين الصم وضعاف السمع.",
        "كيف أتعلم لغة الإشارة": "يمكنك تعلم لغة الإشارة من خلال قسم التعلم في موقعنا، حيث نوفر فيديوهات تعليمية وتمارين تفاعلية.",
        "ما هو تطبيق مرسال": "مرسال هو تطبيق يساعد على ترجمة لغة الإشارة إلى نصوص وكلمات في الوقت الفعلي، ويسهل التواصل مع مجتمع الصم والبكم.",
        "كيف يعمل التطبيق": "يستخدم التطبيق تقنيات الذكاء الاصطناعي والرؤية الحاسوبية للتعرف على حركات لغة الإشارة وترجمتها إلى نصوص.",
        "هل التطبيق مجاني": "نعم، التطبيق الأساسي مجاني للاستخدام. هناك بعض الميزات المتقدمة التي قد تتطلب اشتراكاً.",
        "كيف أستخدم التطبيق الصوتي": "يمكنك استخدام التطبيق الصوتي بالنقر على 'التطبيق الصوتي' في القائمة، ثم استخدام الميكروفون للتحدث أو الكتابة، وسيتم عرض الإشارات المقابلة.",
        "شكرا": "العفو! سعيد بمساعدتك. هل هناك أي شيء آخر يمكنني مساعدتك به؟",
        "مع السلامة": "مع السلامة! أتمنى لك يوماً سعيداً. عد قريباً إذا احتجت أي مساعدة."
    };

    // فتح/إغلاق الشات بوت
    chatbotToggle.addEventListener('click', function() {
        chatbotContainer.classList.toggle('active');
        if (chatbotContainer.classList.contains('active') && chatbotMessages.children.length === 0) {
            // إضافة رسالة ترحيب عشوائية
            const randomIndex = Math.floor(Math.random() * welcomeMessages.length);
            addBotMessage(welcomeMessages[randomIndex]);
        }
    });

    // إرسال رسالة
    function sendMessage() {
        const message = chatbotInput.value.trim();
        if (message) {
            addUserMessage(message);
            chatbotInput.value = '';

            // التأخير لمحاكاة الكتابة
            setTimeout(() => {
                respondToMessage(message);
            }, 500);
        }
    }

    // إضافة رسالة المستخدم
    function addUserMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'user-message';
        messageElement.textContent = message;
        chatbotMessages.appendChild(messageElement);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    // إضافة رسالة البوت
    function addBotMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'bot-message';
        messageElement.textContent = message;
        chatbotMessages.appendChild(messageElement);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    // الرد على رسالة المستخدم
    function respondToMessage(message) {
        // تحويل الرسالة إلى أحرف صغيرة للمطابقة
        const normalizedMessage = message.toLowerCase();

        // البحث عن كلمات مفتاحية في الرسالة
        let response = null;

        // التحقق من الردود المحددة مسبقاً
        for (const [key, value] of Object.entries(predefinedResponses)) {
            if (normalizedMessage.includes(key.toLowerCase())) {
                response = value;
                break;
            }
        }

        // إذا لم يتم العثور على رد محدد
        if (!response) {
            if (normalizedMessage.includes('تطبيق') || normalizedMessage.includes('استخدام')) {
                response = "يمكنك استخدام تطبيق مرسال بسهولة! انتقل إلى صفحة 'التطبيق' أو 'التطبيق الصوتي' من القائمة الرئيسية واتبع التعليمات الموضحة هناك.";
            } else if (normalizedMessage.includes('تعلم') || normalizedMessage.includes('دروس')) {
                response = "نوفر دروساً تعليمية للغة الإشارة على موقعنا. يمكنك الوصول إليها من خلال قسم 'التعلّم' في القائمة الرئيسية.";
            } else if (normalizedMessage.includes('اشتراك') || normalizedMessage.includes('حساب')) {
                response = "يمكنك إنشاء حساب مجاني بالنقر على 'اشترك معنا' في القائمة العلوية. سيتيح لك ذلك حفظ تقدمك وتخصيص تجربتك.";
            } else {
                response = "شكراً لتواصلك معنا. إذا كانت لديك أسئلة محددة حول لغة الإشارة أو خدماتنا، فلا تتردد في السؤال.";
            }
        }

        addBotMessage(response);
    }

    // إرسال الرسالة بالنقر على زر الإرسال
    chatbotSend.addEventListener('click', sendMessage);

    // إرسال الرسالة بالضغط على Enter
    chatbotInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // مسح المحادثة
    chatbotClear.addEventListener('click', function() {
        chatbotMessages.innerHTML = '';
        // إضافة رسالة ترحيب جديدة
        const randomIndex = Math.floor(Math.random() * welcomeMessages.length);
        addBotMessage(welcomeMessages[randomIndex]);
    });

    // إخفاء الشات بوت في صفحات تسجيل الدخول والاشتراك
    function updateChatbotVisibility() {
        const loginContent = document.getElementById('login-content');
        const signupContent = document.getElementById('signup-content');

        if ((loginContent && loginContent.style.display !== 'none') ||
            (signupContent && signupContent.style.display !== 'none')) {
            chatbotToggle.style.display = 'none';
            chatbotContainer.classList.remove('active');
        } else {
            chatbotToggle.style.display = 'flex';
        }
    }

    // تحديث حالة الشات بوت عند تغيير الصفحات
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            setTimeout(updateChatbotVisibility, 100);
        });
    });

    // إضافة مستمعي الأحداث للوظائف المعرفة في ملفات أخرى
    if (typeof showHome === 'function') {
        document.getElementById('home-link').addEventListener('click', function() {
            showHome();
            setTimeout(updateChatbotVisibility, 100);
        });
    }

    if (typeof showApp === 'function') {
        document.getElementById('app-link').addEventListener('click', function() {
            showApp();
            setTimeout(updateChatbotVisibility, 100);
        });
    }

    if (typeof showVoiceApp === 'function') {
        document.getElementById('voice-app-link').addEventListener('click', function() {
            showVoiceApp();
            setTimeout(updateChatbotVisibility, 100);
        });
    }

    if (typeof showLogin === 'function') {
        document.getElementById('login-link').addEventListener('click', function() {
            showLogin();
            setTimeout(updateChatbotVisibility, 100);
        });
    }

    if (typeof showSignup === 'function') {
        document.getElementById('signup-link').addEventListener('click', function() {
            showSignup();
            setTimeout(updateChatbotVisibility, 100);
        });
    }

    // التحقق من الحالة الأولية
    updateChatbotVisibility();

    // إظهار الشات بوت بشكل افتراضي عند تحميل الصفحة (إلا إذا كنا في صفحة تسجيل الدخول أو الاشتراك)
    setTimeout(function() {
        if (!document.getElementById('login-content').style.display === 'block' &&
            !document.getElementById('signup-content').style.display === 'block') {
            chatbotContainer.classList.add('active');
            // إضافة رسالة ترحيب عشوائية
            const randomIndex = Math.floor(Math.random() * welcomeMessages.length);
            addBotMessage(welcomeMessages[randomIndex]);
        }
    }, 2000);
});
