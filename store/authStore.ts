import { create } from 'zustand';
import { setItemAsync, getItemAsync, deleteItemAsync } from 'expo-secure-store';
import {
  makeRedirectUri,
  DiscoveryDocument,
  TokenResponse,
  TokenResponseConfig,
  fetchDiscoveryAsync,
  refreshAsync
} from 'expo-auth-session';
import { jwtDecode } from 'jwt-decode';
import { azureConfig } from '../config/azureConfig';

// --------------------------------------------------
// TYPES
// --------------------------------------------------
interface User {
  idToken: string;
  decoded: any;
}

interface AuthStore {
  user: User | null;
  discovery: DiscoveryDocument | null;
  authError: string | null;
  logout: () => void;
  setAuthError: (authError: string | null) => void;
  setTokenResponse: (responseToken: TokenResponse) => void;
  maybeRefreshToken: () => Promise<void>;
}

// --------------------------------------------------
// STORAGE HELPERS
// --------------------------------------------------
const AUTH_STORAGE_KEY = "refreshToken";
const storeRefreshToken = async (token: string) => setItemAsync(AUTH_STORAGE_KEY, token);
const deleteRefreshToken = async () => deleteItemAsync(AUTH_STORAGE_KEY);
const fetchRefreshToken = async () => getItemAsync(AUTH_STORAGE_KEY);

// --------------------------------------------------
// ZUSTAND STORE
// --------------------------------------------------
export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  discovery: null,
  authError: null,

  setAuthError: (authError: string | null) => {
    console.log('🔴 Auth Error:', authError);
    set({ authError });
  },

  logout: async () => {
    try {
      console.log('🔓 Logging out user...');
      set({ user: null, authError: null });
      await deleteRefreshToken();
      console.log('✅ Logout successful');
    } catch (err: any) {
      console.error('❌ Logout error:', err);
      set({ authError: "LOGOUT: " + (err.message || "something went wrong") });
    }
  },

  setTokenResponse: (responseToken: TokenResponse) => {
    try {
      console.log('🎯 Processing token response...');
      
      // Cache the token for next time
      const tokenConfig: TokenResponseConfig = responseToken.getRequestConfig();
      const { idToken, refreshToken, accessToken } = tokenConfig;

      console.log('📊 Token Details:', {
        hasIdToken: !!idToken,
        hasAccessToken: !!accessToken,
        hasRefreshToken: !!refreshToken,
        accessTokenLength: accessToken?.length || 0,
        refreshTokenLength: refreshToken?.length || 0,
        expiresIn: responseToken.expiresIn,
        tokenType: responseToken.tokenType,
        scope: responseToken.scope
      });

      if (refreshToken) {
        console.log('💾 Storing refresh token securely...');
        storeRefreshToken(refreshToken);
      }

      // Extract the user info from ID token
      if (!idToken) {
        console.warn('⚠️ No ID token received');
        return;
      }

      console.log('🔍 Decoding ID token...');
      const decoded = jwtDecode(idToken);
      console.log('👤 Decoded user data:', decoded);
      
      const user = { idToken, decoded };
      set({ user });
      
      console.log('✅ User authenticated successfully!');
    } catch (error) {
      console.error('❌ Error processing token response:', error);
      set({ authError: 'Failed to process authentication token' });
    }
  },

  maybeRefreshToken: async () => {
    try {
      console.log('🔄 Checking for stored refresh token...');
      const refreshToken = await fetchRefreshToken();
      
      if (!refreshToken) {
        console.log('ℹ️ No refresh token found');
        return;
      }

      console.log('📡 Found refresh token, attempting to refresh...');
      const discovery = get().discovery || await fetchDiscoveryAsync(azureConfig.endpoint);
      
      if (!discovery) {
        console.error('❌ Could not fetch discovery document');
        return;
      }

      console.log('🔄 Refreshing access token...');
      const newTokenResponse = await refreshAsync(
        { 
          clientId: azureConfig.clientId, 
          refreshToken 
        }, 
        discovery
      );

      console.log('✅ Token refresh successful!');
      get().setTokenResponse(newTokenResponse);
      
    } catch (error) {
      console.error('❌ Token refresh failed:', error);
      // Don't set error state here, just silently fail and let user re-login
      await deleteRefreshToken();
    }
  },
}));

// Initialize discovery document
console.log('🌐 Fetching Azure AD discovery document...');
fetchDiscoveryAsync(azureConfig.endpoint)
  .then(discovery => {
    console.log('✅ Discovery document loaded successfully');
    useAuthStore.setState({ discovery });
  })
  .catch(error => {
    console.error('❌ Failed to load discovery document:', error);
    useAuthStore.getState().setAuthError('Failed to load Azure AD configuration');
  });
