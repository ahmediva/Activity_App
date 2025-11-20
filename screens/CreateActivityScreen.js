import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Linking } from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Card,
  Chip,
  Menu,
} from 'react-native-paper';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// Catégories principales
const MAIN_CATEGORIES = {
  'Nourriture': ['Restaurant', 'Café', 'Petit déjeuner', 'Déjeuner', 'Dîner', 'Food Tour', 'Pâtisserie', 'Glacier'],
  'Sport': ['Football', 'Basketball', 'Volleyball', 'Tennis', 'Natation', 'Fitness', 'Yoga', 'Course à pied'],
  'Nature': ['Randonnée', 'Camping', 'Pique-nique', 'Observation des oiseaux', 'Photographie nature'],
  'Sports nautiques': ['Kayak', 'Plongée', 'Kitesurf', 'Surf', 'Voile'],
  'Sports d\'aventure': ['Escalade', 'Parapente', 'ULM', 'Spéléologie', 'Canyoning'],
  'Désert / Culture': ['Trek dans le désert', 'Visite culturelle', 'Maisons troglodytes', 'Oasis'],
  'Faune / Safari': ['Parc zoologique', 'Safari', 'Observation des animaux'],
  'Team Building': ['Activités de groupe', 'Jeux d\'équipe', 'Weekend d\'intégration'],
  'Activités sociales': ['Escape Room', 'Bowling', 'Jeux de société', 'Bénévolat', 'Cinéma'],
  'Rencontres': ['Café rencontre', 'Dîner romantique', 'Promenade', 'Cinéma', 'Concert', 'Activité en couple', 'Speed dating', 'Rencontre amicale'],
  'Voyage': ['Excursion', 'Weekend', 'Road trip', 'Découverte'],
  'Autre': ['Autre']
};

const CITIES = [
  'Tunis',
  'Sfax',
  'Sousse',
  'Kairouan',
  'Bizerte',
  'Gabès',
  'Gafsa',
  'Monastir',
  'Mahdia',
  'Tozeur',
  'Djerba',
  'Hammamet',
  'Nabeul',
  'Zaghouan',
  'Matmata',
  'Aïn Draham',
  'Tabarka',
  'Kélibia',
];

// Coordonnées des villes tunisiennes
const CITY_COORDINATES = {
  'Tunis': { latitude: 36.8065, longitude: 10.1815 },
  'Sfax': { latitude: 34.7406, longitude: 10.7603 },
  'Sousse': { latitude: 35.8254, longitude: 10.6360 },
  'Kairouan': { latitude: 35.6714, longitude: 10.1007 },
  'Bizerte': { latitude: 37.2744, longitude: 9.8739 },
  'Gabès': { latitude: 33.8815, longitude: 10.0982 },
  'Gafsa': { latitude: 34.4250, longitude: 8.7842 },
  'Monastir': { latitude: 35.7784, longitude: 10.8262 },
  'Mahdia': { latitude: 35.5047, longitude: 11.0622 },
  'Tozeur': { latitude: 33.9197, longitude: 8.1333 },
  'Djerba': { latitude: 33.8084, longitude: 10.8536 },
  'Hammamet': { latitude: 36.4000, longitude: 10.6167 },
  'Nabeul': { latitude: 36.4519, longitude: 10.7356 },
  'Zaghouan': { latitude: 36.4000, longitude: 10.1500 },
  'Matmata': { latitude: 33.5450, longitude: 9.9675 },
  'Aïn Draham': { latitude: 36.7769, longitude: 8.6900 },
  'Tabarka': { latitude: 36.9544, longitude: 8.7581 },
  'Kélibia': { latitude: 36.8475, longitude: 11.0933 },
};

