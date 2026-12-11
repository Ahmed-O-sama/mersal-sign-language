#!/bin/bash

echo "تشغيل تطبيق مرسال للغة الإشارة..."
echo ""
echo "ملاحظة: يجب أن يكون لديك Python 3.8 أو أحدث مثبت على جهازك"

# تشغيل البيئة الافتراضية إذا كانت موجودة
if [ -f .venv/bin/activate ]; then
    echo "تنشيط البيئة الافتراضية..."
    source .venv/bin/activate
else
    echo "البيئة الافتراضية غير موجودة. سيتم استخدام Python المثبت على النظام."
fi

# التحقق من وجود المكتبات المطلوبة
echo "تحقق من وجود المكتبات المطلوبة..."
if ! pip freeze | grep -q "flask"; then
    echo "تثبيت المكتبات المطلوبة..."
    pip install -r requirements.txt
fi

# تشغيل خادم Flask في الخلفية
echo "تشغيل خادم Flask..."
python flask_sign_server.py &
FLASK_PID=$!

# انتظار 3 ثوانٍ ليستعد خادم Flask
echo "انتظار تشغيل خادم Flask..."
sleep 3

# تشغيل خادم الملفات الثابتة في الخلفية
echo "تشغيل خادم الملفات الثابتة..."
cd public
python -m http.server 8000 &
HTTP_PID=$!

# العودة إلى المجلد الرئيسي
cd ..

# انتظار ثانيتين
sleep 2

# فتح المتصفح الافتراضي
echo "فتح التطبيق في المتصفح..."
if [ "$(uname)" == "Darwin" ]; then
    # macOS
    open http://localhost:8000/Gproj.html
elif [ "$(expr substr $(uname -s) 1 5)" == "Linux" ]; then
    # Linux
    xdg-open http://localhost:8000/Gproj.html
fi

echo ""
echo "تم تشغيل التطبيق بنجاح!"
echo "- خادم Flask يعمل على المنفذ 8080"
echo "- خادم الملفات الثابتة يعمل على المنفذ 8000"
echo "- تم فتح التطبيق في المتصفح"
echo ""
echo "اضغط على Ctrl+C لإيقاف الخوادم وإنهاء التطبيق"

# انتظار إلغاء التشغيل
trap "kill $FLASK_PID $HTTP_PID; exit" INT
wait