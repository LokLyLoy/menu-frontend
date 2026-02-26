# Firebase Setup Guide

Your project has been migrated to use Firebase (Firestore for database and Firebase Auth for authentication). Follow these steps to complete the setup:

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard to create your project

## Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Enable **Email/Password** authentication
3. (Optional) Create an admin user manually or use the Authentication section

## Step 3: Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Choose **Start in test mode** (for development) or **Production mode** (for production)
4. Select your preferred location

## Step 4: Update Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon) > **General** tab
2. Scroll down to "Your apps" section
3. Click the web icon (`</>`) to add a web app
4. Register your app and copy the Firebase configuration object

5. Open `my-app/src/utils/firebase.js` and replace the placeholder values:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Step 5: Set Up Firestore Security Rules (Important!)

Go to **Firestore Database** > **Rules** and set up security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Categories collection - read allowed for all, write requires authentication
    match /categories/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Services collection - read allowed for all, write requires authentication
    match /services/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

**For production**, you should implement more restrictive rules based on your needs.

## Step 6: Create Your First Admin User

1. Go to **Authentication** > **Users**
2. Click "Add user"
3. Enter an email and password for your admin account
4. Use these credentials to log in to `/admin/login`

## Step 7: Data Migration (Optional)

If you have existing data from your Flask backend:

1. Export your data from the old database
2. Import it into Firestore using the Firebase Console or a script
3. Make sure the data structure matches:
   - Categories: `categories` collection with fields: `name`, `description`, `icon`, `slug`, `createdAt`, `updatedAt`
   - Services: `services` collection with fields: `name`, `full_price`, `discount_price`, `category_id`, `description`, `featured`, `benefits`, `procedure`, `duration`, `slug`, `createdAt`, `updatedAt`

## Important Notes

- **Login**: The login system now uses email/password instead of username/password
- **Authentication**: Firebase Auth handles token refresh automatically
- **Database**: All data is now stored in Firestore
- **No Backend Required**: You no longer need the Flask backend API

## Testing

1. Start your development server: `npm run dev`
2. Navigate to `/admin/login` and log in with your Firebase admin credentials
3. Try creating a category and service to verify everything works

## Troubleshooting

- **Authentication errors**: Make sure Email/Password is enabled in Firebase Console
- **Permission errors**: Check your Firestore security rules
- **Connection errors**: Verify your Firebase configuration in `firebase.js`

## Next Steps

- Set up Firebase Storage if you need to store images
- Configure Firebase Hosting for production deployment
- Set up proper security rules for production
- Consider implementing Firebase Functions for server-side logic if needed

