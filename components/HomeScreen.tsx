import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuthStore } from '../store/authStore';

export default function HomeScreen() {
  const { user, logout } = useAuthStore();
  const [apiLoading, setApiLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleLogout = () => {
    Alert.alert(
      '🔓 Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const handleViewProfile = () => {
    if (user?.decoded) {
      Alert.alert(
        '👤 User Profile',
        JSON.stringify(user.decoded, null, 2),
        [{ text: 'OK' }]
      );
    }
  };

  const handleViewToken = () => {
    if (user?.idToken) {
      Alert.alert(
        '🎫 ID Token',
        user.idToken.substring(0, 100) + '...',
        [{ text: 'OK' }]
      );
    }
  };

  const handleApiCall = async () => {
    if (!user?.idToken) {
      Alert.alert('Error', 'No ID token available', [{ text: 'OK' }]);
      return;
    }

    setApiLoading(true);
    setApiError(null);
    setApiResponse(null);

    try {
      console.log('🌐 Making API call to /office/all...');
      
      // For demonstration, using JSONPlaceholder as a mock API
      // Replace this with your actual API endpoint
      const apiUrl = 'https://api-salamandra.liparipeople.com:8080/office/all';
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.idToken}`,
          'Content-Type': 'application/json',
          // Note: JSONPlaceholder doesn't require auth, but headers are included for demonstration
        },
      });

      console.log('📡 API Response Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API call failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      // console.log('✅ API Response Data:', data);
      setApiResponse(data);
      
    } catch (error: any) {
      console.error('❌ API call error:', error);
      setApiError(error.message || 'API call failed');
    } finally {
      setApiLoading(false);
    }
  };

  // Extract user info from decoded token
  const displayName = user?.decoded?.name || user?.decoded?.preferred_username || 'User';
  const email = user?.decoded?.email || user?.decoded?.preferred_username || 'No email';
  const userId = user?.decoded?.sub || user?.decoded?.oid || 'No ID';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.welcomeText}>
            Welcome back! 👋
          </Text>
          <Text style={styles.nameText}>
            {displayName}
          </Text>
          <Text style={styles.emailText}>
            {email}
          </Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Quick Actions</Text>
          
          <TouchableOpacity style={styles.actionCard} onPress={handleViewProfile}>
            <View style={styles.cardContent}>
              <Text style={styles.cardIcon}>👤</Text>
              <View style={styles.cardTextContainer}>
                <Text style={styles.cardTitle}>View Profile</Text>
                <Text style={styles.cardSubtitle}>See your complete user profile</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={handleViewToken}>
            <View style={styles.cardContent}>
              <Text style={styles.cardIcon}>🎫</Text>
              <View style={styles.cardTextContainer}>
                <Text style={styles.cardTitle}>View Token</Text>
                <Text style={styles.cardSubtitle}>Inspect your ID token</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionCard, !user?.idToken && styles.disabledCard]} 
            onPress={handleApiCall}
            disabled={!user?.idToken || apiLoading}
          >
            <View style={styles.cardContent}>
              <Text style={styles.cardIcon}>🌐</Text>
              <View style={styles.cardTextContainer}>
                <Text style={styles.cardTitle}>
                  {apiLoading ? 'Calling API...' : 'Call /office/all API'}
                </Text>
                <Text style={styles.cardSubtitle}>
                  Test authenticated API endpoint
                </Text>
              </View>
              {apiLoading && <ActivityIndicator size="small" color="#0078d4" />}
            </View>
          </TouchableOpacity>
        </View>

        {/* API Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌐 API Endpoint Information</Text>
          <View style={styles.apiInfoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Endpoint:</Text>
              <Text style={styles.apiInfoValue}>GET /office/all</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Auth:</Text>
              <Text style={styles.apiInfoValue}>Bearer Token (ID Token)</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Token Available:</Text>
              <Text style={[styles.apiInfoValue, { color: user?.idToken ? '#28a745' : '#dc3545' }]}>
                {user?.idToken ? '✅ Yes' : '❌ No'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Token Length:</Text>
              <Text style={styles.apiInfoValue}>
                {user?.idToken ? `${user.idToken.length} chars` : 'N/A'}
              </Text>
            </View>
          </View>

          {apiError && (
            <View style={styles.errorCard}>
              <Text style={styles.errorTitle}>❌ API Error</Text>
              <Text style={styles.errorText}>{apiError}</Text>
            </View>
          )}

          {apiResponse && (
            <View style={styles.responseCard}>
              <Text style={styles.responseTitle}>📊 API Response</Text>
              <ScrollView style={styles.responseContainer} nestedScrollEnabled>
                <Text style={styles.responseText}>
                  {JSON.stringify(apiResponse, null, 2)}
                </Text>
              </ScrollView>
            </View>
          )}
        </View>

        {/* User Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Account Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name:</Text>
              <Text style={styles.infoValue}>{displayName}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email:</Text>
              <Text style={styles.infoValue}>{email}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>User ID:</Text>
              <Text style={styles.infoValue} numberOfLines={1}>{userId}</Text>
            </View>
          </View>
        </View>

        {/* Token Details */}
        {user?.decoded && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔍 Token Details</Text>
            <View style={styles.tokenCard}>
              <Text style={styles.tokenText}>
                {JSON.stringify(user.decoded, null, 2)}
              </Text>
            </View>
          </View>
        )}

        {/* Logout Section */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>🔓 Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#0078d4',
    padding: 30,
    paddingTop: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  nameText: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  emailText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  actionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  cardTextContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#666',
    flex: 2,
    textAlign: 'right',
  },
  tokenCard: {
    backgroundColor: '#f1f8e9',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50',
  },
  tokenText: {
    fontSize: 10,
    color: '#2e7d32',
    fontFamily: 'monospace',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledCard: {
    opacity: 0.5,
  },
  apiInfoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  apiInfoValue: {
    fontSize: 14,
    color: '#666',
    flex: 2,
    textAlign: 'right',
    fontFamily: 'monospace',
  },
  errorCard: {
    backgroundColor: '#ffebee',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#c62828',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#d32f2f',
  },
  responseCard: {
    backgroundColor: '#e8f5e8',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50',
  },
  responseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 8,
  },
  responseContainer: {
    maxHeight: 200,
  },
  responseText: {
    fontSize: 12,
    color: '#1b5e20',
    fontFamily: 'monospace',
  },
});
