/**
 * Migration Script: Firebase to Supabase
 * 
 * This script exports user data from Firebase and imports it into Supabase.
 * Run this script with Node.js after installing the required dependencies.
 * 
 * Required dependencies:
 * - firebase-admin
 * - @supabase/supabase-js
 * 
 * Install with: npm install firebase-admin @supabase/supabase-js
 */

// Import required libraries
const admin = require('firebase-admin');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Firebase configuration
const serviceAccount = require('./firebase-service-account.json'); // You need to download this from Firebase console
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://sign-language-app-12345.firebaseio.com" // Replace with your Firebase database URL
});

// Supabase configuration
const supabaseUrl = 'https://fpnyglebqijvrbflysow.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use the service_role key
const supabase = createClient(supabaseUrl, supabaseKey);

// Function to export users from Firebase Authentication
async function exportFirebaseUsers() {
  console.log('Exporting users from Firebase Authentication...');
  
  try {
    // List all users from Firebase Authentication
    const listUsersResult = await admin.auth().listUsers();
    const users = listUsersResult.users.map(userRecord => {
      return {
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
        photoURL: userRecord.photoURL,
        createdAt: userRecord.metadata.creationTime,
        lastLoginAt: userRecord.metadata.lastSignInTime
      };
    });
    
    console.log(`Successfully exported ${users.length} users from Firebase Authentication`);
    
    // Save users to a JSON file for backup
    fs.writeFileSync('firebase-users.json', JSON.stringify(users, null, 2));
    console.log('Users saved to firebase-users.json');
    
    return users;
  } catch (error) {
    console.error('Error exporting users from Firebase:', error);
    throw error;
  }
}

// Function to export user data from Firestore
async function exportFirestoreData() {
  console.log('Exporting user data from Firestore...');
  
  try {
    // Get all users from Firestore
    const usersSnapshot = await admin.firestore().collection('users').get();
    const userData = {};
    
    usersSnapshot.forEach(doc => {
      userData[doc.id] = doc.data();
    });
    
    console.log(`Successfully exported data for ${Object.keys(userData).length} users from Firestore`);
    
    // Save user data to a JSON file for backup
    fs.writeFileSync('firestore-users.json', JSON.stringify(userData, null, 2));
    console.log('User data saved to firestore-users.json');
    
    return userData;
  } catch (error) {
    console.error('Error exporting data from Firestore:', error);
    throw error;
  }
}

// Function to import users into Supabase Auth
async function importUsersToSupabaseAuth(users) {
  console.log('Importing users to Supabase Auth...');
  
  const results = {
    success: [],
    failed: []
  };
  
  for (const user of users) {
    try {
      // Create user in Supabase Auth
      // Note: We can't directly import users with their passwords
      // Users will need to use "Reset Password" functionality
      const { data, error } = await supabase.auth.admin.createUser({
        email: user.email,
        email_confirm: true,
        user_metadata: {
          displayName: user.displayName,
          photoURL: user.photoURL
        }
      });
      
      if (error) {
        console.error(`Failed to import user ${user.email}:`, error);
        results.failed.push({ user, error: error.message });
      } else {
        console.log(`Successfully imported user ${user.email}`);
        results.success.push(user);
      }
    } catch (error) {
      console.error(`Error importing user ${user.email}:`, error);
      results.failed.push({ user, error: error.message });
    }
  }
  
  console.log(`Imported ${results.success.length} users successfully, ${results.failed.length} failed`);
  return results;
}

// Function to import user data into Supabase Database
async function importUserDataToSupabase(users, userData) {
  console.log('Importing user data to Supabase Database...');
  
  const results = {
    success: [],
    failed: []
  };
  
  for (const user of users) {
    try {
      const firestoreData = userData[user.uid] || {};
      
      // Insert user data into Supabase users table
      const { data, error } = await supabase
        .from('users')
        .insert([{
          id: user.uid,
          email: user.email,
          display_name: user.displayName || firestoreData.displayName,
          photo_url: user.photoURL || firestoreData.photoURL,
          created_at: user.createdAt,
          last_login: user.lastLoginAt,
          // Add any additional fields from Firestore data
          ...Object.entries(firestoreData)
            .filter(([key]) => !['email', 'displayName', 'photoURL', 'createdAt', 'lastLogin'].includes(key))
            .reduce((obj, [key, value]) => {
              // Convert camelCase to snake_case
              const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
              obj[snakeKey] = value;
              return obj;
            }, {})
        }]);
      
      if (error) {
        console.error(`Failed to import data for user ${user.email}:`, error);
        results.failed.push({ user, error: error.message });
      } else {
        console.log(`Successfully imported data for user ${user.email}`);
        results.success.push(user);
      }
    } catch (error) {
      console.error(`Error importing data for user ${user.email}:`, error);
      results.failed.push({ user, error: error.message });
    }
  }
  
  console.log(`Imported data for ${results.success.length} users successfully, ${results.failed.length} failed`);
  return results;
}

// Main migration function
async function migrateFirebaseToSupabase() {
  try {
    // Step 1: Export users from Firebase Authentication
    const users = await exportFirebaseUsers();
    
    // Step 2: Export user data from Firestore
    const userData = await exportFirestoreData();
    
    // Step 3: Import users to Supabase Auth
    const authResults = await importUsersToSupabaseAuth(users);
    
    // Step 4: Import user data to Supabase Database
    const dbResults = await importUserDataToSupabase(users, userData);
    
    console.log('Migration completed!');
    console.log(`Auth: ${authResults.success.length} succeeded, ${authResults.failed.length} failed`);
    console.log(`Database: ${dbResults.success.length} succeeded, ${dbResults.failed.length} failed`);
    
    // Save results for reference
    fs.writeFileSync('migration-results.json', JSON.stringify({
      auth: authResults,
      database: dbResults
    }, null, 2));
    
    console.log('Migration results saved to migration-results.json');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    // Clean up Firebase app
    admin.app().delete();
  }
}

// Run the migration
migrateFirebaseToSupabase();
