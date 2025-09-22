// Azure AD Configuration for expo-auth-session
export const azureConfig = {
  // Azure AD endpoint
  endpoint: "https://login.microsoftonline.com/7920cfc4-3965-4203-a706-4c29ed033d43/v2.0",
  
  // Application (client) ID from Azure portal
  clientId: "c9b6df9e-b49d-40e0-9eda-58a80a5890ec",
  
  // App scheme for redirect URI
  scheme: "azuressoapp",
  
  // Scopes that your app requests
  scopes: [
    "user.read",
    "calendars.readwrite",
    "people.read",
    "mailboxsettings.read",
    "mail.readwrite",
    "mail.send",
    "onlinemeetings.readwrite",
    "openid", 
    "profile", 
    "email", 
    "offline_access"
  ]
};

export default azureConfig;
