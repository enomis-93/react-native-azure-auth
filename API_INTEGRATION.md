# API Integration Guide

## Overview
The HomeScreen component includes API testing functionality that demonstrates how to make authenticated API calls using the Azure SSO ID token.

## Features Added

### 1. API Call Button
- **Location**: Quick Actions section in HomeScreen
- **Function**: `handleApiCall()`
- **Button Text**: "Call /office/all API" (or "Calling API..." when loading)
- **Status**: Disabled when no ID token is available

### 2. API Endpoint Information
A new section displaying:
- Demo endpoint (currently using JSONPlaceholder for testing)
- Your actual endpoint (/office/all)
- Authentication method (Bearer Token using ID Token)
- Token availability status
- Token length for verification

### 3. Response Handling
- **Error Display**: Red card showing API errors
- **Success Display**: Green card with JSON response
- **Loading State**: Activity indicator during API calls

## Code Structure

### Auth Store Changes
- Uses existing `User` interface with `idToken`
- ID token is available via `user.idToken`
- No additional token storage needed

### API Call Implementation
```typescript
const handleApiCall = async () => {
  if (!user?.idToken) {
    Alert.alert('Error', 'No ID token available');
    return;
  }

  const response = await fetch(apiUrl, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${user.idToken}`,
      'Content-Type': 'application/json',
    },
  });
  
  // Handle response...
};
```

## Customization

### To use your actual API endpoint:
1. Open `components/HomeScreen.tsx`
2. Find the `handleApiCall` function
3. Replace the `apiUrl` with your actual endpoint:
   ```typescript
   const apiUrl = 'https://your-actual-api-domain.com/office/all';
   ```

### API Response Format
The component displays the full JSON response. Modify the response display in the `responseCard` section if you need custom formatting.

## Testing

### Current Demo Setup
- Uses JSONPlaceholder API (`https://jsonplaceholder.typicode.com/posts`)
- This endpoint doesn't require authentication but demonstrates the flow
- Shows how Bearer token would be sent to a real API

### With Real API
1. Update the `apiUrl` to your actual endpoint
2. Ensure your API accepts Bearer tokens
3. Handle any specific error responses from your API

## Token Management

### ID Token Usage
- ID tokens are stored in the auth store
- Automatically included in API calls
- Available via `user.idToken`

### Token Refresh
- The existing `maybeRefreshToken()` function handles token refresh
- ID tokens are refreshed automatically when needed
- If refresh fails, user must re-authenticate

## Error Handling
- Network errors are caught and displayed
- HTTP error status codes are shown
- Authentication failures trigger appropriate error messages

## Security Notes
- ID tokens are stored securely using Expo SecureStore
- Tokens are only sent over HTTPS
- Tokens are automatically included in Authorization headers
- **Note**: Using ID tokens for API authentication may not be appropriate for all scenarios. Consider using access tokens for API access in production environments.
