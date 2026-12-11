// Firebase Authentication Functions
import {
  auth, 
  firestore, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  serverTimestamp 
} from './public/scripts/firebase-config.js';

// Register new user
export async function registerUser(email, password, userData) {
  try {
    // Create user with email and password
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Save additional user data to Firestore
    await setDoc(doc(firestore, "users", user.uid), {
      email: email,
      ...userData,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp()
    });

    return { success: true, user };
  } catch (error) {
    console.error("Error registering user:", error);
    return { success: false, error: error.message };
  }
}

// Login user
export async function loginUser(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    // Update last login timestamp
    await updateDoc(doc(firestore, "users", userCredential.user.uid), {
      lastLogin: serverTimestamp()
    });

    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error("Error logging in:", error);
    return { success: false, error: error.message };
  }
}

// Google Sign-in
export async function signInWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    // Check if it's a new user
    const isNewUser = result._tokenResponse.isNewUser;
    if (isNewUser) {
      // Save user data to Firestore
      await setDoc(doc(firestore, "users", result.user.uid), {
        email: result.user.email,
        displayName: result.user.displayName,
        photoURL: result.user.photoURL,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      });
    } else {
      // Update last login timestamp for existing users
      await updateDoc(doc(firestore, "users", result.user.uid), {
        lastLogin: serverTimestamp()
      });
    }

    return { success: true, user: result.user };
  } catch (error) {
    console.error("Error signing in with Google:", error);
    return { success: false, error: error.message };
  }
}

// Logout user
export async function logoutUser() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error("Error logging out:", error);
    return { success: false, error: error.message };
  }
}

// Get current user
export function getCurrentUser() {
  return auth.currentUser;
}

// Auth state observer
export function onAuthStateChange(callback) {
  return onAuthStateChanged(auth, callback);
}

// Get user profile
export async function getUserProfile(userId) {
  try {
    const userDoc = await getDoc(doc(firestore, "users", userId));
    if (userDoc.exists()) {
      return { success: true, profile: userDoc.data() };
    } else {
      return { success: false, error: "User profile not found" };
    }
  } catch (error) {
    console.error("Error getting user profile:", error);
    return { success: false, error: error.message };
  }
}

// Update user profile
export async function updateUserProfile(userId, profileData) {
  try {
    await updateDoc(doc(firestore, "users", userId), {
      ...profileData,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating user profile:", error);
    return { success: false, error: error.message };
  }
}