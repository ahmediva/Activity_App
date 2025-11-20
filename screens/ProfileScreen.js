import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, FlatList } from 'react-native';
import { Card, Text, Button, Avatar } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [joinedCount, setJoinedCount] = useState(0);
  const [joinedActivities, setJoinedActivities] = useState([]);
  const [createdActivities, setCreatedActivities] = useState([]);
  const [createdCount, setCreatedCount] = useState(0);
  const [profileImage, setProfileImage] = useState(null);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
    }, [])
  );

  const loadUserData = async () => {
    try {
      const name = await AsyncStorage.getItem('userName') || 'User';
      const email = await AsyncStorage.getItem('userEmail') || '';
      const image = await AsyncStorage.getItem('userProfileImage');
      const joinedIds = await AsyncStorage.getItem('joinedActivities');
      const joinedIdsArray = joinedIds ? JSON.parse(joinedIds) : [];
      
      // Load all activities
      const allActivities = await AsyncStorage.getItem('activities');
      const activities = allActivities ? JSON.parse(allActivities) : [];
      
      // Filter for joined activities
      const joined = activities.filter(activity => joinedIdsArray.includes(activity.id));
      
      // Filter for created activities (by creator email)
      const created = activities.filter(activity => activity.creatorEmail === email);

      // Load followers count
      const followersData = await AsyncStorage.getItem(`followers_${email}`);
      const followers = followersData ? JSON.parse(followersData) : [];
      setFollowersCount(followers.length);

      // Load following count
      const followingData = await AsyncStorage.getItem(`following_${email}`);
      const following = followingData ? JSON.parse(followingData) : [];
      setFollowingCount(following.length);

      setUserName(name);
      setUserEmail(email);
      setProfileImage(image);
      setJoinedCount(joinedIdsArray.length);
      setJoinedActivities(joined);
      setCreatedCount(created.length);
      setCreatedActivities(created);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('userToken');
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              console.error('Logout error:', error);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header avec gradient effect */}
      <View style={styles.headerGradient}>
        <Card style={styles.profileCard}>
          <Card.Content style={styles.profileContent}>
            {profileImage ? (
              <Avatar.Image
                size={100}
                source={{ uri: profileImage }}
                style={styles.avatar}
              />
            ) : (
              <Avatar.Text
                size={100}
                label={userName.charAt(0).toUpperCase()}
                style={styles.avatar}
              />
            )}
            <Text variant="headlineSmall" style={styles.name}>
              {userName}
            </Text>
            <Text variant="bodyMedium" style={styles.email}>
              {userEmail}
            </Text>
          </Card.Content>
        </Card>
      </View>

      <Card style={styles.statsCard}>
        <Card.Content style={styles.statsContent}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Text style={styles.statIcon}>📝</Text>
              </View>
              <Text variant="headlineMedium" style={styles.statNumber}>
                {createdCount}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Activités créées
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Text style={styles.statIcon}>✅</Text>
              </View>
              <Text variant="headlineMedium" style={styles.statNumber}>
                {joinedCount}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Activités rejointes
              </Text>
            </View>
          </View>
          <View style={styles.statsDivider} />
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Text style={styles.statIcon}>👥</Text>
              </View>
              <Text variant="headlineMedium" style={styles.statNumber}>
                {followersCount}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Abonnés
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Text style={styles.statIcon}>❤️</Text>
              </View>
              <Text variant="headlineMedium" style={styles.statNumber}>
                {followingCount}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Abonnements
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {createdActivities.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Mes activités créées
            </Text>
            <FlatList
              data={createdActivities}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Card
                  style={styles.activityCard}
                  onPress={() => navigation.navigate('ActivityDetail', { activity: item })}
                >
                  <Card.Content>
                    <Text variant="titleSmall" style={styles.activityTitle}>
                      {item.title}
                    </Text>
                    <Text variant="bodySmall" style={styles.activityInfo}>
                      {item.mainCategory && item.subCategory ? `${item.mainCategory} - ${item.subCategory}` : item.type} • {item.city} • {item.date}
                    </Text>
                    <Text variant="bodySmall" style={styles.activityParticipants}>
                      {item.participants}/{item.maxParticipants} participants
                    </Text>
                  </Card.Content>
                </Card>
              )}
              scrollEnabled={false}
            />
          </Card.Content>
        </Card>
      )}

      {joinedActivities.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Mes activités rejointes
            </Text>
            <FlatList
              data={joinedActivities}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Card
                  style={styles.activityCard}
                  onPress={() => navigation.navigate('ActivityDetail', { activity: item })}
                >
                  <Card.Content>
                    <Text variant="titleSmall" style={styles.activityTitle}>
                      {item.title}
                    </Text>
                    <Text variant="bodySmall" style={styles.activityInfo}>
                      {item.type} • {item.city} • {item.date}
                    </Text>
                    <Text variant="bodySmall" style={styles.activityParticipants}>
                      {item.participants}/{item.maxParticipants} participants
                    </Text>
                  </Card.Content>
                </Card>
              )}
              scrollEnabled={false}
            />
          </Card.Content>
        </Card>
      )}

      <Card style={styles.actionsCard}>
        <Card.Content>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Home')}
            style={styles.menuButton}
            icon="home"
            buttonColor="#6200ee"
            contentStyle={styles.buttonContent}
          >
            Voir toutes les activités
          </Button>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Create')}
            style={styles.menuButton}
            icon="plus-circle"
            buttonColor="#4CAF50"
            contentStyle={styles.buttonContent}
          >
            Créer une activité
          </Button>
        </Card.Content>
      </Card>

      <Button
        mode="outlined"
        onPress={handleLogout}
        style={styles.logoutButton}
        buttonColor="#fff"
        textColor="#d32f2f"
        icon="logout"
        contentStyle={styles.buttonContent}
      >
        Se déconnecter
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    paddingBottom: 20,
  },
  headerGradient: {
    backgroundColor: '#6200ee',
    paddingTop: 20,
    paddingBottom: 30,
    marginBottom: -20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  profileCard: {
    marginHorizontal: 16,
    marginTop: 20,
    elevation: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  card: {
    marginBottom: 16,
    marginHorizontal: 16,
    elevation: 3,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  profileContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    marginBottom: 12,
    backgroundColor: '#6200ee',
    elevation: 4,
    borderWidth: 4,
    borderColor: '#fff',
  },
  name: {
    fontWeight: '700',
    marginBottom: 4,
    color: '#1a1a1a',
    fontSize: 22,
  },
  email: {
    color: '#757575',
    fontSize: 14,
  },
  statsCard: {
    marginBottom: 16,
    marginHorizontal: 16,
    elevation: 4,
    borderRadius: 20,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  statsContent: {
    paddingVertical: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
    marginBottom: 8,
  },
  statIcon: {
    fontSize: 24,
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: '#e0e0e0',
  },
  statsDivider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 8,
    marginHorizontal: 20,
  },
  statNumber: {
    fontWeight: '700',
    color: '#6200ee',
    fontSize: 28,
    marginBottom: 4,
  },
  statLabel: {
    color: '#757575',
    marginTop: 4,
    fontSize: 12,
    fontWeight: '500',
  },
  actionsCard: {
    marginBottom: 16,
    marginHorizontal: 16,
    elevation: 3,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  menuButton: {
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  logoutButton: {
    marginTop: 8,
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 12,
    borderColor: '#d32f2f',
    borderWidth: 2,
  },
  sectionTitle: {
    fontWeight: '700',
    marginBottom: 16,
    fontSize: 18,
    color: '#1a1a1a',
  },
  activityCard: {
    marginBottom: 12,
    elevation: 2,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderLeftWidth: 4,
    borderLeftColor: '#6200ee',
  },
  activityTitle: {
    fontWeight: '600',
    marginBottom: 6,
    color: '#1a1a1a',
    fontSize: 16,
  },
  activityInfo: {
    color: '#757575',
    marginBottom: 6,
    fontSize: 13,
  },
  activityParticipants: {
    color: '#6200ee',
    fontWeight: '600',
    fontSize: 13,
  },
});

