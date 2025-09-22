# Azure SSO Authentication Flow and Console Logging

This document explains the authentication flow and console logging implemented in the React Native Expo Azure SSO project.

## Authentication Flow

1. **User clicks "Sign In"** → App initiates Azure authentication
2. **Azure Authentication** → User signs in through Azure portal
3. **Authorization Code Exchange** → App exchanges code for access token
4. **User Info Retrieval** → App fetches user profile from Microsoft Graph
5. **Home Page Redirect** → User is automatically redirected to the home page

## Console Logging

The application provides comprehensive console logging throughout the authentication process to help with debugging and monitoring:

### 🚀 Sign-In Process
```
🚀 Starting Azure SSO authentication process...
```

### ✅ Authentication Success
```
✅ Authentication Success Response: {
  "type": "success",
  "params": {
    "code": "authorization_code_here",
    "state": "...",
    "session_state": "..."
  }
}
```

### 🔄 Token Exchange
```
🔄 Exchanging authorization code for access token...
🎉 Token Exchange Successful!
📊 Token Response Details: {
  "hasAccessToken": true,
  "hasRefreshToken": true,
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "scope": "user.read calendars.readwrite...",
  "accessTokenLength": 1234,
  "refreshTokenLength": 5678
}
```

### 👤 User Information
```
👤 Fetching user information from Microsoft Graph...
🌐 Making request to Microsoft Graph API...
📋 Raw User Data from Graph API: {
  "id": "user_id",
  "displayName": "John Doe",
  "mail": "john.doe@company.com",
  "givenName": "John",
  "surname": "Doe"
}
👤 Processed User Info: {
  "id": "user_id",
  "name": "John Doe",
  "email": "john.doe@company.com",
  "given_name": "John",
  "family_name": "Doe"
}
✅ User Information Retrieved
🎯 Authentication Complete! Redirecting to Home Page...
```

### ❌ Error Handling
```
❌ Authentication Error Response: {
  "type": "error",
  "error": {
    "code": "error_code",
    "message": "Error description"
  }
}
```

### ⚠️ User Cancellation
```
⚠️ Authentication Cancelled by User: {
  "type": "cancel"
}
```

### 🔓 Sign-Out Process
```
🔓 Starting sign out process...
🌐 Opening logout URL in browser: https://login.microsoftonline.com/...
✅ Sign out completed, resetting auth state...
```

## Viewing Console Logs

### In Expo Development
1. Open the terminal where you ran `npx expo start`
2. Press `j` to open the JavaScript debugger
3. Open the browser console to see the logs

### In React Native Debugger
1. Install React Native Debugger
2. Enable remote debugging
3. View logs in the debugger console

### In Production
- Console logs are automatically stripped in production builds
- For production monitoring, consider using a logging service like Flipper or Reactotron

## Home Page Features

After successful authentication, users are redirected to a home page that includes:

- **Welcome Message** with the user's name
- **Quick Action Cards** for common tasks
- **Account Information** display
- **Sign Out Button** for logging out

## Navigation Structure

The app uses React Navigation with a stack navigator:
- **Login Screen** - Shown when user is not authenticated
- **Home Screen** - Shown when user is authenticated

The navigation automatically switches between screens based on the authentication state.

## Error Handling

The app handles various error scenarios:
- Network connectivity issues
- Azure authentication errors
- Microsoft Graph API failures
- Token exchange problems

All errors are logged to the console with descriptive emojis and messages for easy debugging.
