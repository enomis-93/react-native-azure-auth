import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

interface LoginButtonProps {
  onPress: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

export const LoginButton: React.FC<LoginButtonProps> = ({
  onPress,
  isLoading,
  disabled = false,
}) => {
  const handlePress = () => {
    if (!disabled && !isLoading) {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles.loginButton,
        (disabled || isLoading) && styles.buttonDisabled,
      ]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#fff" size="small" />
          <Text style={[styles.buttonText, styles.loadingText]}>
            Signing in...
          </Text>
        </View>
      ) : (
        <Text style={styles.buttonText}>Sign in with Microsoft</Text>
      )}
    </TouchableOpacity>
  );
};

interface LogoutButtonProps {
  onPress: () => void;
  isLoading: boolean;
}

export const LogoutButton: React.FC<LogoutButtonProps> = ({
  onPress,
  isLoading,
}) => {
  const handlePress = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress,
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.button, styles.logoutButton]}
      onPress={handlePress}
      disabled={isLoading}
      activeOpacity={0.8}
    >
      {isLoading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={[styles.buttonText, styles.logoutButtonText]}>
          Sign Out
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginVertical: 8,
  },
  loginButton: {
    backgroundColor: '#0078d4', // Microsoft blue
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutButton: {
    backgroundColor: '#d13438', // Red for logout
    marginTop: 16,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButtonText: {
    color: '#fff',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    marginLeft: 8,
  },
});
