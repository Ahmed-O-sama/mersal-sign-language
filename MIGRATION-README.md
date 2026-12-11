# Firebase to Supabase Migration Guide

This guide explains how to migrate your data from Firebase to Supabase for the Mersal Sign Language application.

## Prerequisites

- Node.js installed on your computer
- npm or yarn package manager
- Firebase service account credentials
- Supabase project set up and configured

## Step 1: Install Required Dependencies

```bash
npm install firebase-admin @supabase/supabase-js
```

## Step 2: Get Firebase Service Account Credentials

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings > Service Accounts
4. Click "Generate new private key"
5. Save the downloaded JSON file as `firebase-service-account.json` in the same directory as the migration script

## Step 3: Update Configuration in the Migration Script

Open `migration-script.js` and update the following:

1. Firebase database URL:
   ```javascript
   databaseURL: "https://sign-language-app-12345.firebaseio.com" // Replace with your Firebase database URL
   ```

2. Supabase URL and key (if different from what's already in the script):
   ```javascript
   const supabaseUrl = 'https://fpnyglebqijvrbflysow.supabase.co';
   const supabaseKey = 'your-supabase-service-role-key';
   ```

## Step 4: Run the Migration Script

```bash
node migration-script.js
```

The script will:
1. Export users from Firebase Authentication
2. Export user data from Firestore
3. Import users to Supabase Auth
4. Import user data to Supabase Database

## Step 5: Check Migration Results

The script creates several files:
- `firebase-users.json`: Backup of Firebase Authentication users
- `firestore-users.json`: Backup of Firestore user data
- `migration-results.json`: Results of the migration process

## Important Notes

1. **Passwords**: The migration script cannot transfer user passwords. Users will need to use the "Reset Password" functionality to set a new password in Supabase.

2. **Custom Claims**: If you have custom claims in Firebase, you'll need to manually add them as user metadata in Supabase.

3. **Data Structure**: The script attempts to convert camelCase field names from Firebase to snake_case for Supabase, but you may need to adjust the data structure manually for complex data.

4. **Verification**: After migration, verify that all users and data have been transferred correctly.

## Troubleshooting

If you encounter issues during migration:

1. Check the console output for error messages
2. Review the `migration-results.json` file to see which users failed to migrate
3. For failed users, you may need to manually create them in Supabase

## Post-Migration Steps

1. Update your application to use Supabase instead of Firebase
2. Notify users that they may need to reset their passwords
3. Consider keeping Firebase active for a transition period before fully decommissioning it
