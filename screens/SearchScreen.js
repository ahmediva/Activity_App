import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import {
  TextInput,
  Card,
  Text,
  Chip,
  Button,
  Menu,
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

// Catégories principales pour la recherche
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

// Liste plate pour le menu de recherche
const ALL_CATEGORIES = ['Tous', ...Object.keys(MAIN_CATEGORIES)];

const CITIES = [
  'Toutes les villes',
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

export default function SearchScreen() {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [selectedType, setSelectedType] = useState('Tous');
  const [selectedCity, setSelectedCity] = useState('Toutes les villes');
  const [typeMenuVisible, setTypeMenuVisible] = useState(false);
  const [cityMenuVisible, setCityMenuVisible] = useState(false);

  useEffect(() => {
    loadActivities();
  }, []);

  useEffect(() => {
    filterActivities();
  }, [searchQuery, selectedType, selectedCity, activities]);

  const loadActivities = async () => {
    try {
      const storedActivities = await AsyncStorage.getItem('activities');
      if (storedActivities) {
        const parsed = JSON.parse(storedActivities);
        setActivities(parsed);
        setFilteredActivities(parsed);
      }
    } catch (error) {
      console.error('Error loading activities:', error);
    }
  };

  const filterActivities = () => {
    let filtered = [...activities];

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (activity) =>
          activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          activity.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          activity.city.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by type (supports both old format and new format)
    if (selectedType !== 'Tous') {
      filtered = filtered.filter((activity) => {
        // Check if activity has mainCategory/subCategory (new format)
        if (activity.mainCategory) {
          return activity.mainCategory === selectedType;
        }
        // Fallback to old format - check if type matches or contains the selected category
        if (activity.type) {
          // Try to match old format types with new categories
          const typeLower = activity.type.toLowerCase();
          const selectedLower = selectedType.toLowerCase();
          
          // Map old types to new categories for compatibility
          const typeMapping = {
            'café / hangout': 'Nourriture',
            'food tour': 'Nourriture',
            'hiking & nature': 'Nature',
            'mountain hiking': 'Nature',
            'camping': 'Nature',
            'water sports': 'Sports nautiques',
            'adventure sports': 'Sports d\'aventure',
            'desert / cultural': 'Désert / Culture',
            'wildlife / safari': 'Faune / Safari',
            'team building': 'Team Building',
            'social activities': 'Activités sociales',
            'travel': 'Voyage',
          };
          
          const mappedCategory = typeMapping[typeLower];
          if (mappedCategory === selectedType) {
            return true;
          }
          
          // Direct match
          return typeLower.includes(selectedLower) || selectedLower.includes(typeLower);
        }
        return false;
      });
    }

    // Filter by city
    if (selectedCity !== 'Toutes les villes') {
      filtered = filtered.filter((activity) => activity.city === selectedCity);
    }

    setFilteredActivities(filtered);
  };

  const renderActivity = ({ item }) => (
    <Card
      style={styles.card}
      onPress={() => navigation.navigate('ActivityDetail', { activity: item })}
    >
      <Card.Content>
        <View style={styles.cardHeader}>
          <Text variant="titleLarge" style={styles.title}>
            {item.title}
          </Text>
          <Chip style={styles.chip}>{item.type}</Chip>
        </View>
        <Text variant="bodyMedium" style={styles.description}>
          {item.description}
        </Text>
        <View style={styles.infoRow}>
          <Text variant="bodySmall" style={styles.info}>
            📍 {item.city}
          </Text>
          <Text variant="bodySmall" style={styles.info}>
            📅 {item.date} at {item.time}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text variant="bodySmall" style={styles.info}>
            👤 {item.creator}
          </Text>
          <Text variant="bodySmall" style={styles.participants}>
            {item.participants}/{item.maxParticipants} participants
          </Text>
          {item.subCategory && (
            <Text variant="bodySmall" style={styles.subCategory}>
              {item.mainCategory} • {item.subCategory}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          label="Rechercher des activités..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          mode="outlined"
          style={styles.searchInput}
          left={<TextInput.Icon icon="magnify" />}
          editable={true}
          autoCapitalize="none"
        />

        <View style={styles.filtersRow}>
          <Menu
            visible={typeMenuVisible}
            onDismiss={() => setTypeMenuVisible(false)}
            anchor={
              <Button
                mode="outlined"
                onPress={() => setTypeMenuVisible(true)}
                style={styles.filterButton}
                icon="filter"
              >
                {selectedType}
              </Button>
            }
          >
            {ALL_CATEGORIES.map((type) => (
              <Menu.Item
                key={type}
                onPress={() => {
                  setSelectedType(type);
                  setTypeMenuVisible(false);
                }}
                title={type}
              />
            ))}
          </Menu>

          <Menu
            visible={cityMenuVisible}
            onDismiss={() => setCityMenuVisible(false)}
            anchor={
              <Button
                mode="outlined"
                onPress={() => setCityMenuVisible(true)}
                style={styles.filterButton}
                icon="map-marker"
              >
                {selectedCity}
              </Button>
            }
          >
            {CITIES.map((city) => (
              <Menu.Item
                key={city}
                onPress={() => {
                  setSelectedCity(city);
                  setCityMenuVisible(false);
                }}
                title={city}
              />
            ))}
          </Menu>
        </View>

        {(selectedType !== 'Tous' || selectedCity !== 'Toutes les villes' || searchQuery) && (
          <Button
            mode="text"
            onPress={() => {
              setSelectedType('Tous');
              setSelectedCity('Toutes les villes');
              setSearchQuery('');
            }}
            style={styles.clearButton}
          >
            Effacer les filtres
          </Button>
        )}
      </View>

      <FlatList
        data={filteredActivities}
        renderItem={renderActivity}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              Aucune activité trouvée. Essayez d'ajuster vos filtres ou créez une nouvelle activité !
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#fff',
    elevation: 2,
  },
  searchInput: {
    marginBottom: 12,
  },
  filtersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  filterButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  clearButton: {
    marginTop: 8,
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontWeight: 'bold',
  },
  chip: {
    marginLeft: 8,
  },
  description: {
    marginBottom: 12,
    color: '#666',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  info: {
    color: '#666',
  },
  participants: {
    color: '#6200ee',
    fontWeight: '600',
  },
  subCategory: {
    color: '#999',
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
  },
});

