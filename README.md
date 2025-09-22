# React Native Azure SSO with Expo

A React Native Expo application that implements Azure Single Sign-On (SSO) using `expo-auth-session`. This project demonstrates how to authenticate users with Microsoft Azure AD and access user profile information.

## Features

- 🔐 Azure AD/Azure AD B2C authentication
- 👤 User profile display with Microsoft Graph API integration
- 🎨 Clean, modern UI with proper loading states
- ❌ Error handling and retry functionality
- 📱 Cross-platform support (iOS, Android, Web)
- 🔄 Token management and refresh

## Prerequisites

- Node.js (v16 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- Azure AD tenant and app registration
- Mobile device or emulator for testing

## Azure AD Setup

### 1. Create an App Registration

1. Go to the [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** > **App registrations**
3. Click **New registration**
4. Fill in the details:
   - **Name**: Your app name (e.g., "React Native Azure SSO")
   - **Supported account types**: Choose based on your needs
   - **Redirect URI**: Leave blank for now (we'll add it later)

### 2. Configure Authentication

1. In your app registration, go to **Authentication**
2. Click **Add a platform** > **Mobile and desktop applications**
3. Add the following redirect URI: `azuressoapp://auth`
4. Enable **Access tokens** and **ID tokens** under **Implicit grant and hybrid flows**

### 3. API Permissions

1. Go to **API permissions**
2. Click **Add a permission** > **Microsoft Graph** > **Delegated permissions**
3. Add these permissions:
   - `openid`
   - `profile`
   - `email`
   - `User.Read`
4. Click **Grant admin consent** (if you have admin rights)

### 4. Get Configuration Values

From your app registration, note down:
- **Application (client) ID**
- **Directory (tenant) ID**

## Installation

1. Clone this repository:
```bash
git clone <your-repo-url>
cd react-native-azure-sso
```

2. Install dependencies:
```bash
npm install
```

3. Configure Azure settings:
   - Open `config/azureConfig.ts`
   - Replace `your-tenant-id` with your Azure tenant ID
   - Replace `your-client-id` with your Azure app client ID

```typescript
export const azureConfig = {
  tenantId: 'your-actual-tenant-id',
  clientId: 'your-actual-client-id',
  authority: 'https://login.microsoftonline.com/your-actual-tenant-id',
  scopes: ['openid', 'profile', 'email', 'offline_access'],
  additionalScopes: ['User.Read'],
  redirectUri: 'azuressoapp://auth',
};
```

## Running the App

### Development

Start the Expo development server:
```bash
npx expo start
```

### Platform-specific commands

```bash
# Run on iOS
npx expo start --ios

# Run on Android
npx expo start --android

# Run on Web
npx expo start --web
```

## Project Structure

```
├── components/
│   ├── AuthButtons.tsx      # Login/Logout buttons
│   ├── ErrorDisplay.tsx     # Error handling component
│   └── UserProfile.tsx      # User profile display
├── config/
│   └── azureConfig.ts       # Azure AD configuration
├── hooks/
│   └── useAzureAuth.ts      # Azure authentication hook
├── App.tsx                  # Main application component
├── app.json                 # Expo configuration
└── package.json
```

## Key Components

### useAzureAuth Hook
The main authentication hook that handles:
- OAuth2 flow with Azure AD
- Token exchange and management
- User profile fetching from Microsoft Graph
- Sign-in and sign-out functionality

### AuthButtons Component
Provides styled login and logout buttons with loading states.

### UserProfile Component
Displays authenticated user information including:
- Name and email
- Profile picture (if available)
- Additional user details from Azure AD

### ErrorDisplay Component
Shows authentication errors with retry functionality.

## Configuration Options

### Azure AD vs Azure AD B2C

The project is configured for Azure AD by default. For Azure AD B2C:

1. Update the authority URL in `azureConfig.ts`:
```typescript
authority: 'https://your-tenant.b2clogin.com/your-tenant.onmicrosoft.com/your-policy-id'
```

2. Adjust scopes as needed for your B2C policy.

### Custom Redirect URI

To use a different redirect URI:

1. Update `scheme` in `app.json`
2. Update `redirectUri` in `azureConfig.ts`
3. Add the new URI to your Azure app registration

## Troubleshooting

### Common Issues

1. **"Invalid redirect URI"**
   - Ensure the redirect URI in Azure matches exactly: `azuressoapp://auth`
   - Check that the scheme in `app.json` matches: `"scheme": "azuressoapp"`

2. **"AADSTS7000218: The request body must contain the following parameter: 'client_assertion'"**
   - Make sure you're using the correct tenant ID and client ID
   - Verify that your app registration allows public clients

3. **"Network request failed"**
   - Check your internet connection
   - Verify the Azure configuration URLs are correct

4. **"User info fetch failed"**
   - Ensure you have the `User.Read` permission granted
   - Check if admin consent is required and granted

### Debug Mode

Enable debug logging by adding this to your hook:
```typescript
console.log('Auth response:', response);
console.log('Token response:', tokenResponse);
```

## Security Considerations

- Store sensitive configuration in environment variables for production
- Implement proper token refresh logic for long-running sessions
- Consider using certificate-based authentication for enhanced security
- Validate tokens server-side for production applications

## Building for Production

### iOS
```bash
npx expo build:ios
```

### Android
```bash
npx expo build:android
```

### EAS Build (Recommended)
```bash
npm install -g eas-cli
eas build --platform all
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Resources

- [Expo AuthSession Documentation](https://docs.expo.dev/versions/latest/sdk/auth-session/)
- [Microsoft Graph API](https://docs.microsoft.com/en-us/graph/)
- [Azure AD App Registration Guide](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)
- [OAuth 2.0 Authorization Code Flow](https://docs.microsoft.com/en-us/azure/active-directory/develop/v2-oauth2-auth-code-flow)
