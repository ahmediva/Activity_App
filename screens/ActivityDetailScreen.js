import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Dimensions, Linking } from 'react-native';
import {
  Card,
  Text,
  Button,
  Chip,
  Divider,
} from 'react-native-paper';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function ActivityDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { activity: initialActivity } = route.params;
  const [activity, setActivity] = useState(initialActivity);
  const [isJoined, setIsJoined] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkIfJoined();
  }, []);

  const checkIfJoined = async () => {
    try {
      const joinedActivities = await AsyncStorage.getItem('joinedActivities');
      if (joinedActivities) {
        const joined = JSON.parse(joinedActivities);
        setIsJoined(joined.includes(activity.id));
      }
    } catch (error) {
      console.error('Error checking join status:', error);
    }
  };

  const handleJoin = async () => {
    if (activity.participants >= activity.maxParticipants) {
      Alert.alert('Full', 'This activity is already full!');
      return;
    }

    setLoading(true);

    try {
      const joinedActivities = await AsyncStorage.getItem('joinedActivities');
      const joined = joinedActivities ? JSON.parse(joinedActivities) : [];
      
      if (joined.includes(activity.id)) {
        Alert.alert('Already Joined', 'You are already part of this activity!');
        setLoading(false);
        return;
      }

      // Update joined activities
      joined.push(activity.id);
      await AsyncStorage.setItem('joinedActivities', JSON.stringify(joined));

      // Update activity participants
      const storedActivities = await AsyncStorage.getItem('activities');
      const activities = storedActivities ? JSON.parse(storedActivities) : [];
      const updatedActivities = activities.map((a) =>
        a.id === activity.id
          ? { ...a, participants: a.participants + 1 }
          : a
      );
      await AsyncStorage.setItem('activities', JSON.stringify(updatedActivities));

      // Update local state
      setActivity({ ...activity, participants: activity.participants + 1 });
      setIsJoined(true);

      Alert.alert('Success', 'You have joined this activity!');
    } catch (error) {
      Alert.alert('Error', 'Failed to join activity. Please try again.');
      console.error('Join error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async () => {
    setLoading(true);

    try {
      const joinedActivities = await AsyncStorage.getItem('joinedActivities');
      const joined = joinedActivities ? JSON.parse(joinedActivities) : [];
      const updatedJoined = joined.filter((id) => id !== activity.id);
      await AsyncStorage.setItem('joinedActivities', JSON.stringify(updatedJoined));

      // Update activity participants
      const storedActivities = await AsyncStorage.getItem('activities');
      const activities = storedActivities ? JSON.parse(storedActivities) : [];
      const updatedActivities = activities.map((a) =>
        a.id === activity.id
          ? { ...a, participants: Math.max(1, a.participants - 1) }
          : a
      );
      await AsyncStorage.setItem('activities', JSON.stringify(updatedActivities));

      // Update local state
      setActivity({ ...activity, participants: Math.max(1, activity.participants - 1) });
      setIsJoined(false);

      Alert.alert('Success', 'You have left this activity.');
    } catch (error) {
      Alert.alert('Error', 'Failed to leave activity. Please try again.');
      console.error('Leave error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              {activity.title}
            </Text>
            <Chip style={styles.chip}>{activity.type}</Chip>
          </View>

          <Divider style={styles.divider} />

          <Text variant="bodyLarge" style={styles.description}>
            {activity.description}
          </Text>

          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <Text variant="titleSmall" style={styles.infoLabel}>
                📍 Location:
              </Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {activity.city}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text variant="titleSmall" style={styles.infoLabel}>
                📅 Date:
              </Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {activity.date}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text variant="titleSmall" style={styles.infoLabel}>
                ⏰ Time:
              </Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {activity.time}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text variant="titleSmall" style={styles.infoLabel}>
                👤 Organisateur:
              </Text>
              <Button
                mode="text"
                onPress={async () => {
                  // Try to get creator's profile image from storage
                  // In a real app, this would come from a user database
                  let creatorProfileImage = null;
                  try {
                    // For now, we'll check if the creator is the current user
                    const currentEmail = await AsyncStorage.getItem('userEmail');
                    if (activity.creatorEmail === currentEmail) {
                      creatorProfileImage = await AsyncStorage.getItem('userProfileImage');
                    }
                  } catch (error) {
                    console.error('Error loading creator profile image:', error);
                  }
                  
                  navigation.navigate('UserProfile', {
                    userEmail: activity.creatorEmail,
                    userName: activity.creator,
                    userProfileImage: creatorProfileImage,
                  });
                }}
                style={styles.creatorButton}
                compact
              >
                {activity.creator}
              </Button>
            </View>

            <View style={styles.infoRow}>
              <Text variant="titleSmall" style={styles.infoLabel}>
                👥 Participants:
              </Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {activity.participants} / {activity.maxParticipants}
              </Text>
            </View>
          </View>

          <Divider style={styles.divider} />
          <Text variant="titleMedium" style={styles.mapTitle}>
            📍 Emplacement
          </Text>
          <Card style={styles.mapCard}>
            <Card.Content>
              <Text variant="bodyLarge" style={styles.cityText}>
                {activity.city}
              </Text>
              {(activity.latitude && activity.longitude) ? (
                <>
                  <View style={styles.mapContainer}>
                    <WebView
                      style={styles.map}
                      source={{
                        html: `
                          <!DOCTYPE html>
                          <html>
                            <head>
                              <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
                              <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""/>
                              <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
                              <style>
                                * { margin: 0; padding: 0; box-sizing: border-box; }
                                body, html { width: 100%; height: 100%; overflow: hidden; }
                                #map { width: 100%; height: 100%; }
                                .leaflet-container { background: #f0f0f0; }
                              </style>
                            </head>
                            <body onload="initMap()">
                              <div id="map"></div>
                              <script>
                                function initMap() {
                                  try {
                                    var map = L.map('map', { 
                                      zoomControl: true,
                                      dragging: true,
                                      touchZoom: true,
                                      doubleClickZoom: true,
                                      scrollWheelZoom: true
                                    }).setView([${activity.latitude}, ${activity.longitude}], 15);
                                    
                                    // Satellite layer
                                    var satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                                      attribution: '© Esri',
                                      maxZoom: 19
                                    });
                                    
                                    // Normal layer as backup
                                    var normalLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                                      attribution: '© OpenStreetMap',
                                      maxZoom: 19
                                    });
                                    
                                    satelliteLayer.addTo(map);
                                    
                                    // Layer control to switch between satellite and map
                                    var baseMaps = {
                                      "Satellite": satelliteLayer,
                                      "Carte": normalLayer
                                    };
                                    L.control.layers(baseMaps).addTo(map);
                                    
                                    var marker = L.marker([${activity.latitude}, ${activity.longitude}]).addTo(map);
                                    marker.bindPopup('<b>${activity.title.replace(/'/g, "\\'")}</b><br>${activity.city}').openPopup();
                                  } catch(e) {
                                    document.getElementById('map').innerHTML = '<p style="padding:20px;text-align:center;">Erreur de chargement de la carte</p>';
                                  }
                                }
                              </script>
                            </body>
                          </html>
                        `,
                      }}
                      javaScriptEnabled={true}
                      domStorageEnabled={true}
                      startInLoadingState={true}
                      scalesPageToFit={true}
                    />
                  </View>
                  <Text variant="bodySmall" style={styles.coordinatesText}>
                    Latitude: {activity.latitude.toFixed(6)} • Longitude: {activity.longitude.toFixed(6)}
                  </Text>
                </>
              ) : (
                <Text variant="bodySmall" style={styles.noLocationText}>
                  Emplacement non spécifié
                </Text>
              )}
            </Card.Content>
          </Card>
          {(activity.latitude && activity.longitude) && (
            <>
              <Button
                mode="contained"
                onPress={() => {
                  const url = `https://www.google.com/maps/search/?api=1&query=${activity.latitude},${activity.longitude}`;
                  Linking.openURL(url).catch(err => console.error('Error opening maps:', err));
                }}
                style={styles.mapButton}
                icon="map"
              >
                Voir sur Google Maps
              </Button>
              <Button
                mode="outlined"
                onPress={() => {
                  const url = `geo:${activity.latitude},${activity.longitude}?q=${activity.latitude},${activity.longitude}`;
                  Linking.openURL(url).catch(() => {
                    // Fallback to Google Maps if geo: doesn't work
                    const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${activity.latitude},${activity.longitude}`;
                    Linking.openURL(fallbackUrl);
                  });
                }}
                style={styles.mapButton}
                icon="navigation"
              >
                Ouvrir dans l'application de carte
              </Button>
            </>
          )}

          <Divider style={styles.divider} />

          {isJoined && (
            <Button
              mode="contained"
              onPress={() => navigation.navigate('Chat', { activity })}
              style={styles.chatButton}
              icon="message-text"
              buttonColor="#4CAF50"
            >
              Ouvrir le chat
            </Button>
          )}

          {isJoined ? (
            <Button
              mode="outlined"
              onPress={handleLeave}
              loading={loading}
              style={styles.button}
              icon="exit-to-app"
            >
              Quitter l'activité
            </Button>
          ) : (
            <Button
              mode="contained"
              onPress={handleJoin}
              loading={loading}
              style={styles.button}
              disabled={activity.participants >= activity.maxParticipants}
              icon="account-plus"
            >
              {activity.participants >= activity.maxParticipants
                ? 'Activité complète'
                : 'Rejoindre l\'activité'}
            </Button>
          )}
        </Card.Content>
      </Card>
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
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    flex: 1,
    fontWeight: 'bold',
  },
  chip: {
    marginLeft: 8,
  },
  divider: {
    marginVertical: 16,
  },
  description: {
    marginBottom: 16,
    lineHeight: 24,
    color: '#333',
  },
  infoSection: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'center',
  },
  infoLabel: {
    fontWeight: '600',
    width: 120,
  },
  infoValue: {
    flex: 1,
    color: '#666',
  },
  button: {
    marginTop: 8,
    paddingVertical: 4,
  },
  chatButton: {
    marginTop: 8,
    marginBottom: 8,
    paddingVertical: 4,
  },
  mapTitle: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  mapCard: {
    marginBottom: 16,
    elevation: 2,
  },
  cityText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  mapContainer: {
    width: '100%',
    height: 300,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: '#f0f0f0',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  coordinatesText: {
    marginTop: 8,
    color: '#6200ee',
    fontWeight: '600',
    fontSize: 12,
    textAlign: 'center',
  },
  noLocationText: {
    marginTop: 8,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  mapButton: {
    marginTop: 8,
    marginBottom: 8,
  },
  creatorButton: {
    marginLeft: -8,
  },
});

