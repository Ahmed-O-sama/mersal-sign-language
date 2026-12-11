/**
 * ملف التعامل مع قاعدة بيانات Supabase
 */

import { supabase } from './supabase-config.js';

/**
 * وظائف قاعدة البيانات
 */
export const db = {
    /**
     * إنشاء مستند جديد
     * @param {string} tableName - اسم الجدول
     * @param {Object} data - البيانات المراد حفظها
     * @returns {Promise<Object>} - نتيجة العملية
     */
    create: async (tableName, data) => {
        try {
            const { data: result, error } = await supabase
                .from(tableName)
                .insert([{
                    ...data,
                    created_at: new Date().toISOString()
                }])
                .select();
            
            if (error) throw error;
            
            return {
                success: true,
                id: result[0].id
            };
        } catch (error) {
            console.error(`خطأ في إضافة مستند إلى ${tableName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * قراءة مستند واحد
     * @param {string} tableName - اسم الجدول
     * @param {string} id - معرف المستند
     * @returns {Promise<Object>} - نتيجة العملية
     */
    read: async (tableName, id) => {
        try {
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .eq('id', id)
                .single();
            
            if (error) throw error;
            
            return {
                success: true,
                data
            };
        } catch (error) {
            console.error(`خطأ في قراءة مستند من ${tableName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * تحديث مستند
     * @param {string} tableName - اسم الجدول
     * @param {string} id - معرف المستند
     * @param {Object} data - البيانات المراد تحديثها
     * @returns {Promise<Object>} - نتيجة العملية
     */
    update: async (tableName, id, data) => {
        try {
            const { error } = await supabase
                .from(tableName)
                .update({
                    ...data,
                    updated_at: new Date().toISOString()
                })
                .eq('id', id);
            
            if (error) throw error;
            
            return {
                success: true
            };
        } catch (error) {
            console.error(`خطأ في تحديث مستند في ${tableName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * حذف مستند
     * @param {string} tableName - اسم الجدول
     * @param {string} id - معرف المستند
     * @returns {Promise<Object>} - نتيجة العملية
     */
    delete: async (tableName, id) => {
        try {
            const { error } = await supabase
                .from(tableName)
                .delete()
                .eq('id', id);
            
            if (error) throw error;
            
            return {
                success: true
            };
        } catch (error) {
            console.error(`خطأ في حذف مستند من ${tableName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * البحث عن مستندات
     * @param {string} tableName - اسم الجدول
     * @param {Object} filters - معايير البحث
     * @param {Object} options - خيارات إضافية (الترتيب، الحد، إلخ)
     * @returns {Promise<Object>} - نتيجة العملية
     */
    query: async (tableName, filters = {}, options = {}) => {
        try {
            let query = supabase
                .from(tableName)
                .select('*');
            
            // تطبيق المرشحات
            Object.entries(filters).forEach(([key, value]) => {
                query = query.eq(key, value);
            });
            
            // تطبيق الترتيب
            if (options.orderBy) {
                const { column, ascending = true } = options.orderBy;
                query = query.order(column, { ascending });
            }
            
            // تطبيق الحد
            if (options.limit) {
                query = query.limit(options.limit);
            }
            
            const { data, error } = await query;
            
            if (error) throw error;
            
            return {
                success: true,
                data
            };
        } catch (error) {
            console.error(`خطأ في البحث عن مستندات في ${tableName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    }
};

/**
 * وظائف التخزين
 */
export const storage = {
    /**
     * رفع ملف
     * @param {string} bucketName - اسم الحاوية
     * @param {string} path - مسار الملف
     * @param {File} file - الملف المراد رفعه
     * @returns {Promise<Object>} - نتيجة العملية
     */
    upload: async (bucketName, path, file) => {
        try {
            const { data, error } = await supabase.storage
                .from(bucketName)
                .upload(path, file, {
                    cacheControl: '3600',
                    upsert: true
                });
            
            if (error) throw error;
            
            // الحصول على رابط الملف
            const { data: urlData } = supabase.storage
                .from(bucketName)
                .getPublicUrl(path);
            
            return {
                success: true,
                path: data.path,
                url: urlData.publicUrl
            };
        } catch (error) {
            console.error(`خطأ في رفع ملف إلى ${bucketName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * تنزيل ملف
     * @param {string} bucketName - اسم الحاوية
     * @param {string} path - مسار الملف
     * @returns {Promise<Object>} - نتيجة العملية
     */
    download: async (bucketName, path) => {
        try {
            const { data, error } = await supabase.storage
                .from(bucketName)
                .download(path);
            
            if (error) throw error;
            
            return {
                success: true,
                data
            };
        } catch (error) {
            console.error(`خطأ في تنزيل ملف من ${bucketName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * حذف ملف
     * @param {string} bucketName - اسم الحاوية
     * @param {string} path - مسار الملف
     * @returns {Promise<Object>} - نتيجة العملية
     */
    delete: async (bucketName, path) => {
        try {
            const { error } = await supabase.storage
                .from(bucketName)
                .remove([path]);
            
            if (error) throw error;
            
            return {
                success: true
            };
        } catch (error) {
            console.error(`خطأ في حذف ملف من ${bucketName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * الحصول على رابط عام للملف
     * @param {string} bucketName - اسم الحاوية
     * @param {string} path - مسار الملف
     * @returns {Promise<Object>} - نتيجة العملية
     */
    getPublicUrl: (bucketName, path) => {
        try {
            const { data } = supabase.storage
                .from(bucketName)
                .getPublicUrl(path);
            
            return {
                success: true,
                url: data.publicUrl
            };
        } catch (error) {
            console.error(`خطأ في الحصول على رابط عام لملف من ${bucketName}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    }
};
