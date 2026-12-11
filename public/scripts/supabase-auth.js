/**
 * ملف التعامل مع Supabase للمصادقة وإدارة المستخدمين
 */

import { supabase } from './supabase-config.js';

/**
 * تسجيل مستخدم جديد
 * @param {string} email - البريد الإلكتروني
 * @param {string} password - كلمة المرور
 * @param {Object} userData - بيانات المستخدم الإضافية
 * @returns {Promise<Object>} - نتيجة العملية
 */
export async function registerUser(email, password, userData = {}) {
    try {
        // إنشاء المستخدم في Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    displayName: userData.displayName || '',
                    ...userData
                }
            }
        });

        if (authError) throw authError;

        // إنشاء سجل المستخدم في جدول المستخدمين
        if (authData.user) {
            const { error: profileError } = await supabase
                .from('users')
                .insert([{
                    id: authData.user.id,
                    email: email,
                    display_name: userData.displayName || '',
                    created_at: new Date().toISOString(),
                    last_login: new Date().toISOString(),
                    ...userData
                }]);

            if (profileError) {
                console.error("خطأ في إنشاء ملف المستخدم:", profileError);
                // لا نريد إفشال عملية التسجيل إذا فشل إنشاء الملف الشخصي
            }
        }

        return {
            success: true,
            user: authData.user
        };
    } catch (error) {
        console.error("خطأ في تسجيل المستخدم:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * تسجيل الدخول
 * @param {string} email - البريد الإلكتروني
 * @param {string} password - كلمة المرور
 * @returns {Promise<Object>} - نتيجة العملية
 */
export async function loginUser(email, password) {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        // تحديث وقت آخر تسجيل دخول
        if (data.user) {
            const { error: updateError } = await supabase
                .from('users')
                .update({ last_login: new Date().toISOString() })
                .eq('id', data.user.id);

            if (updateError) {
                console.warn("تعذر تحديث وقت تسجيل الدخول:", updateError);
                // لا نريد إفشال عملية تسجيل الدخول إذا فشل التحديث
            }
        }

        return {
            success: true,
            user: data.user
        };
    } catch (error) {
        console.error("خطأ في تسجيل الدخول:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * تسجيل الدخول باستخدام Google
 * @returns {Promise<Object>} - نتيجة العملية
 */
export async function signInWithGoogle() {
    try {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google'
        });

        if (error) throw error;

        return {
            success: true,
            url: data.url
        };
    } catch (error) {
        console.error("خطأ في تسجيل الدخول باستخدام Google:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * تسجيل الخروج
 * @returns {Promise<Object>} - نتيجة العملية
 */
export async function logoutUser() {
    try {
        const { error } = await supabase.auth.signOut();
        
        if (error) throw error;
        
        return {
            success: true
        };
    } catch (error) {
        console.error("خطأ في تسجيل الخروج:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * الحصول على المستخدم الحالي
 * @returns {Object|null} - بيانات المستخدم الحالي أو null
 */
export function getCurrentUser() {
    return supabase.auth.getUser()
        .then(({ data }) => data.user)
        .catch(error => {
            console.error("خطأ في الحصول على المستخدم الحالي:", error);
            return null;
        });
}

/**
 * مراقبة حالة المصادقة
 * @param {Function} callback - الدالة التي سيتم استدعاؤها عند تغيير حالة المصادقة
 * @returns {Function} - دالة لإلغاء المراقبة
 */
export function onAuthStateChange(callback) {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
        callback(session?.user || null);
    });
    
    return data.subscription.unsubscribe;
}

/**
 * الحصول على ملف المستخدم
 * @param {string} userId - معرف المستخدم
 * @returns {Promise<Object>} - نتيجة العملية
 */
export async function getUserProfile(userId) {
    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();
        
        if (error) throw error;
        
        return {
            success: true,
            profile: data
        };
    } catch (error) {
        console.error("خطأ في الحصول على ملف المستخدم:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * تحديث ملف المستخدم
 * @param {string} userId - معرف المستخدم
 * @param {Object} profileData - بيانات الملف الشخصي الجديدة
 * @returns {Promise<Object>} - نتيجة العملية
 */
export async function updateUserProfile(userId, profileData) {
    try {
        const { error } = await supabase
            .from('users')
            .update({
                ...profileData,
                updated_at: new Date().toISOString()
            })
            .eq('id', userId);
        
        if (error) throw error;
        
        return {
            success: true
        };
    } catch (error) {
        console.error("خطأ في تحديث ملف المستخدم:", error);
        return {
            success: false,
            error: error.message
        };
    }
}
