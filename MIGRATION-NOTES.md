# Migration Notes

## Firebase to Supabase Migration

The migration from Firebase to Supabase has been completed. Here's what has been done:

1. Created Supabase configuration files:
   - `public/scripts/supabase-config.js`
   - `public/scripts/supabase-auth.js`
   - `public/scripts/supabase-db.js`

2. Created database schema in Supabase:
   - Created a `users` table with necessary fields
   - Set up Row Level Security (RLS) policies for data protection

3. Updated authentication handling:
   - Modified `check-auth.js` to work with Supabase
   - Created `auth-handlers-supabase.js` for handling authentication events

4. Updated HTML files:
   - Modified `Gproj.html` to load Supabase scripts instead of Firebase
   - Updated `login-simple.html` and `signup-simple.html` to use Supabase

## Data Migration

To migrate your existing user data from Firebase to Supabase, you need to:

1. Get your Firebase service account credentials:
   - Go to the [Firebase Console](https://console.firebase.google.com/)
   - Select your project
   - Go to Project Settings > Service Accounts
   - Click "Generate new private key"
   - Save the downloaded JSON file as `firebase-service-account.json` in the project root directory

2. Install the required Node.js dependencies:
   ```bash
   npm install firebase-admin @supabase/supabase-js
   ```

3. Run the migration script:
   ```bash
   node migration-script.js
   ```

4. Check the migration results:
   - The script will create several files:
     - `firebase-users.json`: Backup of Firebase Authentication users
     - `firestore-users.json`: Backup of Firestore user data
     - `migration-results.json`: Results of the migration process

## Cleaning Up Firebase Files

After verifying that the migration was successful and everything is working correctly, you can remove the old Firebase files by running:

```bash
cleanup-firebase.bat
```

Or manually remove the following files:
- `public/scripts/firebase-auth.js`
- `public/scripts/firebase-config.js`
- `public/scripts/firebase-config-new.js`
- `public/scripts/firebase-simple.js`
- `firebase.json`
- `.firebaserc`
- `.github/workflows/firebase-hosting-pull-request.yml`

## Important Notes

1. **Passwords**: The migration script cannot transfer user passwords. Users will need to use the "Reset Password" functionality to set a new password in Supabase.

2. **Testing**: Make sure to thoroughly test the application after migration to ensure everything is working correctly.

3. **Supabase Configuration**: The Supabase configuration is set up to use the `mersal_web` project. If you need to change this, update the configuration in `public/scripts/supabase-config.js`.

4. **Compatibility Layer**: A compatibility layer has been added to make the transition smoother. This allows existing code that uses Firebase to continue working with minimal changes.
