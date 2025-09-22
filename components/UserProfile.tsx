import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
} from 'react-native';
import { UserInfo } from '../hooks/useAzureAuth';

interface UserProfileProps {
  userInfo: UserInfo;
}

export const UserProfile: React.FC<UserProfileProps> = ({ userInfo }) => {
  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome!</Text>
      </View>
      
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          {userInfo.picture ? (
            <Image
              source={{ uri: userInfo.picture }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {getInitials(userInfo.name)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.userDetails}>
          {userInfo.name && (
            <View style={styles.detailRow}>
              <Text style={styles.label}>Name:</Text>
              <Text style={styles.value}>{userInfo.name}</Text>
            </View>
          )}

          {userInfo.email && (
            <View style={styles.detailRow}>
              <Text style={styles.label}>Email:</Text>
              <Text style={styles.value}>{userInfo.email}</Text>
            </View>
          )}

          {userInfo.given_name && (
            <View style={styles.detailRow}>
              <Text style={styles.label}>First Name:</Text>
              <Text style={styles.value}>{userInfo.given_name}</Text>
            </View>
          )}

          {userInfo.family_name && (
            <View style={styles.detailRow}>
              <Text style={styles.label}>Last Name:</Text>
              <Text style={styles.value}>{userInfo.family_name}</Text>
            </View>
          )}

          {userInfo.id && (
            <View style={styles.detailRow}>
              <Text style={styles.label}>User ID:</Text>
              <Text style={[styles.value, styles.userId]} numberOfLines={1}>
                {userInfo.id}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f0f0',
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#0078d4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  userDetails: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: '#333',
    flex: 2,
    textAlign: 'right',
  },
  userId: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
});
