import { useEffect, useState } from 'react';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { azureConfig } from '../config/azureConfig';

// Enable browser switching for better UX
WebBrowser.maybeCompleteAuthSession();

export interface UserInfo {
  id?: string;
  name?: string;
  email?: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
}

export interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  userInfo: UserInfo | null;
  accessToken: string | null;
  error: string | null;
}

export const useAzureAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    isLoading: false,
    isAuthenticated: false,
    userInfo: null,
    accessToken: null,
    error: null,
  });

  // Create the authorization request
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: azureConfig.clientId,
      scopes: azureConfig.scopes,
      redirectUri: AuthSession.makeRedirectUri({
        scheme: azureConfig.scheme,
      }),
      responseType: AuthSession.ResponseType.Code,
      prompt: AuthSession.Prompt.SelectAccount,
      extraParams: {
        // Force account selection
        prompt: 'select_account',
      },
    },
    {
      // authorizationEndpoint: `${azureConfig.authority}/oauth2/v2.0/authorize`,
      // tokenEndpoint: `${azureConfig.authority}/oauth2/v2.0/token`,
      // revocationEndpoint: `${azureConfig.authority}/oauth2/v2.0/logout`,
    }
  );

  // Handle the authentication response
  useEffect(() => {
    if (response?.type === 'success') {
      console.log('✅ Authentication Success Response:', JSON.stringify(response, null, 2));
      const { code } = response.params;
      exchangeCodeForToken(code);
    } else if (response?.type === 'error') {
      console.log('❌ Authentication Error Response:', JSON.stringify(response, null, 2));
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: response.error?.message || 'Authentication failed',
      }));
    } else if (response?.type === 'cancel') {
      console.log('⚠️ Authentication Cancelled by User:', JSON.stringify(response, null, 2));
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Authentication was cancelled',
      }));
    } else if (response) {
      console.log('ℹ️ Authentication Response:', JSON.stringify(response, null, 2));
    }
  }, [response]);

  // Exchange authorization code for access token
  const exchangeCodeForToken = async (code: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

      console.log('🔄 Exchanging authorization code for access token...');
      
      const tokenResponse = await AuthSession.exchangeCodeAsync(
        {
          clientId: azureConfig.clientId,
          code,
          redirectUri: AuthSession.makeRedirectUri({
            scheme: azureConfig.scheme,
          }),
          extraParams: {
            // Required for Azure AD
            scope: azureConfig.scopes.join(' '),
          },
        },
        {
          tokenEndpoint: `${azureConfig.endpoint}/oauth2/v2.0/token`,
        }
      );

      console.log('🎉 Token Exchange Successful!');
      console.log('📊 Token Response Details:', {
        hasAccessToken: !!tokenResponse.accessToken,
        hasRefreshToken: !!tokenResponse.refreshToken,
        tokenType: tokenResponse.tokenType,
        expiresIn: tokenResponse.expiresIn,
        scope: tokenResponse.scope,
        // Don't log the actual tokens for security
        accessTokenLength: tokenResponse.accessToken?.length || 0,
        refreshTokenLength: tokenResponse.refreshToken?.length || 0,
      });

      if (tokenResponse.accessToken) {
        console.log('👤 Fetching user information from Microsoft Graph...');
        // Get user info from Microsoft Graph API
        const userInfo = await fetchUserInfo(tokenResponse.accessToken);
        
        console.log('✅ User Information Retrieved:', {
          id: userInfo.id,
          name: userInfo.name,
          email: userInfo.email,
          given_name: userInfo.given_name,
          family_name: userInfo.family_name,
        });
        
        console.log('🎯 Authentication Complete! Redirecting to Home Page...');
        
        setAuthState({
          isLoading: false,
          isAuthenticated: true,
          userInfo,
          accessToken: tokenResponse.accessToken,
          error: null,
        });
      }
    } catch (error) {
      console.error('❌ Token exchange error:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to exchange code for token',
      }));
    }
  };

  // Fetch user information from Microsoft Graph API
  const fetchUserInfo = async (accessToken: string): Promise<UserInfo> => {
    try {
      console.log('🌐 Making request to Microsoft Graph API...');
      
      const response = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error('❌ Graph API response not OK:', response.status, response.statusText);
        throw new Error('Failed to fetch user info');
      }

      const userData = await response.json();
      
      console.log('📋 Raw User Data from Graph API:', userData);
      
      const userInfo = {
        id: userData.id,
        name: userData.displayName,
        email: userData.mail || userData.userPrincipalName,
        given_name: userData.givenName,
        family_name: userData.surname,
      };
      
      console.log('👤 Processed User Info:', userInfo);
      
      return userInfo;
    } catch (error) {
      console.error('❌ Error fetching user info:', error);
      // Return minimal user info if Graph API fails
      return { name: 'User' };
    }
  };

  // Sign in function
  const signIn = async () => {
    try {
      console.log('🚀 Starting Azure SSO authentication process...');
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      await promptAsync();
    } catch (error) {
      console.error('❌ Sign in error:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to initiate sign in',
      }));
    }
  };

  // Sign out function
  const signOut = async () => {
    try {
      console.log('🔓 Starting sign out process...');
      setAuthState(prev => ({ ...prev, isLoading: true }));

      // Construct logout URL
      const logoutUrl = `${azureConfig.endpoint}/oauth2/v2.0/logout?post_logout_redirect_uri=${encodeURIComponent(AuthSession.makeRedirectUri({
        scheme: azureConfig.scheme,
      }))}`;

      console.log('🌐 Opening logout URL in browser:', logoutUrl);
      
      // Open logout URL in browser
      await WebBrowser.openBrowserAsync(logoutUrl);

      console.log('✅ Sign out completed, resetting auth state...');
      
      // Reset auth state
      setAuthState({
        isLoading: false,
        isAuthenticated: false,
        userInfo: null,
        accessToken: null,
        error: null,
      });
    } catch (error) {
      console.error('❌ Sign out error:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to sign out',
      }));
    }
  };

  return {
    ...authState,
    signIn,
    signOut,
    request,
  };
};
