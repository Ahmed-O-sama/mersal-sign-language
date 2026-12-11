// Firebase Database Functions
import { firestore, database } from './firebase-config.js';
import { 
  collection, addDoc, getDoc, getDocs, updateDoc, deleteDoc, doc, query, where, orderBy, limit 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { 
  ref, set, get, update, remove, push, onValue 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// Firestore Functions
export const db = {
  // Create a document
  create: async (collectionName, data) => {
    try {
      const docRef = await addDoc(collection(firestore, collectionName), {
        ...data,
        createdAt: new Date().toISOString()
      });
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error("Error adding document:", error);
      return { success: false, error: error.message };
    }
  },

  // Read a document
  read: async (collectionName, docId) => {
    try {
      const docRef = doc(firestore, collectionName, docId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { success: true, data: { id: docSnap.id, ...docSnap.data() } };
      } else {
        return { success: false, error: "Document does not exist" };
      }
    } catch (error) {
      console.error("Error getting document:", error);
      return { success: false, error: error.message };
    }
  },

  // Update a document
  update: async (collectionName, docId, data) => {
    try {
      const docRef = doc(firestore, collectionName, docId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString()
      });
      return { success: true };
    } catch (error) {
      console.error("Error updating document:", error);
      return { success: false, error: error.message };
    }
  },

  // Delete a document
  delete: async (collectionName, docId) => {
    try {
      await deleteDoc(doc(firestore, collectionName, docId));
      return { success: true };
    } catch (error) {
      console.error("Error deleting document:", error);
      return { success: false, error: error.message };
    }
  },

  // Query documents
  query: async (collectionName, conditions = [], orderByField = null, limitCount = null) => {
    try {
      let q = collection(firestore, collectionName);
      
      if (conditions.length > 0) {
        conditions.forEach(condition => {
          q = query(q, where(condition.field, condition.operator, condition.value));
        });
      }
      
      if (orderByField) {
        q = query(q, orderBy(orderByField.field, orderByField.direction || 'asc'));
      }
      
      if (limitCount) {
        q = query(q, limit(limitCount));
      }
      
      const querySnapshot = await getDocs(q);
      const results = [];
      
      querySnapshot.forEach((doc) => {
        results.push({ id: doc.id, ...doc.data() });
      });
      
      return { success: true, data: results };
    } catch (error) {
      console.error("Error querying documents:", error);
      return { success: false, error: error.message };
    }
  }
};

// Realtime Database Functions
export const rtdb = {
  // Set data
  set: async (path, data) => {
    try {
      await set(ref(database, path), data);
      return { success: true };
    } catch (error) {
      console.error("Error setting data:", error);
      return { success: false, error: error.message };
    }
  },

  // Get data once
  get: async (path) => {
    try {
      const snapshot = await get(ref(database, path));
      if (snapshot.exists()) {
        return { success: true, data: snapshot.val() };
      } else {
        return { success: false, error: "No data available" };
      }
    } catch (error) {
      console.error("Error getting data:", error);
      return { success: false, error: error.message };
    }
  },

  // Update data
  update: async (path, data) => {
    try {
      await update(ref(database, path), data);
      return { success: true };
    } catch (error) {
      console.error("Error updating data:", error);
      return { success: false, error: error.message };
    }
  },

  // Remove data
  remove: async (path) => {
    try {
      await remove(ref(database, path));
      return { success: true };
    } catch (error) {
      console.error("Error removing data:", error);
      return { success: false, error: error.message };
    }
  },

  // Push data (generates unique key)
  push: async (path, data) => {
    try {
      const newRef = push(ref(database, path));
      await set(newRef, data);
      return { success: true, key: newRef.key };
    } catch (error) {
      console.error("Error pushing data:", error);
      return { success: false, error: error.message };
    }
  },

  // Listen for real-time updates
  listen: (path, callback) => {
    const dataRef = ref(database, path);
    const unsubscribe = onValue(dataRef, (snapshot) => {
      const data = snapshot.val();
      callback(data);
    });
    
    return unsubscribe; // Call this function to stop listening
  }
};