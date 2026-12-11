/**
 * ملف تكوين Supabase
 * يحتوي على تهيئة Supabase وتصدير الخدمات الأساسية
 */

console.log('supabase-config.js loading...');

// استيراد مكتبة Supabase
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// تكوين Supabase
const supabaseConfig = {
  url: 'https://fpnyglebqijvrbflysow.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZwbnlnbGVicWlqdnJiZmx5c293Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY1NDYwMDQsImV4cCI6MjA2MjEyMjAwNH0.TMF19nG4n_QK-NHrG2GDWcR0gaikRtIt0RcgWFqohmM'
};

console.log('supabase-config.js: Creating Supabase client...');

// تهيئة Supabase مع تمكين تخزين الجلسة في localStorage
const supabase = createClient(supabaseConfig.url, supabaseConfig.anonKey, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// التحقق من وجود جلسة
supabase.auth.getSession().then(({ data }) => {
  console.log('supabase-config.js: Session check:', !!data.session);
  if (data.session) {
    console.log('supabase-config.js: User is logged in:', data.session.user.email);
  }
}).catch(error => {
  console.error('supabase-config.js: Error checking session:', error);
});

console.log("supabase-config.js: Supabase initialized successfully");

// تصدير الخدمات لاستخدامها في ملفات أخرى
export {
  supabase,
  supabaseConfig
};

// جعل الخدمات متاحة عالميًا للتوافق مع الكود القديم
window.supabaseClient = supabase;

// توفير واجهة متوافقة مع Firebase للتسهيل على الكود القديم
// هذا يساعد في الانتقال السلس من Firebase إلى Supabase
window.firebaseAuth = {
  currentUser: null,
  onAuthStateChanged: (callback) => {
    // استمع لتغييرات المصادقة من Supabase
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      window.firebaseAuth.currentUser = session?.user || null;
      callback(session?.user || null);
    });
    return authListener;
  },
  signInWithEmailAndPassword: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) throw error;
    return { user: data.user };
  },
  createUserWithEmailAndPassword: async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });
    if (error) throw error;
    return { user: data.user };
  },
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
};

// توفير واجهة متوافقة مع Firestore
window.firebaseDb = {
  collection: (collectionName) => {
    return {
      doc: (docId) => {
        return {
          get: async () => {
            const { data, error } = await supabase
              .from(collectionName)
              .select('*')
              .eq('id', docId)
              .single();

            if (error) throw error;

            return {
              exists: !!data,
              data: () => data,
              id: docId
            };
          },
          set: async (data) => {
            const { error } = await supabase
              .from(collectionName)
              .upsert({ id: docId, ...data });

            if (error) throw error;
          },
          update: async (data) => {
            const { error } = await supabase
              .from(collectionName)
              .update(data)
              .eq('id', docId);

            if (error) throw error;
          }
        };
      },
      add: async (data) => {
        const { data: result, error } = await supabase
          .from(collectionName)
          .insert([data])
          .select();

        if (error) throw error;

        return {
          id: result[0].id
        };
      }
    };
  }
};

// توفير واجهة متوافقة مع Firebase Storage
window.firebaseStorage = {
  ref: (path) => {
    return {
      put: async (file) => {
        const { data, error } = await supabase.storage
          .from('default-bucket')
          .upload(path, file);

        if (error) throw error;

        return {
          ref: {
            getDownloadURL: async () => {
              const { data } = supabase.storage
                .from('default-bucket')
                .getPublicUrl(path);

              return data.publicUrl;
            }
          }
        };
      }
    };
  }
};
