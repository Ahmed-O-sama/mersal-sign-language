document.addEventListener('DOMContentLoaded', () => {
    const chatbotContainer = document.getElementById('chatbot-container');
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotMessages = document.getElementById('chatbot-messages');
    const chatbotInput = document.getElementById('chatbot-input');
    const chatbotSend = document.getElementById('chatbot-send');
    const chatbotClear = document.getElementById('chatbot-clear');

    if (!chatbotContainer || !chatbotToggle || !chatbotMessages || !chatbotInput || !chatbotSend || !chatbotClear) {
        console.error('أحد عناصر الشات بوت غير موجود في DOM');
        return;
    }

    // Expanded sign language database
    const signLanguageData = {
        ar: {
            "ما هي لغة الإشارة": "لغة الإشارة هي وسيلة تواصل بصرية تستخدم الحركات والإشارات، خاصة باليدين، لنقل الرسائل. تُستخدم بشكل أساسي للتواصل مع الأشخاص الصم أو ضعاف السمع. بدأت تتطور في القرن الثامن عشر مع لغات مثل لغة الإشارة الأمريكية (ASL) والفرنسية (LSF).",
            "كيف أتعلم لغة الإشارة": "ابدأ بتعلم الإشارات الأساسية مثل 'مرحبًا'، 'شكرًا'، و'أمي'. استخدم فيديوهات يوتيوب، تطبيق مرسال، أو دورات متخصصة. مارس يوميًا مع أشخاص يستخدمون لغة الإشارة لتحسين مهاراتك.",
            "ما هي إشارة مرحبًا": "إشارة 'مرحبًا' تُؤدى بالتلويح باليد للأمام مع أصابع مفرودة، غالبًا مع ابتسامة لجعل التحية أكثر ودية.",
            "ما هي إشارة شكرًا": "إشارة 'شكرًا' تُؤدى بوضع اليد بجانب الفم مع أصابع مفرودة، ثم تحريكها قليلاً للأمام.",
            "ما هي إشارة أحبك": "إشارة 'أحبك' في لغة الإشارة الأمريكية تُؤدى برفع الإصبعين الوسطى والسبابة مع تمديد الإبهام، وطي الأصابع الأخرى، تشبه الحرف 'L'، مع توجيه اليد للخارج.",
            "نصائح للتواصل مع الصم": "1. اجذب انتباههم برفق (تلويح أو لمس خفيف). 2. حافظ على التواصل البصري. 3. استخدم تعبيرات وجه واضحة. 4. تعلم إشارات بسيطة. 5. استخدم الكتابة أو الرسائل النصية إذا لزم الأمر. 6. كن صبورًا وودودًا.",
            "ما هي أهمية لغة الإشارة": "لغة الإشارة هي اللغة الأم للصم، تساعدهم على التواصل، تعزز التفاهم الاجتماعي، وتمكنهم من التعبير عن مشاعرهم وأفكارهم. كما تساهم في دمجهم في المجتمع وتقليل العزلة.",
            "كيف أتواصل مع شخص أصم": "اجذب انتباهه برفق، حافظ على التواصل البصري، استخدم إشارات بسيطة أو اكتب، وكن صبورًا. تعلم إشارات مثل 'مرحبًا' أو 'كيف حالك' سيحدث فرقًا كبيرًا.",
            "ما هي الحروف في لغة الإشارة": "كل حرف في لغة الإشارة له إشارة معينة. على سبيل المثال، الحرف 'أ' يُشكل بقبضة مع الإبهام للخارج، و'ب' بيد مفرودة. راجع لوحة الحروف في صفحة 'أهم 10 إشارات' على موقعنا.",
            "ما هي إشارة أمي": "إشارة 'أمي' تُؤدى بوضع اليد بجانب الذقن مع أصابع مفرودة والإبهام يلامس الذقن.",
            "ما هي إشارة أبي": "إشارة 'أبي' مشابهة لـ'أمي' لكن تُؤدى بجانب الجبهة بدلاً من الذقن.",
            "ما هي إشارة كيف حالك": "إشارة 'كيف حالك' تُؤدى بإشارة استفهام (يد مفتوحة مع رفع الحواجب) تليها إشارة 'أنت' (توجيه اليد نحو الشخص).",
            "لماذا لغة الإشارة مختلفة في الدول": "لغة الإشارة تختلف بسبب التطور الثقافي واللغوي المستقل في كل بلد. على سبيل المثال، لغة الإشارة الأمريكية (ASL) تختلف عن البريطانية (BSL) بسبب الفروقات التاريخية واللغوية.",
            "ما هي أشهر لغات الإشارة": "أشهر لغات الإشارة هي: الأمريكية (ASL)، البريطانية (BSL)، الفرنسية (LSF)، والعربية (ArSL). كل لغة لها قواعدها ومفرداتها الخاصة.",
            "كيف أتعلم إشارات يومية": "ابدأ بإشارات مثل 'أكل'، 'مياه'، 'نوم'. استخدم تطبيق مرسال أو فيديوهات تعليمية. كرر الإشارات يوميًا ومارسها مع أصدقاء أو في دورات.",
            "ما هي إشارة أكل": "إشارة 'أكل' تُؤدى بوضع اليد بجانب الفم مع تجميع الأصابع، كما لو كنت تأكل.",
            "ما هي إشارة مياه": "إشارة 'مياه' تُؤدى بوضع اليد بجانب الفم بإصبعين مفرودين، تشبه شكل الكوب.",
            "كيف أكون مدرس لغة إشارة": "لتكون مدرسًا، أتقن لغة الإشارة جيدًا، احصل على شهادة معتمدة من مراكز متخصصة، واكتسب خبرة من خلال التطوع أو التدريس في مراكز الصم.",
            "ما هي أخطاء شائعة عند تعلم لغة الإشارة": "تشمل الأخطاء الشائعة: إهمال تعبيرات الوجه، التركيز فقط على حركات اليد، وقلة الممارسة مع الصم. استخدم تعبيرات الوجه دائمًا ومارس عمليًا.",
            "إزاي أتعلم لغة الإشارة": "ابدأ بإشارات بسيطة مثل 'سلام'، 'شكرًا'، و'ماما'. شاهد فيديوهات يوتيوب أو استخدم تطبيق مرسال. مارس يوميًا مع أشخاص يتحدثون بالإشارة لتصبح ماهرًا.",
            "إيه هي لغة الإشارة": "لغة الإشارة هي طريقة تستخدم حركات اليد والإشارات للتحدث مع الصم أو ضعاف السمع. بدأت منذ القرن الـ18، ولها أنواع مثل الأمريكية والفرنسية.",
            "إيه إشارة سلام": "إشارة 'سلام' مثل 'مرحبًا'، تمرر يدك للأمام مع أصابع مفرودة، وابتسم لتكون أكثر ودية.",
            "إيه إشارة شكرًا": "إشارة 'شكرًا' تحط يدك جنب بقك، الأصابع مفرودة، وتحركها شوية لقدام.",
            "إيه إشارة بحبك": "إشارة 'بحبك' في الأمريكية ترفع إصبعين (الوسطى والسبابة) مع الإبهام ممدود، وباقي الأصابع مطوية، مثل الحرف 'L'، واليد للخارج.",
            "إزاي أكلم حد أصم": "لفت انتباهه برفق، خلي عينيك في عينيه، استخدم إشارات بسيطة أو اكتب، وكون صبور. تعلم إشارات مثل 'سلام' أو 'إزايك' هتفرق كتير.",
            "نصايح عشان أتكلم مع الصم": "1. نادي عليهم بهدوء (تلويح أو لمس خفيف). 2. خلي عينيك عليهم. 3. استخدم وشك في التعبير. 4. اتعلم إشارات سهلة. 5. لو مش عارف، اكتب. 6. كون لطيف وما تعصبش.",
            "ليه لغة الإشارة مهمة": "لغة الإشارة هي طريقة الصم للتواصل، تساعدهم على التفاعل والتعبير عن أنفسهم. تخليهم يشعروا بأنهم جزء من المجتمع وتقلل من عزلتهم.",
            "إيه الحروف في لغة الإشارة": "كل حرف له إشارة. مثلًا، 'أ' بقبضة والإبهام للخارج، و'ب' بيد مفرودة. شوف صفحة 'أهم mediاتي للحروف عندنا للحروف.",
            "إيه إشارة ماما": "إشارة 'ماما' تحط يدك جنب دقنك، الأصابع مفرودة، والإبهام لاصق في الدقن.",
            "إيه إشارة بابا": "إشارة 'بابا' مثل 'ماما' لكن جنب الجبهة بدل الدقن.",
            "إيه إشارة إزايك": "إشارة 'إزايك' تعمل إشارة سؤال (يد مفتوحة وحواجب مرفوعة) وبعدين إشارة 'أنت' (توجه يدك للشخص).",
            "ليه لغة الإشارة بتختلف من بلد لبلد": "كل بلد لها لغة إشارة خاصة بسبب تطورها الثقافي واللغوي المنفصل. مثلًا، الأمريكية (ASL) غير البريطانية (BSL) بسبب التاريخ المختلف.",
            "إيه أشهر لغات الإشارة": "أشهرها الأمريكية (ASL)، البريطانية (BSL)، الفرنسية (LSF)، والعربية (ArSL). كل واحدة لها قواعد وكلمات خاصة.",
            "إزاي أتعلم إشارات بستخدمها كل يوم": "ابدأ بإشارات مثل 'أكل'، 'مياه'، 'نوم'. نزل تطبيق مرسال أو شوف فيديوهات تعليمية. كررها يوميًا وجربها مع أصحابك.",
            "إيه إشارة أكل": "إشارة 'أكل' تحط يدك جنب بقك والأصابع مجمعة، زي لو بتاكل.",
            "إيه إشارة مياه": "إشارة 'مياه' تحط يدك جنب بقك بصابعين مفرودين، زي شكل الكوباية.",
            "إزاي أبقى مدرس لغة إشارة": "اتعلم لغة الإشارة كويس، خد شهادة من مكان معتمد، وجرب تشتغل متطوع أو تدرّس في مراكز الصم لتكتسب خبرة.",
            "إيه الأخطاء اللي بنعملها لما بنتعلم لغة الإشارة": "أكثر الأخطاء: ننسى تعبيرات الوجه، نركز بس على اليد، ومانمارش مع الصم. استخدم وشك ومارس مع ناس بتتكلم إشارة.",
            "ما هي قواعد لغة الإشارة": "لغة الإشارة لها قواعد خاصة تختلف حسب النوع (مثل ASL أو ArSL). تشمل ترتيب الكلمات (غالبًا الموضوع-الفعل-الفاعل)، استخدام تعبيرات الوجه للدلالة على النبرة، وتحديد المكان والزمان بإشارات محددة. مارس مع مدرب لفهم القواعد جيدًا.",
            "كيف أتعلم لغة الإشارة الأمريكية": "لغة الإشارة الأمريكية (ASL) تُعلم من خلال دورات عبر الإنترنت مثل SignSchool أو Gallaudet University، أو فيديوهات يوتيوب. ابدأ بالحروف والأرقام، ثم تعلم جمل بسيطة. مارس مع مجتمع الصم الأمريكي إذا أمكن.",
            "ما الفرق بين لغة الإشارة العربRubالإشارة العربية والأمريكية": "لغة الإشارة العربية (ArSL) تستخدم إشارات مستوحاة من الثقافة العربية وتختلف في المفردات والقواعد عن الأمريكية (ASL)، التي تطورت من الفرنسية. ArSL أقل توحيدًا بين الدول العربية مقارنة بـ ASL، التي لها معايير موحدة.",
            "إيه إشارة نوم": "إشارة 'نوم' تُؤدى بوضع اليد أمام الوجه مع أصابع مفرودة، ثم إغلاقها تدريجيًا كما لو كنت تغلق عينيك.",
            "إيه إشارة مدرسة": "إشارة 'مدرسة' في ASL تُؤدى بوضع اليدين أمامك كما لو كنت تمسك كتابًا مفتوحًا، مع هزة خفيفة.",
            "كيف أتعلم إشارات الأرقام": "إشارات الأرقام من 1 إلى 10 في لغة الإشارة تُعلم بمشاهدة فيديوهات أو استخدام تطبيق مرسال. مثلاً، الرقم '1' يُشكل بالسبابة مرفوعة، و'5' بيد مفرودة. كررها يوميًا.",
            "إزاي أعرف إذا الشخص أصم": "لا تفترض، لكن لاحظ إذا كان يستخدم إشارات أو يعتمد على القراءة الشفوية. اسأل برفق أو استخدم إشارة 'مرحبًا' لمعرفة إذا كان يستجيب بلغة الإشارة.",
            "ما هي إشارة صديق": "إشارة 'صديق' تُؤدى بوضع إصبعي السبابة والوسطى مفرودين معًا، بجانب الفم، ثم تحريكهما للأمام قليلاً.",
            "ما هي إشارة عائلة": "إشارة 'عائلة' تُؤدى بوضع اليدين على شكل حرف 'F' أمام الصدر، مع تباعد اليدين قليلاً.",
            "كيف أتعلم إشارات الطعام": "ابدأ بإشارات مثل 'خبز' (يد على شكل قوس بجانب الفم)، 'لحم' (يد مغلقة بجانب الفم)، و'فاكهة' (يد على شكل حرف 'F' بجانب الخد). استخدم تطبيق مرسال للتعلم.",
            "ما هي إشارة يوم": "إشارة 'يوم' تُؤدى بوضع اليد على شكل حرف 'D' بجانب الخد، مع حركة دائرية صغيرة.",
            "ما هي إشارة أسبوع": "إشارة 'أسبوع' تُؤدى باستخدام إشارة 'W' مع تحريك اليد للأمام قليلاً.",
            "كيف أتعلم لغة الإشارة البريطانية": "لغة الإشارة البريطانية (BSL) تُعلم من خلال دورات عبر الإنترنت مثل British Sign Language أو فيديوهات تعليمية. ابدأ بالحروف والأرقام، ثم تعلم جمل بسيطة. مارس مع مجتمع الصم البريطاني.",
            "ما هي إشارة متجر": "إشارة 'متجر' تُؤدى بوضع اليدين على شكل إطار أمام الصدر، مع حركة خفيفة تشير إلى مكان.",
            "ما هي إشارة عمل": "إشارة 'عمل' تُؤدى بوضع اليد على شكل حرف 'W' أمام الصدر، مع حركة تصاعدية وتنازلية.",
            "كيف أتعلم إشارات الألوان": "إشارات الألوان مثل 'أحمر' (يد على شكل حرف 'R' بجانب الفم)، 'أزرق' (يد على شكل حرف 'B' مع هزة)، و'أخضر' (يد على شكل حرف 'G' بجانب الخد). استخدم فيديوهات تعليمية للتعلم.",
            "ما هي إشارة سعيد": "إشارة 'سعيد' تُؤدى بوضع اليدين أمام الصدر مع حركة دائرية للخارج، مع ابتسامة واضحة."
        },
        en: {
            "what is sign language": "Sign language is a visual communication method using gestures, primarily hand movements, to convey meaning. It’s used by deaf or hard-of-hearing individuals. It originated in the 18th century, evolving into forms like American Sign Language (ASL) and French Sign Language (LSF).",
            "how to learn sign language": "Start with basic signs like 'hello,' 'thank you,' and 'mom.' Use educational resources like YouTube videos, the Marsal app, or specialized courses. Daily practice with deaf individuals is essential for mastery.",
            "what is the sign for hello": "The 'hello' sign is performed by waving the hand forward with fingers extended, often with a smile to enhance the greeting.",
            "what is the sign for thank you": "The 'thank you' sign is done by placing the hand near the mouth with fingers extended, then moving it slightly forward.",
            "what is the sign for i love you": "The 'I love you' sign in ASL is performed by extending the index and middle fingers with the thumb out, while other fingers are folded, resembling the letter 'L,' with the hand facing outward.",
            "tips for communicating with deaf people": "1. Gently get their attention (wave or light tap). 2. Maintain eye contact. 3. Use clear facial expressions. 4. Learn simple signs. 5. Use writing or texting if needed. 6. Be patient and friendly.",
            "why is sign language important": "Sign language is the primary language for deaf individuals, facilitating communication, enhancing social understanding, and allowing them to express their emotions and ideas. It also promotes inclusion and reduces isolation.",
            "how to communicate with a deaf person": "Start by gently getting their attention, maintain eye contact, use simple signs or write, and be patient. Learning signs like 'hello' or 'how are you' can make a big difference.",
            "what are the letters in sign language": "Each letter in sign language has a specific gesture. For example, the letter 'A' is formed with a fist and the thumb out, and 'B' with an open hand. Check our 'Top 10 Signs' page for a full chart.",
            "what is the sign for mom": "The 'mom' sign is performed by placing the hand near the chin with fingers extended and the thumb touching the chin.",
            "what is the sign for dad": "The 'dad' sign is similar to 'mom' but performed near the forehead instead of the chin.",
            "what is the sign for how are you": "The 'how are you' sign is done with a question gesture (open hand with raised eyebrows) followed by the 'you' sign (pointing the hand toward the person).",
            "why does sign language differ between countries": "Sign language varies because each country has its own cultural and linguistic development. For example, American Sign Language (ASL) differs from British Sign Language (BSL) due to historical and linguistic differences.",
            "what are the most popular sign languages": "The most popular sign languages are American (ASL), British (BSL), French (LSF), and Arabic (ArSL). Each has its own rules and vocabulary.",
            "how to learn daily signs": "Start with signs like 'eat,' 'water,' 'sleep.' Use the Marsal app or educational videos. Repeat daily and practice with friends or in courses.",
            "what is the sign for eat": "The 'eat' sign is performed by placing the hand near the mouth with fingers together, as if eating.",
            "what is the sign for water": "The 'water' sign is done by placing the hand near the mouth with two fingers extended, resembling a glass.",
            "how to become a sign language teacher": "To become a teacher, master sign language, get certified from a recognized institution, and gain experience by volunteering or teaching at deaf centers.",
            "what are common mistakes when learning sign language": "Common mistakes include neglecting facial expressions, focusing only on hand movements, and not practicing with deaf individuals. Always use facial expressions and practice regularly.",
            "what are the rules of sign language": "Sign language rules vary by type (e.g., ASL, ArSL). They include word order (often subject-verb-object), using facial expressions for tone, and specific gestures for time and place. Practice with a teacher to understand the rules well.",
            "how to learn american sign language": "Learn American Sign Language (ASL) through online courses like SignSchool or Gallaudet University, or YouTube videos. Start with letters and numbers, then simple sentences. Practice with the American deaf community if possible.",
            "difference between arabic and american sign language": "Arabic Sign Language (ArSL) uses gestures inspired by Arab culture and differs in vocabulary and grammar from American Sign Language (ASL), which evolved from French. ArSL is less standardized across Arab countries compared to ASL’s unified standards.",
            "what is the sign for sleep": "The 'sleep' sign is performed by placing the hand in front of the face with fingers spread, then gradually closing them as if closing your eyes.",
            "what is the sign for school": "In ASL, the 'school' sign is performed by holding both hands in front as if holding an open book, with a slight shake.",
            "how to learn number signs": "Number signs from 1 to 10 in sign language are learned through videos or the Marsal app. For example, '1' is formed with the index finger raised, and '5' with an open hand. Practice daily.",
            "how to tell if someone is deaf": "Don’t assume, but notice if they use signs or rely on lip-reading. Ask gently or use a 'hello' sign to see if they respond in sign language.",
            "what is the sign for friend": "The 'friend' sign is performed by placing the index and middle fingers together near the mouth, then moving them slightly forward.",
            "what is the sign for family": "The 'family' sign is performed by forming the letter 'F' with both hands in front of the chest, slightly apart.",
            "how to learn food signs": "Start with signs like 'bread' (hand curved near the mouth), 'meat' (closed hand near the mouth), and 'fruit' (hand forming 'F' near the cheek). Use the Marsal app to learn.",
            "what is the sign for day": "The 'day' sign is performed by forming the letter 'D' near the cheek with a small circular motion.",
            "what is the sign for week": "The 'week' sign is performed by forming the letter 'W' and moving the hand slightly forward.",
            "how to learn british sign language": "Learn British Sign Language (BSL) through online courses like British Sign Language or educational videos. Start with letters and numbers, then simple sentences. Practice with the British deaf community.",
            "what is the sign for shop": "The 'shop' sign is performed by forming a frame with both hands in front of the chest, with a slight motion indicating a place.",
            "what is the sign for work": "The 'work' sign is performed by forming the letter 'W' in front of the chest with an up-and-down motion.",
            "how to learn color signs": "Color signs like 'red' (letter 'R' near the mouth), 'blue' (letter 'B' with a shake), and 'green' (letter 'G' near the cheek). Use educational videos to learn.",
            "what is the sign for happy": "The 'happy' sign is performed by placing both hands in front of the chest with an outward circular motion, with a clear smile."
        }
    };

    // Suggested questions for each database entry
    const suggestedQuestions = {
        ar: {
            "ما هي لغة الإشارة": ["كيف أتعلم لغة الإشارة؟", "لماذا لغة الإشارة مختلفة في الدول؟", "ما هي أشهر لغات الإشارة؟"],
            "كيف أتعلم لغة الإشارة": ["ما هي إشارة مرحبًا؟", "كيف أتعلم إشارات يومية؟", "ما هي أخطاء شائعة عند تعلم لغة الإشارة؟"],
            "ما هي إشارة مرحبًا": ["ما هي إشارة شكرًا؟", "ما هي إشارة أحبك؟", "إيه إشارة سلام؟"],
            "ما هي إشارة شكرًا": ["ما هي إشارة أمي؟", "إيه إشارة شكرًا؟", "ما هي إشارة كيف حالك؟"],
            "ما هي إشارة أحبك": ["إيه إشارة بحبك؟", "ما هي إشارة أبي؟", "ما هي إشارة صديق؟"],
            "نصائح للتواصل مع الصم": ["كيف أتواصل مع شخص أصم؟", "نصايح عشان أتكلم مع الصم؟", "إزاي أكلم حد أصم؟"],
            "ما هي أهمية لغة الإشارة": ["ليه لغة الإشارة مهمة؟", "ما هي لغة الإشارة؟", "ما هي أشهر لغات الإشارة؟"],
            "كيف أتواصل مع شخص أصم": ["نصايح عشان أتكلم مع الصم؟", "إزاي أكلم حد أصم؟", "إزاي أعرف إذا الشخص أصم؟"],
            "ما هي الحروف في لغة الإشارة": ["إيه الحروف في لغة الإشارة؟", "كيف أتعلم إشارات الأرقام؟", "ما هي إشارة أمي؟"],
            "ما هي إشارة أمي": ["ما هي إشارة أبي؟", "إيه إشارة ماما؟", "ما هي إشارة عائلة؟"],
            "ما هي إشارة أبي": ["ما هي إشارة أمي؟", "إيه إشارة بابا؟", "ما هي إشارة صديق؟"],
            "ما هي إشارة كيف حالك": ["إيه إشارة إزايك؟", "ما هي إشارة مرحبًا؟", "ما هي إشارة شكرًا؟"],
            "لماذا لغة الإشارة مختلفة في الدول": ["ما هي أشهر لغات الإشارة؟", "ما الفرق بين لغة الإشارة العربية والأمريكية؟", "ليه لغة الإشارة بتختلف من بلد لبلد؟"],
            "ما هي أشهر لغات الإشارة": ["ما الفرق بين لغة الإشارة العربية والأمريكية؟", "كيف أتعلم لغة الإشارة الأمريكية؟", "كيف أتعلم لغة الإشارة البريطانية؟"],
            "كيف أتعلم إشارات يومية": ["ما هي إشارة أكل؟", "ما هي إشارة مياه؟", "إزاي أتعلم إشارات بستخدمها كل يوم؟"],
            "ما هي إشارة أكل": ["ما هي إشارة مياه؟", "إيه إشارة أكل؟", "كيف أتعلم إشارات الطعام؟"],
            "ما هي إشارة مياه": ["ما هي إشارة أكل؟", "إيه إشارة مياه؟", "ما هي إشارة نوم؟"],
            "كيف أكون مدرس لغة إشارة": ["إزاي أبقى مدرس لغة إشارة؟", "كيف أتعلم لغة الإشارة؟", "ما هي أخطاء شائعة عند تعلم لغة الإشارة؟"],
            "ما هي أخطاء شائعة عند تعلم لغة الإشارة": ["إيه الأخطاء اللي بنعملها لما بنتعلم لغة الإشارة؟", "كيف أتعلم لغة الإشارة؟", "كيف أتعلم إشارات يومية؟"],
            "إزاي أتعلم لغة الإشارة": ["كيف أتعلم لغة الإشارة؟", "إيه إشارة سلام؟", "كيف أتعلم إشارات الأرقام؟"],
            "إيه هي لغة الإشارة": ["ما هي لغة الإشارة؟", "ما هي أهمية لغة الإشارة؟", "ما هي أشهر لغات الإشارة؟"],
            "إيه إشارة سلام": ["ما هي إشارة مرحبًا؟", "إيه إشارة شكرًا؟", "ما هي إشارة أحبك؟"],
            "إيه إشارة شكرًا": ["ما هي إشارة شكرًا؟", "إيه إشارة بحبك؟", "ما هي إشارة أمي؟"],
            "إيه إشارة بحبك": ["ما هي إشارة أحبك؟", "إيه إشارة ماما؟", "ما هي إشارة عائلة؟"],
            "إزاي أكلم حد أصم": ["كيف أتواصل مع شخص أصم؟", "نصايح عشان أتكلم مع الصم؟", "إزاي أعرف إذا الشخص أصم؟"],
            "نصايح عشان أتكلم مع الصم": ["كيف أتواصل مع شخص أصم؟", "إزاي أكلم حد أصم؟", "ما هي إشارة مرحبًا؟"],
            "ليه لغة الإشارة مهمة": ["ما هي أهمية لغة الإشارة؟", "إيه هي لغة الإشارة؟", "لماذا لغة الإشارة مختلفة في الدول؟"],
            "إيه الحروف في لغة الإشارة": ["ما هي الحروف في لغة الإشارة؟", "كيف أتعلم إشارات الأرقام؟", "ما هي إشارة أبي؟"],
            "إيه إشارة ماما": ["ما هي إشارة أمي؟", "إيه إشارة بابا؟", "ما هي إشارة صديق؟"],
            "إيه إشارة بابا": ["ما هي إشارة أبي؟", "إيه إشارة ماما؟", "ما هي إشارة عائلة؟"],
            "إيه إشارة إزايك": ["ما هي إشارة كيف حالك؟", "إيه إشارة سلام؟", "ما هي إشارة شكرًا؟"],
            "ليه لغة الإشارة بتختلف من بلد لبلد": ["لماذا لغة الإشارة مختلفة في الدول؟", "ما هي أشهر لغات الإشارة؟", "ما الفرق بين لغة الإشارة العربية والأمريكية؟"],
            "إيه أشهر لغات الإشارة": ["ما هي أشهر لغات الإشارة؟", "كيف أتعلم لغة الإشارة الأمريكية؟", "كيف أتعلم لغة الإشارة البريطانية؟"],
            "إزاي أتعلم إشارات بستخدمها كل يوم": ["كيف أتعلم إشارات يومية؟", "ما هي إشارة أكل؟", "ما هي إشارة مياه؟"],
            "إيه إشارة أكل": ["ما هي إشارة أكل؟", "ما هي إشارة مياه؟", "كيف أتعلم إشارات الطعام؟"],
            "إيه إشارة مياه": ["ما هي إشارة مياه؟", "ما هي إشارة أكل؟", "ما هي إشارة نوم؟"],
            "إزاي أبقى مدرس لغة إشارة": ["كيف أكون مدرس لغة إشارة؟", "كيف أتعلم لغة الإشارة؟", "ما هي أخطاء شائعة عند تعلم لغة الإشارة؟"],
            "إيه الأخطاء اللي بنعملها لما بنتعلم لغة الإشارة": ["ما هي أخطاء شائعة عند تعلم لغة الإشارة؟", "كيف أتعلم لغة الإشارة؟", "كيف أتعلم إشارات يومية؟"],
            "ما هي قواعد لغة الإشارة": ["ما هي لغة الإشارة؟", "كيف أتعلم لغة الإشارة الأمريكية؟", "ما الفرق بين لغة الإشارة العربية والأمريكية؟"],
            "كيف أتعلم لغة الإشارة الأمريكية": ["ما هي أشهر لغات الإشارة؟", "ما الفرق بين لغة الإشارة العربية والأمريكية؟", "كيف أتعلم إشارات الأرقام؟"],
            "ما الفرق بين لغة الإشارة العربية والأمريكية": ["ما هي أشهر لغات الإشارة؟", "كيف أتعلم لغة الإشارة الأمريكية؟", "ليه لغة الإشارة بتختلف من بلد لبلد؟"],
            "إيه إشارة نوم": ["ما هي إشارة نوم؟", "ما هي إشارة مياه؟", "ما هي إشارة سعيد؟"],
            "إيه إشارة مدرسة": ["ما هي إشارة مدرسة؟", "ما هي إشارة عمل؟", "ما هي إشارة متجر؟"],
            "كيف أتعلم إشارات الأرقام": ["ما هي الحروف في لغة الإشارة؟", "إيه الحروف في لغة الإشارة؟", "ما هي إشارة يوم؟"],
            "إزاي أعرف إذا الشخص أصم": ["كيف أتواصل مع شخص أصم؟", "نصايح عشان أتكلم مع الصم؟", "إيه إشارة سلام؟"],
            "ما هي إشارة صديق": ["ما هي إشارة عائلة؟", "إيه إشارة ماما؟", "إيه إشارة بابا؟"],
            "ما هي إشارة عائلة": ["ما هي إشارة صديق؟", "إيه إشارة ماما؟", "إيه إشارة بابا؟"],
            "كيف أتعلم إشارات الطعام": ["ما هي إشارة أكل؟", "إيه إشارة أكل؟", "ما هي إشارة مياه؟"],
            "ما هي إشارة يوم": ["ما هي إشارة أسبوع؟", "كيف أتعلم إشارات الأرقام؟", "ما هي إشارة سعيد؟"],
            "ما هي إشارة أسبوع": ["ما هي إشارة يوم؟", "كيف أتعلم إشارات الأرقام؟", "ما هي إشارة عمل؟"],
            "كيف أتعلم لغة الإشارة البريطانية": ["ما هي أشهر لغات الإشارة؟", "كيف أتعلم لغة الإشارة الأمريكية؟", "ما الفرق بين لغة الإشارة العربية والأمريكية؟"],
            "ما هي إشارة متجر": ["ما هي إشارة عمل؟", "إيه إشارة مدرسة؟", "ما هي إشارة يوم؟"],
            "ما هي إشارة عمل": ["ما هي إشارة متجر؟", "إيه إشارة مدرسة؟", "ما هي إشارة أسبوع؟"],
            "كيف أتعلم إشارات الألوان": ["ما هي إشارة سعيد؟", "ما هي إشارة يوم؟", "ما هي إشارة أكل؟"],
            "ما هي إشارة سعيد": ["ما هي إشارة يوم؟", "إيه إشارة نوم؟", "كيف أتعلم إشارات الألوان؟"]
        },
        en: {
            "what is sign language": ["how to learn sign language?", "why does sign language differ between countries?", "what are the most popular sign languages?"],
            "how to learn sign language": ["what is the sign for hello?", "how to learn daily signs?", "what are common mistakes when learning sign language?"],
            "what is the sign for hello": ["what is the sign for thank you?", "what is the sign for i love you?", "what is the sign for friend?"],
            "what is the sign for thank you": ["what is the sign for mom?", "what is the sign for how are you?", "what is the sign for dad?"],
            "what is the sign for i love you": ["what is the sign for friend?", "what is the sign for mom?", "what is the sign for family?"],
            "tips for communicating with deaf people": ["how to communicate with a deaf person?", "how to tell if someone is deaf?", "what is the sign for hello?"],
            "why is sign language important": ["what is sign language?", "what are the most popular sign languages?", "why does sign language differ between countries?"],
            "how to communicate with a deaf person": ["tips for communicating with deaf people?", "how to tell if someone is deaf?", "what is the sign for hello?"],
            "what are the letters in sign language": ["how to learn number signs?", "what is the sign for mom?", "what is the sign for dad?"],
            "what is the sign for mom": ["what is the sign for dad?", "what is the sign for family?", "what is the sign for friend?"],
            "what is the sign for dad": ["what is the sign for mom?", "what is the sign for friend?", "what is the sign for family?"],
            "what is the sign for how are you": ["what is the sign for hello?", "what is the sign for thank you?", "what is the sign for friend?"],
            "why does sign language differ between countries": ["what are the most popular sign languages?", "difference between arabic and american sign language?", "how to learn american sign language?"],
            "what are the most popular sign languages": ["difference between arabic and american sign language?", "how to learn american sign language?", "how to learn british sign language?"],
            "how to learn daily signs": ["what is the sign for eat?", "what is the sign for water?", "how to learn food signs?"],
            "what is the sign for eat": ["what is the sign for water?", "how to learn food signs?", "what is the sign for sleep?"],
            "what is the sign for water": ["what is the sign for eat?", "what is the sign for sleep?", "what is the sign for happy?"],
            "how to become a sign language teacher": ["how to learn sign language?", "what are common mistakes when learning sign language?", "how to learn daily signs?"],
            "what are common mistakes when learning sign language": ["how to learn sign language?", "how to learn daily signs?", "what is the sign for hello?"],
            "what are the rules of sign language": ["what is sign language?", "how to learn american sign language?", "difference between arabic and american sign language?"],
            "how to learn american sign language": ["what are the most popular sign languages?", "difference between arabic and american sign language?", "how to learn number signs?"],
            "difference between arabic and american sign language": ["what are the most popular sign languages?", "how to learn american sign language?", "why does sign language differ between countries?"],
            "what is the sign for sleep": ["what is the sign for water?", "what is the sign for happy?", "what is the sign for eat?"],
            "what is the sign for school": ["what is the sign for work?", "what is the sign for shop?", "what is the sign for day?"],
            "how to learn number signs": ["what are the letters in sign language?", "what is the sign for day?", "what is the sign for week?"],
            "how to tell if someone is deaf": ["how to communicate with a deaf person?", "tips for communicating with deaf people?", "what is the sign for hello?"],
            "what is the sign for friend": ["what is the sign for family?", "what is the sign for mom?", "what is the sign for dad?"],
            "what is the sign for family": ["what is the sign for friend?", "what is the sign for mom?", "what is the sign for dad?"],
            "how to learn food signs": ["what is the sign for eat?", "what is the sign for water?", "what is the sign for sleep?"],
            "what is the sign for day": ["what is the sign for week?", "how to learn number signs?", "what is the sign for happy?"],
            "what is the sign for week": ["what is the sign for day?", "how to learn number signs?", "what is the sign for work?"],
            "how to learn british sign language": ["what are the most popular sign languages?", "how to learn american sign language?", "difference between arabic and american sign language?"],
            "what is the sign for shop": ["what is the sign for work?", "what is the sign for school?", "what is the sign for day?"],
            "what is the sign for work": ["what is the sign for shop?", "what is the sign for school?", "what is the sign for week?"],
            "how to learn color signs": ["what is the sign for happy?", "what is the sign for day?", "what is the sign for eat?"],
            "what is the sign for happy": ["what is the sign for day?", "what is the sign for sleep?", "how to learn color signs?"]
        }
    };

    function levenshtein(a, b) {
        const matrix = [];
        for (let i = 0; i <= b.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= a.length; j++) {
            matrix[0][j] = j;
        }
        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) === a.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[b.length][a.length];
    }

    function normalizeText(text) {
        return text
            .toLowerCase()
            .replace(/[\u064B-\u065F\u0670]/g, '')
            .replace(/[إأآ]/g, 'ا')
            .replace(/ى/g, 'ي')
            .replace(/ة/g, 'ه')
            .replace(/\s+/g, ' ')
            .trim()
            .replace(/إزاي|ازاي|ازاى|ازى/g, 'إزاي')
            .replace(/إيه|ايه|اة|اي/g, 'إيه');
    }

    function fuzzyMatch(input, target) {
        const normalizedInput = normalizeText(input);
        const normalizedTarget = normalizeText(target);
        const distance = levenshtein(normalizedInput, normalizedTarget);
        const maxLength = Math.max(normalizedInput.length, normalizedTarget.length);
        const similarity = maxLength ? 1 - distance / maxLength : 1;
        return similarity > 0.65 || normalizedInput.includes(normalizedTarget) || normalizedTarget.includes(normalizedInput);
    }

    function suggestSimilarQuestion(input, language) {
        const normalizedInput = normalizeText(input);
        let closestMatch = null;
        let highestSimilarity = 0;

        for (const question in signLanguageData[language]) {
            const normalizedQuestion = normalizeText(question);
            const distance = levenshtein(normalizedInput, normalizedQuestion);
            const maxLength = Math.max(normalizedInput.length, normalizedQuestion.length);
            const similarity = maxLength ? 1 - distance / maxLength : 1;

            if (similarity > highestSimilarity && similarity > 0.5) {
                highestSimilarity = similarity;
                closestMatch = question;
            }
        }

        return closestMatch;
    }

    function addMessage(content, className) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${className}`;
        messageDiv.textContent = content;
        chatbotMessages.appendChild(messageDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    function addSuggestions(suggestions, language) {
        const suggestionDiv = document.createElement('div');
        suggestionDiv.className = 'message bot suggestions';
        suggestionDiv.innerHTML = `<strong>${language === 'ar' ? 'أسئلة مقترحة:' : 'Suggested questions:'}</strong><br>`;
        suggestions.forEach(suggestion => {
            const button = document.createElement('button');
            button.className = 'suggestion-button';
            button.textContent = suggestion;
            button.onclick = () => {
                chatbotInput.value = suggestion;
                chatbotSend.click();
            };
            suggestionDiv.appendChild(button);
            suggestionDiv.appendChild(document.createElement('br'));
        });
        chatbotMessages.appendChild(suggestionDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot typing';
        typingDiv.innerHTML = '<div class="typing-dots"><span>.</span><span>.</span><span>.</span></div>';
        chatbotMessages.appendChild(typingDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
        return typingDiv;
    }

    function removeTypingIndicator(typingDiv) {
        if (typingDiv) {
            typingDiv.remove();
        }
    }

    function clearChat() {
        while (chatbotMessages.firstChild) {
            chatbotMessages.removeChild(chatbotMessages.firstChild);
        }
        showWelcomeMessage();
    }

    function showWelcomeMessage() {
        addMessage('مرحبًا! أنا مرسال بوت، هنا لمساعدتك في تعلم لغة الإشارة. اسألني أي شيء مثل "كيف أتعلم لغة الإشارة؟" أو "ما هي إشارة شكرًا؟" 😊', 'bot');
        addSuggestions(['ما هي لغة الإشارة؟', 'كيف أتعلم لغة الإشارة؟', 'ما هي إشارة مرحبًا؟'], 'ar');
    }

    chatbotToggle.addEventListener('click', () => {
        try {
            chatbotContainer.classList.toggle('active');
            if (chatbotContainer.classList.contains('active') && chatbotMessages.children.length === 0) {
                showWelcomeMessage();
            }
        } catch (error) {
            console.error('خطأ في فتح/إغلاق الشات بوت:', error);
        }
    });

    chatbotSend.addEventListener('click', () => {
        try {
            const userInput = chatbotInput.value.trim();
            if (!userInput) return;

            chatbotSend.disabled = true;
            addMessage(userInput, 'user');
            const typingDiv = showTypingIndicator();

            setTimeout(() => {
                removeTypingIndicator(typingDiv);
                processUserInput(userInput);
                chatbotInput.value = ''; // Clear input field after sending
                chatbotSend.disabled = false;
            }, 1000);
        } catch (error) {
            console.error('خطأ في معالجة إدخال المستخدم:', error);
            addMessage('حدث خطأ، من فضلك حاول مرة أخرى.', 'bot');
            chatbotSend.disabled = false;
        }
    });

    chatbotInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && chatbotInput.value.trim() && !chatbotSend.disabled) {
            chatbotSend.click();
        }
    });

    chatbotClear.addEventListener('click', () => {
        try {
            clearChat();
        } catch (error) {
            console.error('خطأ في مسح الشات:', error);
        }
    });

    function processUserInput(input) {
        try {
            const normalizedInput = normalizeText(input);
            let response = null;
            const isArabic = /[\u0600-\u06FF]/.test(input) || !/[a-zA-Z]/.test(input);
            const language = isArabic ? 'ar' : 'en';

            let matchedQuestion = null;
            for (const question in signLanguageData[language]) {
                if (fuzzyMatch(input, question)) {
                    response = signLanguageData[language][question];
                    matchedQuestion = question;
                    break;
                }
            }

            if (!response) {
                const similarQuestion = suggestSimilarQuestion(input, language);
                if (similarQuestion) {
                    response = isArabic
                        ? `يبدو أنك تريد السؤال عن "${similarQuestion}"؟ الإجابة هي: ${signLanguageData[language][similarQuestion]}`
                        : `It seems you meant to ask about "${similarQuestion}"? The answer is: ${signLanguageData[language][similarQuestion]}`;
                    matchedQuestion = similarQuestion;
                } else {
                    response = isArabic
                        ? 'معلش، مش فاهم سؤالك كويس. جرب اسأل عن حاجة زي "إزاي أتعلم لغة الإشارة؟" أو زور صفحة التعليم بتاعتنا: https://www.youtube.com/playlist?list=PLaQzmDaYayMCuW3Y0LhKnYON8u5_QQYsW 😊'
                        : 'Sorry, I didn’t quite get that. Try asking something like "How to learn sign language?" or visit our learning page: https://www.youtube.com/playlist?list=PLaQzmDaYayMCuW3Y0LhKnYON8u5_QQYsW 😊';
                }
            }

            addMessage(response, 'bot');
            if (matchedQuestion && suggestedQuestions[language][matchedQuestion]) {
                addSuggestions(suggestedQuestions[language][matchedQuestion], language);
            }
        } catch (error) {
            console.error('خطأ في معالجة الإدخال:', error);
            addMessage('حدث خطأ، من فضلك حاول مرة أخرى.', 'bot');
        }
    }

    // Add CSS for suggestion buttons
    const style = document.createElement('style');
    style.textContent = `
        .suggestions {
            background: linear-gradient(135deg, #ff9100, #e68900);
            color: white;
            padding: 15px;
            border-radius: 12px;
            margin: 12px 0;
            max-width: 85%;
            box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
        }
        .suggestion-button {
            background: #B22222;
            color: white;
            border: none;
            padding: 8px 15px;
            margin: 5px 0;
            border-radius: 20px;
            cursor: pointer;
            font-size: 14px;
            transition: background 0.3s, transform 0.2s;
            display: inline-block;
        }
        .suggestion-button:hover {
            background: #8B0000;
            transform: scale(1.05);
        }
    `;
    document.head.appendChild(style);
});