export default function CreateActivityScreen() {
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mainCategory, setMainCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cityMenuVisible, setCityMenuVisible] = useState(false);
  const [mainCategoryMenuVisible, setMainCategoryMenuVisible] = useState(false);
  const [subCategoryMenuVisible, setSubCategoryMenuVisible] = useState(false);
  const [location, setLocation] = useState(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 36.8065, // Tunis default
    longitude: 10.1815,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    // Initialize with Tunis coordinates
    const defaultCoords = CITY_COORDINATES['Tunis'];
    setMapRegion({
      latitude: defaultCoords.latitude,
      longitude: defaultCoords.longitude,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    });
  }, []);

  // Update map when city changes
  useEffect(() => {
    if (city && CITY_COORDINATES[city]) {
      const cityCoords = CITY_COORDINATES[city];
      setMapRegion({
        latitude: cityCoords.latitude,
        longitude: cityCoords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
      // Optionally set location to city center
      if (!location) {
        setLocation({ latitude: cityCoords.latitude, longitude: cityCoords.longitude });
      }
    }
  }, [city]);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission de localisation refusée');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = currentLocation.coords;
      setMapRegion({
        latitude,
        longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
      setLocation({ latitude, longitude });
    } catch (err) {
      console.error('Error getting location:', err);
    }
  };

  // Get subcategories for selected main category
  const getSubCategories = () => {
    return mainCategory ? MAIN_CATEGORIES[mainCategory] || [] : [];
  };

  const handleCreate = async () => {
    if (!title || !description || !mainCategory || !subCategory || !city || !date || !time || !maxParticipants) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    // Location is optional - use default if not set
    const activityLocation = location || {
      latitude: 36.8065, // Default to Tunis center
      longitude: 10.1815,
    };

    setLoading(true);
    setError('');

    try {
      const userEmail = await AsyncStorage.getItem('userEmail');
      const userName = await AsyncStorage.getItem('userName') || 'Anonymous';

      const newActivity = {
        id: Date.now().toString(),
        title,
        description,
        mainCategory,
        subCategory,
        type: `${mainCategory} - ${subCategory}`, // For backward compatibility
        city,
        date,
        time,
        maxParticipants: parseInt(maxParticipants),
        creator: userName,
        creatorEmail: userEmail,
        participants: 1, // Creator is first participant
        createdAt: new Date().toISOString(),
        latitude: activityLocation.latitude,
        longitude: activityLocation.longitude,
      };

      const storedActivities = await AsyncStorage.getItem('activities');
      const activities = storedActivities ? JSON.parse(storedActivities) : [];
      activities.unshift(newActivity); // Add to beginning
      await AsyncStorage.setItem('activities', JSON.stringify(activities));

      // Add the created activity to joined activities (creator is automatically joined)
      const joinedActivities = await AsyncStorage.getItem('joinedActivities');
      const joined = joinedActivities ? JSON.parse(joinedActivities) : [];
      if (!joined.includes(newActivity.id)) {
        joined.push(newActivity.id);
        await AsyncStorage.setItem('joinedActivities', JSON.stringify(joined));
      }

      // Reset form
      setTitle('');
      setDescription('');
      setMainCategory('');
      setSubCategory('');
      setCity('');
      setDate('');
      setTime('');
      setMaxParticipants('');
      setLocation(null);
      setShowMap(false);

      // Navigate to home and refresh
      navigation.navigate('Home', { refresh: true });
    } catch (err) {
      setError('Échec de la création de l\'activité. Veuillez réessayer.');
      console.error('Create activity error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={true}
    >
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.title}>
            Créer une nouvelle activité
          </Text>

          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}

          <TextInput
            label="Titre de l'activité"
            value={title}
            onChangeText={setTitle}
            mode="outlined"
            style={styles.input}
            placeholder="ex: Randonnée à Zaghouan"
            editable={true}
            autoCapitalize="sentences"
          />

          <TextInput
            label="Description"
            value={description}
            onChangeText={setDescription}
            mode="outlined"
            multiline
            numberOfLines={4}
            style={styles.input}
            placeholder="Décrivez votre activité..."
            editable={true}
            autoCapitalize="sentences"
          />

          <Text variant="bodyMedium" style={styles.label}>
            Catégorie principale
          </Text>
          <Menu
            visible={mainCategoryMenuVisible}
            onDismiss={() => setMainCategoryMenuVisible(false)}
            anchor={
              <Button
                mode="outlined"
                onPress={() => setMainCategoryMenuVisible(true)}
                style={styles.categoryButton}
                icon="folder"
              >
                {mainCategory || 'Sélectionner une catégorie'}
              </Button>
            }
          >
            {Object.keys(MAIN_CATEGORIES).map((category) => (
              <Menu.Item
                key={category}
                onPress={() => {
                  setMainCategory(category);
                  setSubCategory(''); // Reset subcategory when main category changes
                  setMainCategoryMenuVisible(false);
                }}
                title={category}
              />
            ))}
          </Menu>

          {mainCategory && (
            <>
              <Text variant="bodyMedium" style={styles.label}>
                Type d'activité
              </Text>
              <Menu
                visible={subCategoryMenuVisible}
                onDismiss={() => setSubCategoryMenuVisible(false)}
                anchor={
                  <Button
                    mode="outlined"
                    onPress={() => setSubCategoryMenuVisible(true)}
                    style={styles.categoryButton}
                    icon="tag"
                  >
                    {subCategory || 'Sélectionner un type'}
                  </Button>
                }
              >
                {getSubCategories().map((subCat) => (
                  <Menu.Item
                    key={subCat}
                    onPress={() => {
                      setSubCategory(subCat);
                      setSubCategoryMenuVisible(false);
                    }}
                    title={subCat}
                  />
                ))}
              </Menu>
            </>
          )}

          <Text variant="bodyMedium" style={styles.label}>
            Ville
          </Text>
          <Menu
            visible={cityMenuVisible}
            onDismiss={() => setCityMenuVisible(false)}
            anchor={
              <Button
                mode="outlined"
                onPress={() => setCityMenuVisible(true)}
                style={styles.categoryButton}
                icon="map-marker"
              >
                {city || 'Sélectionner une ville'}
              </Button>
            }
          >
            {CITIES.map((cityOption) => (
              <Menu.Item
                key={cityOption}
                onPress={() => {
                  setCity(cityOption);
                  setCityMenuVisible(false);
                }}
                title={cityOption}
              />
            ))}
          </Menu>

          <View style={styles.row}>
            <TextInput
              label="Date"
              value={date}
              onChangeText={setDate}
              mode="outlined"
              style={[styles.input, styles.halfInput]}
              placeholder="AAAA-MM-JJ"
              editable={true}
              keyboardType="default"
            />

            <TextInput
              label="Heure"
              value={time}
              onChangeText={setTime}
              mode="outlined"
              style={[styles.input, styles.halfInput]}
              placeholder="HH:MM"
              editable={true}
              keyboardType="default"
            />
          </View>

          <TextInput
            label="Nombre maximum de participants"
            value={maxParticipants}
            onChangeText={setMaxParticipants}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
            placeholder="ex: 10"
            editable={true}
          />

          <Text variant="bodyMedium" style={styles.label}>
            Emplacement
          </Text>
          <Button
            mode="outlined"
            onPress={() => setShowMap(!showMap)}
            style={styles.mapButton}
            icon="map-marker"
          >
            {location ? 'Emplacement sélectionné ✓' : 'Sélectionner l\'emplacement sur la carte'}
          </Button>

          {showMap && (
            <Card style={styles.mapCard}>
              <Card.Content>
                <Text variant="bodySmall" style={styles.mapHint}>
                  Appuyez sur la carte pour sélectionner l'emplacement exact
                </Text>
                <View style={styles.mapButtons}>
                  <Button
                    mode="outlined"
                    onPress={getCurrentLocation}
                    style={styles.mapButtonSmall}
                    icon="crosshairs-gps"
                    compact
                  >
                    Ma position
                  </Button>
                  {city && CITY_COORDINATES[city] && (
                    <Button
                      mode="outlined"
                      onPress={() => {
                        const cityCoords = CITY_COORDINATES[city];
                        setMapRegion({
                          latitude: cityCoords.latitude,
                          longitude: cityCoords.longitude,
                          latitudeDelta: 0.05,
                          longitudeDelta: 0.05,
                        });
                        setLocation({ latitude: cityCoords.latitude, longitude: cityCoords.longitude });
                      }}
                      style={styles.mapButtonSmall}
                      icon="city"
                      compact
                    >
                      Centre {city}
                    </Button>
                  )}
                </View>
                <View style={styles.mapContainer}>
                  <WebView
                    style={styles.map}
                    source={{
                      html: `
                        <!DOCTYPE html>
                        <html>
                          <head>
                            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
                            <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
                            <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
                            <style>
                              * { margin: 0; padding: 0; box-sizing: border-box; }
                              body, html { width: 100%; height: 100%; overflow: hidden; }
                              #map { width: 100%; height: 100%; }
                            </style>
                          </head>
                          <body>
                            <div id="map"></div>
                            <script>
                              var map = L.map('map', { zoomControl: true }).setView([${mapRegion.latitude}, ${mapRegion.longitude}], 13);
                              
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
                              
                              // Layer control
                              var baseMaps = {
                                "Satellite": satelliteLayer,
                                "Carte": normalLayer
                              };
                              L.control.layers(baseMaps).addTo(map);
                              
                              var marker = null;
                              var selectedLocation = ${location ? `[${location.latitude}, ${location.longitude}]` : 'null'};
                              
                              if (selectedLocation) {
                                marker = L.marker(selectedLocation).addTo(map);
                                marker.bindPopup('Emplacement sélectionné').openPopup();
                              }
                              
                              map.on('click', function(e) {
                                var lat = e.latlng.lat;
                                var lng = e.latlng.lng;
                                
                                if (marker) {
                                  map.removeLayer(marker);
                                }
                                
                                marker = L.marker([lat, lng]).addTo(map);
                                marker.bindPopup('Emplacement sélectionné').openPopup();
                                
                                // Send location to React Native
                                window.ReactNativeWebView.postMessage(JSON.stringify({
                                  type: 'locationSelected',
                                  latitude: lat,
                                  longitude: lng
                                }));
                              });
                              
                              // Update map when region changes
                              function updateMap(lat, lng) {
                                map.setView([lat, lng], 13);
                                if (marker) {
                                  map.removeLayer(marker);
                                }
                                marker = L.marker([lat, lng]).addTo(map);
                                marker.bindPopup('Emplacement sélectionné').openPopup();
                              }
                            </script>
                          </body>
                        </html>
                      `,
                    }}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    onMessage={(event) => {
                      try {
                        const data = JSON.parse(event.nativeEvent.data);
                        if (data.type === 'locationSelected') {
                          setLocation({ latitude: data.latitude, longitude: data.longitude });
                        }
                      } catch (err) {
                        console.error('Error parsing message:', err);
                      }
                    }}
                    key={`${mapRegion.latitude}-${mapRegion.longitude}-${location ? location.latitude : ''}`}
                  />
                </View>
                {location && (
                  <>
                    <Text variant="bodySmall" style={styles.locationText}>
                      Latitude: {location.latitude.toFixed(6)}, Longitude: {location.longitude.toFixed(6)}
                    </Text>
                    <Button
                      mode="text"
                      onPress={() => {
                        const url = `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
                        Linking.openURL(url).catch(err => console.error('Error opening maps:', err));
                      }}
                      style={styles.openMapsButton}
                      icon="open-in-new"
                      compact
                    >
                      Voir sur Google Maps
                    </Button>
                  </>
                )}
              </Card.Content>
            </Card>
          )}

          <Button
            mode="contained"
            onPress={handleCreate}
            loading={loading}
            style={styles.button}
            disabled={loading}
          >
            Créer l'activité
          </Button>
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
  title: {
    marginBottom: 24,
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  label: {
    marginBottom: 8,
    marginTop: 8,
    fontWeight: '600',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  categoryButton: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
    paddingVertical: 4,
  },
  errorText: {
    color: 'red',
    marginBottom: 16,
    textAlign: 'center',
  },
  mapButton: {
    marginBottom: 16,
  },
  mapCard: {
    marginBottom: 16,
    elevation: 2,
  },
  mapContainer: {
    width: '100%',
    height: 250,
    marginVertical: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  mapButton: {
    marginBottom: 16,
  },
  mapButtonSmall: {
    flex: 1,
    marginHorizontal: 4,
  },
  mapPlaceholder: {
    width: '100%',
    minHeight: 200,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 8,
    padding: 16,
  },
  placeholderText: {
    color: '#666',
    textAlign: 'center',
    padding: 16,
  },
  mapTitle: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  coordinatesText: {
    marginBottom: 8,
    color: '#6200ee',
    fontWeight: '600',
  },
  mapHint: {
    marginBottom: 8,
    color: '#666',
    fontStyle: 'italic',
  },
  locationText: {
    marginTop: 8,
    color: '#6200ee',
    fontWeight: '600',
  },
  openMapsButton: {
    marginTop: 4,
  },
});

