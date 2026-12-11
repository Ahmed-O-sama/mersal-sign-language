/**
 * ملف توجيه المستخدمين من الصفحات المدمجة إلى الصفحات المستقلة
 */

document.addEventListener('DOMContentLoaded', function() {
    const currentUrl = window.location.href;
    
    // التوجيه من صفحة تسجيل الدخول المدمجة
    if (currentUrl.includes('#login')) {
        window.location.href = 'login.html';
    }
    
    // التوجيه من صفحة الاشتراك المدمجة
    if (currentUrl.includes('#signup')) {
        window.location.href = 'signup.html';
    }
});