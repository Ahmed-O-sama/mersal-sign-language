/**
 * ملف معالجة حالة التسجيل في الصفحة الرئيسية
 */

document.addEventListener('DOMContentLoaded', function() {
    // التحقق من توفر Firebase
    if (typeof firebase === 'undefined') {
        console.error('Firebase غير متوفر. تأكد من تحميل مكتبات Firebase بشكل صحيح.');
        return;
    }

    console.log('جاري تحميل معالج المصادقة...');

    // مراقبة حالة تسجيل الدخول
    firebase.auth().onAuthStateChanged(function(user) {
        const loginLink = document.getElementById('login-link');
        const signupLink = document.getElementById('signup-link');
        const userProfileLink = document.getElementById('user-profile-link');
        const userNameSpan = document.getElementById('user-name');

        if (user) {
            // المستخدم مسجل الدخول
            console.log('المستخدم مسجل الدخول:', user.displayName);
            
            if (loginLink) loginLink.style.display = 'none';
            if (signupLink) signupLink.style.display = 'none';
            if (userProfileLink) userProfileLink.style.display = 'block';

            // تحديث اسم المستخدم
            if (userNameSpan) {
                userNameSpan.textContent = user.displayName || 'المستخدم';
            }

            // تحميل بيانات المستخدم من Firestore إذا لزم الأمر
            if (typeof firebase.firestore !== 'undefined') {
                try {
                    firebase.firestore().collection('users').doc(user.uid).get()
                        .then((doc) => {
                            if (doc.exists && userNameSpan) {
                                const userData = doc.data();
                                if (userData.displayName) {
                                    userNameSpan.textContent = userData.displayName;
                                }
                            }
                        })
                        .catch((error) => {
                            console.error('خطأ في تحميل بيانات المستخدم:', error);
                        });
                } catch (error) {
                    console.error('خطأ في الوصول إلى Firestore:', error);
                }
            }
        } else {
            // المستخدم غير مسجل الدخول
            console.log('المستخدم غير مسجل الدخول');
            
            if (loginLink) loginLink.style.display = 'block';
            if (signupLink) signupLink.style.display = 'block';
            if (userProfileLink) userProfileLink.style.display = 'none';
        }
    });

    // معالجة زر تسجيل الخروج
    const signoutButton = document.getElementById('signout-button');
    if (signoutButton) {
        signoutButton.addEventListener('click', function() {
            firebase.auth().signOut()
                .then(function() {
                    // تم تسجيل الخروج بنجاح
                    Swal.fire({
                        icon: 'success',
                        title: 'تم تسجيل الخروج بنجاح',
                        text: 'نتمنى رؤيتك مرة أخرى قريبًا',
                        confirmButtonColor: '#ff9100'
                    }).then(() => {
                        if (typeof showHome === 'function') {
                            showHome();
                        } else {
                            window.location.reload();
                        }
                    });
                })
                .catch(function(error) {
                    // فشل تسجيل الخروج
                    console.error('خطأ تسجيل الخروج:', error);
                    Swal.fire({
                        icon: 'error',
                        title: 'خطأ',
                        text: 'حدث خطأ أثناء تسجيل الخروج',
                        confirmButtonColor: '#ff9100'
                    });
                });
        });
    }

    // معالجة زر عرض الملف الشخصي
    const profileLink = document.getElementById('user-profile-link');
    if (profileLink) {
        profileLink.addEventListener('click', function(e) {
            if (typeof showProfile === 'function') {
                e.preventDefault();
                showProfile();
            }
        });
    }

    // تحديث معلومات الملف الشخصي
    function updateProfileInfo() {
        const user = firebase.auth().currentUser;
        if (!user) return;

        const profileName = document.getElementById('profile-name');
        const profileEmail = document.getElementById('profile-email');
        const profileCreated = document.getElementById('profile-created');

        if (profileName) profileName.textContent = user.displayName || 'غير متوفر';
        if (profileEmail) profileEmail.textContent = user.email || 'غير متوفر';

        // تحميل بيانات إضافية من Firestore
        if (typeof firebase.firestore !== 'undefined') {
            try {
                firebase.firestore().collection('users').doc(user.uid).get()
                    .then((doc) => {
                        if (doc.exists && profileCreated) {
                            const userData = doc.data();
                            if (userData.createdAt) {
                                const date = userData.createdAt.toDate();
                                profileCreated.textContent = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
                            }
                        }
                    })
                    .catch((error) => {
                        console.error('خطأ في تحميل بيانات المستخدم:', error);
                    });
            } catch (error) {
                console.error('خطأ في الوصول إلى Firestore:', error);
            }
        }
    }

    // تحديث الملف الشخصي عند عرضه
    const showProfileFunction = window.showProfile;
    if (typeof showProfileFunction === 'function') {
        window.showProfile = function() {
            showProfileFunction();
            updateProfileInfo();
        };
    }
});