import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Card, Text, Button, Avatar } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, useNavigation } from '@react-navigation/native';

export default function UserProfileScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { userEmail, userName, userProfileImage } = route.params;
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [userActivities, setUserActivities] = useState([]);
  const [currentUserEmail, setCurrentUserEmail] = useState('');

  useEffect(() => {
    loadUserData();
    checkIfFollowing();
  }, []);

  const loadUserData = async () => {
    try {
      const currentEmail = await AsyncStorage.getItem('userEmail') || '';
      setCurrentUserEmail(currentEmail);

      // Load user's activities
      const allActivities = await AsyncStorage.getItem('activities');
      const activities = allActivities ? JSON.parse(allActivities) : [];
      const userActs = activities.filter(activity => activity.creatorEmail === userEmail);
      setUserActivities(userActs);

      // Load followers count
      const followersData = await AsyncStorage.getItem(`followers_${userEmail}`);
      const followers = followersData ? JSON.parse(followersData) : [];
      setFollowersCount(followers.length);

      // Load following count
      const followingData = await AsyncStorage.getItem(`following_${userEmail}`);
      const following = followingData ? JSON.parse(followingData) : [];
      setFollowingCount(following.length);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const checkIfFollowing = async () => {
    try {
      const currentEmail = await AsyncStorage.getItem('userEmail') || '';
      if (currentEmail === userEmail) {
        setIsFollowing(false); // Can't follow yourself
        return;
      }

      const followingData = await AsyncStorage.getItem(`following_${currentEmail}`);
      const following = followingData ? JSON.parse(followingData) : [];
      setIsFollowing(following.includes(userEmail));
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollow = async () => {
    try {
      const currentEmail = await AsyncStorage.getItem('userEmail') || '';
      if (currentEmail === userEmail) {
        return; // Can't follow yourself
      }

      // Add to current user's following list
      const followingData = await AsyncStorage.getItem(`following_${currentEmail}`);
      const following = followingData ? JSON.parse(followingData) : [];
      
      if (!following.includes(userEmail)) {
        following.push(userEmail);
        await AsyncStorage.setItem(`following_${currentEmail}`, JSON.stringify(following));
      }

      // Add current user to target user's followers list
      const followersData = await AsyncStorage.getItem(`followers_${userEmail}`);
      const followers = followersData ? JSON.parse(followersData) : [];
      
      if (!followers.includes(currentEmail)) {
        followers.push(currentEmail);
        await AsyncStorage.setItem(`followers_${userEmail}`, JSON.stringify(followers));
      }

      setIsFollowing(true);
      setFollowersCount(followers.length + 1);
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const handleUnfollow = async () => {
    try {
      const currentEmail = await AsyncStorage.getItem('userEmail') || '';

      // Remove from current user's following list
      const followingData = await AsyncStorage.getItem(`following_${currentEmail}`);
      const following = followingData ? JSON.parse(followingData) : [];
      const updatedFollowing = following.filter(email => email !== userEmail);
      await AsyncStorage.setItem(`following_${currentEmail}`, JSON.stringify(updatedFollowing));

      // Remove current user from target user's followers list
      const followersData = await AsyncStorage.getItem(`followers_${userEmail}`);
      const followers = followersData ? JSON.parse(followersData) : [];
      const updatedFollowers = followers.filter(email => email !== currentEmail);
      await AsyncStorage.setItem(`followers_${userEmail}`, JSON.stringify(updatedFollowers));

      setIsFollowing(false);
      setFollowersCount(updatedFollowers.length);
    } catch (error) {
      console.error('Error unfollowing user:', error);
    }
  };

  const isOwnProfile = currentUserEmail === userEmail;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content style={styles.profileContent}>
          {userProfileImage ? (
            <Avatar.Image
              size={80}
              source={{ uri: userProfileImage }}
              style={styles.avatar}
            />
          ) : (
            <Avatar.Text
              size={80}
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

          {!isOwnProfile && (
            <Button
              mode={isFollowing ? "outlined" : "contained"}
              onPress={isFollowing ? handleUnfollow : handleFollow}
              style={styles.followButton}
              icon={isFollowing ? "account-minus" : "account-plus"}
            >
              {isFollowing ? "Ne plus suivre" : "Suivre"}
            </Button>
          )}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={styles.statNumber}>
                {userActivities.length}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Activités créées
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={styles.statNumber}>
                {followersCount}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Abonnés
              </Text>
            </View>
            <View style={styles.statItem}>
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

      {userActivities.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Activités créées
            </Text>
            <FlatList
              data={userActivities}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  profileContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    marginBottom: 16,
    backgroundColor: '#6200ee',
  },
  name: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  email: {
    color: '#666',
    marginBottom: 16,
  },
  followButton: {
    marginTop: 8,
    minWidth: 150,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontWeight: 'bold',
    color: '#6200ee',
  },
  statLabel: {
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  activityCard: {
    marginBottom: 8,
    elevation: 1,
  },
  activityTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  activityInfo: {
    color: '#666',
    marginBottom: 4,
  },
  activityParticipants: {
    color: '#6200ee',
    fontWeight: '600',
  },
});

