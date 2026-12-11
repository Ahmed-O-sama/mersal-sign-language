// استيراد تكوين Firebase
import { auth, db } from './firebase-config.js';

// تسجيل مستخدم جديد
export async function registerUser(name, email, password) {
    try {
        // إنشاء المستخدم في Firebase Authentication
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // إضافة معلومات إضافية في Firestore
        await db.collection('users').doc(user.uid).set({
            name: name,
            email: email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        // تحديث اسم العرض للمستخدم
        await user.updateProfile({
            displayName: name
        });

        return {
            success: true,
            user: {
                uid: user.uid,
                name: name,
                email: email
            }
        };
    } catch (error) {
        console.error('خطأ في تسجيل المستخدم:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// تسجيل الدخول
export async function loginUser(email, password) {
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // الحصول على معلومات إضافية من Firestore
        const userDoc = await db.collection('users').doc(user.uid).get();
        const userData = userDoc.data();

        return {
            success: true,
            user: {
                uid: user.uid,
                name: userData.name || user.displayName,
                email: user.email,
                createdAt: userData.createdAt ? userData.createdAt.toDate() : null
            }
        };
    } catch (error) {
        console.error('خطأ في تسجيل الدخول:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// تسجيل الخروج
export async function logoutUser() {
    try {
        await auth.signOut();
        return { success: true };
    } catch (error) {
        console.error('خطأ في تسجيل الخروج:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// مراقبة حالة المصادقة
export function onAuthStateChange(callback) {
    return auth.onAuthStateChanged(async (user) => {
        if (user) {
            // المستخدم مسجل الدخول
            try {
                const userDoc = await db.collection('users').doc(user.uid).get();
                const userData = userDoc.data();

                callback({
                    uid: user.uid,
                    name: userData.name || user.displayName,
                    email: user.email,
                    createdAt: userData.createdAt ? userData.createdAt.toDate() : null
                });
            } catch (error) {
                console.error('خطأ في الحصول على بيانات المستخدم:', error);
                callback({
                    uid: user.uid,
                    name: user.displayName,
                    email: user.email
                });
            }
        } else {
            // المستخدم غير مسجل الدخول
            callback(null);
        }
    });
}

// الحصول على معلومات المستخدم الحالي
export async function getUserProfile() {
    const user = auth.currentUser;
    if (!user) {
        return null;
    }

    try {
        const userDoc = await db.collection('users').doc(user.uid).get();
        const userData = userDoc.data();

        return {
            uid: user.uid,
            name: userData.name || user.displayName,
            email: user.email,
            createdAt: userData.createdAt ? userData.createdAt.toDate() : null
        };
    } catch (error) {
        console.error('خطأ في الحصول على الملف الشخصي:', error);
        return null;
    }
}

// جعل الوظائف متاحة عالميًا
window.registerUser = registerUser;
window.loginUser = loginUser;
window.logoutUser = logoutUser;
window.onAuthStateChange = onAuthStateChange;
window.getUserProfile = getUserProfile;
