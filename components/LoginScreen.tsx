import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, SafeAreaView } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import {
  makeRedirectUri,
  useAuthRequest,
  AccessTokenRequest,
  exchangeCodeAsync,
} from 'expo-auth-session';
import * as AuthSession from "expo-auth-session";
import { useAuthStore } from '../store/authStore';
import { azureConfig } from '../config/azureConfig';

// Enable browser switching for better UX
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { 
    user, 
    discovery, 
    authError, 
    setAuthError, 
    setTokenResponse, 
    maybeRefreshToken,
    logout 
  } = useAuthStore();

  const [cacheTried, setCacheTried] = useState(false);
  const [codeUsed, setCodeUsed] = useState(false);

  const redirectUri = makeRedirectUri({ scheme: azureConfig.scheme });

  const redirectUrl = AuthSession.makeRedirectUri({ scheme: azureConfig.scheme, path: 'redirect' });

  const [request, response, promptAsync] = useAuthRequest(
    { 
      clientId: azureConfig.clientId, 
      scopes: azureConfig.scopes, 
      redirectUri 
    }, 
    discovery
  );

  useEffect(() => {
    console.log('🌐 Warming up WebBrowser...');
    console.log('🔗 Redirect URI:', redirectUri);
    WebBrowser.warmUpAsync();
    setAuthError(null);
    
    return () => {
      console.log('❄️ Cooling down WebBrowser...');
      WebBrowser.coolDownAsync();
    };
  }, []);

  // Try to fetch stored credentials on load
  useEffect(() => {
    if (user || cacheTried) return;
    setCacheTried(true);
    console.log('🔍 Checking for cached authentication...');
    maybeRefreshToken();
  }, [cacheTried, maybeRefreshToken, user]);

  // Handle authentication response
  useEffect(() => {
    if (!discovery || codeUsed) return;

    if (response?.type === "error") {
      console.error('❌ Authentication error:', response.params);
      setAuthError("Authentication failed: " + (response.params.error || "Unknown error"));
      return;
    }

    if (response?.type !== "success") return;

    const code = response.params.code;
    if (!code) {
      console.error('❌ No authorization code received');
      return;
    }

    console.log('✅ Authorization code received, exchanging for tokens...');
    console.log('📋 Auth Response:', {
      type: response.type,
      hasCode: !!code,
      state: response.params.state,
      session_state: response.params.session_state
    });

    const getToken = async () => {
      let stage = "ACCESS TOKEN";
      try {
        setCodeUsed(true);
        console.log('🔄 Creating access token request...');
        
        const accessToken = new AccessTokenRequest({
          code,
          clientId: azureConfig.clientId,
          redirectUri,
          scopes: azureConfig.scopes,
          extraParams: {
            code_verifier: request?.codeVerifier || "",
          },
        });

        stage = "EXCHANGE TOKEN";
        console.log('🔄 Exchanging authorization code for access token...');
        
        const tokenResponse = await exchangeCodeAsync(accessToken, discovery);
        
        console.log('🎉 Token exchange successful!');
        setTokenResponse(tokenResponse);
        
      } catch (e: any) {
        console.error(`❌ ${stage} error:`, e);
        setAuthError(stage + ": " + (e.message || "Something went wrong"));
      }
    };

    getToken();
  }, [response, discovery, codeUsed]);

  const handleLogin = async () => {
    console.log('🚀 Starting authentication process...');
    setAuthError(null);
    
    try {
      const discovery = {
        authorizationEndpoint: `https://login.microsoftonline.com/7920cfc4-3965-4203-a706-4c29ed033d43/oauth2/v2.0/authorize`,
        tokenEndpoint: `https://login.microsoftonline.com/7920cfc4-3965-4203-a706-4c29ed033d43/oauth2/v2.0/token`,
      };

      const redirectUri = AuthSession.makeRedirectUri({
        scheme: "azuressoapp",
        path: "redirect",
      });

      const request = new AuthSession.AuthRequest({
        clientId: azureConfig.clientId,
        redirectUri,
        responseType: "code",
        scopes: azureConfig.scopes,
      });

      const res = await request.promptAsync(discovery, {});
      console.log("Auth result:", res);
      
      if (res.type === "error") {
        console.error('❌ Authentication error:', res.params);
        setAuthError("Authentication failed: " + (res.params.error || "Unknown error"));
        return;
      }

      if (res.type === "cancel") {
        console.log('ℹ️ User canceled authentication');
        return;
      }

      if (res.type === "success" && res.params.code) {
        console.log('✅ Authorization code received, exchanging for tokens...');
        
        // Exchange the authorization code for tokens
        const accessTokenRequest = new AccessTokenRequest({
          code: res.params.code,
          clientId: azureConfig.clientId,
          redirectUri,
          scopes: azureConfig.scopes,
          extraParams: {
            code_verifier: request.codeVerifier || "",
          },
        });

        const tokenResponse = await exchangeCodeAsync(accessTokenRequest, discovery);
        
        console.log("✅ Token exchange successful!", tokenResponse);
        console.log("Access Token:", tokenResponse.accessToken);
        console.log("ID Token:", tokenResponse.idToken);
        console.log("Refresh Token:", tokenResponse.refreshToken);

        // Store the tokens using the auth store
        setTokenResponse(tokenResponse);
        
      } else {
        console.error('❌ No authorization code received');
        setAuthError("No authorization code received");
      }
    } catch (error: any) {
      console.error('❌ Authentication error:', error);
      setAuthError("Authentication failed: " + (error.message || "Unknown error"));
    }
  };

  const handleLogout = () => {
    console.log('🔓 User initiated logout...');
    logout();
  };

  const handleClearError = () => {
    console.log('🧹 Clearing error state...');
    setAuthError(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Azure SSO Demo</Text>
        <Text style={styles.subtitle}>Secure Authentication with expo-auth-session</Text>

        <View style={styles.buttonContainer}>
          <Button
            disabled={(!request) || !!user}
            title="🔐 Sign In with Microsoft"
            onPress={handleLogin}
          />

          <Button
            disabled={!user}
            title="🔓 Sign Out"
            onPress={handleLogout}
          />

          <Button
            disabled={!authError}
            title="🧹 Clear Error"
            onPress={handleClearError}
          />
        </View>

        {authError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>⚠️ Authentication Error:</Text>
            <Text style={styles.errorText}>{authError}</Text>
          </View>
        )}

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>🔧 Configuration:</Text>
          <Text style={styles.infoText}>Client ID: {azureConfig.clientId}</Text>
          <Text style={styles.infoText}>Redirect URI: {redirectUri}</Text>
          <Text style={styles.infoText}>Redirect URL (with path): {redirectUrl}</Text>
          <Text style={styles.infoText}>Scopes: {azureConfig.scopes.join(', ')}</Text>
        </View>

        <View style={styles.azureConfigContainer}>
          <Text style={styles.azureConfigTitle}>📋 Azure App Registration - Redirect URIs to Add:</Text>
          <Text style={styles.azureConfigText}>1. {redirectUri}</Text>
          <Text style={styles.azureConfigText}>2. {redirectUrl}</Text>
          <Text style={styles.azureConfigNote}>
            💡 Add both URIs to your Azure App Registration under "Authentication" → "Redirect URIs" → "Mobile and desktop applications"
          </Text>
        </View>

        {user && (
          <View style={styles.tokenContainer}>
            <Text style={styles.tokenTitle}>🎫 User Token Data:</Text>
            <Text style={styles.tokenText}>{JSON.stringify(user.decoded, null, 2)}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#0078d4',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 10,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#c62828',
    marginBottom: 5,
  },
  errorText: {
    fontSize: 14,
    color: '#d32f2f',
  },
  infoContainer: {
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 12,
    color: '#1565c0',
    marginBottom: 5,
  },
  azureConfigContainer: {
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  azureConfigTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e65100',
    marginBottom: 10,
  },
  azureConfigText: {
    fontSize: 12,
    color: '#ef6c00',
    marginBottom: 5,
    fontFamily: 'monospace',
  },
  azureConfigNote: {
    fontSize: 11,
    color: '#f57c00',
    marginTop: 10,
    fontStyle: 'italic',
  },
  tokenContainer: {
    backgroundColor: '#f1f8e9',
    borderRadius: 8,
    padding: 15,
    marginTop: 20,
  },
  tokenTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#388e3c',
    marginBottom: 10,
  },
  tokenText: {
    fontSize: 10,
    color: '#2e7d32',
    fontFamily: 'monospace',
  },
});
