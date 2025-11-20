import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, Chip } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [activities, setActivities] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadActivities();
    }, [])
  );

  const loadActivities = async () => {
    try {
      const storedActivities = await AsyncStorage.getItem('activities');
      if (storedActivities) {
        setActivities(JSON.parse(storedActivities));
      } else {
        // No activities yet - start with empty array
        setActivities([]);
      }
    } catch (error) {
      console.error('Error loading activities:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  };

  const renderActivity = ({ item }) => (
    <Card
      style={styles.card}
      onPress={() => navigation.navigate('ActivityDetail', { activity: item })}
      mode="elevated"
    >
      <Card.Content style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text variant="titleLarge" style={styles.title}>
            {item.title}
          </Text>
          <Chip 
            style={styles.chip}
            textStyle={styles.chipText}
            mode="flat"
          >
            {item.mainCategory && item.subCategory 
              ? `${item.mainCategory} - ${item.subCategory}` 
              : item.type}
          </Chip>
        </View>
        <Text variant="bodyMedium" style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>📍</Text>
              <Text variant="bodySmall" style={styles.info}>
                {item.city}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>📅</Text>
              <Text variant="bodySmall" style={styles.info}>
                {item.date}
              </Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>⏰</Text>
              <Text variant="bodySmall" style={styles.info}>
                {item.time}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>👤</Text>
              <Text variant="bodySmall" style={styles.info} numberOfLines={1}>
                {item.creator}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.participantsContainer}>
          <View style={styles.participantsBar}>
            <View 
              style={[
                styles.participantsFill, 
                { width: `${(item.participants / item.maxParticipants) * 100}%` }
              ]} 
            />
          </View>
          <Text variant="bodySmall" style={styles.participants}>
            {item.participants}/{item.maxParticipants} participants
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={activities}
        renderItem={renderActivity}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              Aucune activité pour le moment. Créez-en une pour commencer !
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
    backgroundColor: '#f8f9fa',
  },
  list: {
    padding: 16,
    paddingBottom: 20,
  },
  card: {
    marginBottom: 20,
    elevation: 4,
    borderRadius: 20,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  cardContent: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    flex: 1,
    fontWeight: '700',
    fontSize: 20,
    color: '#1a1a1a',
    marginRight: 12,
  },
  chip: {
    backgroundColor: '#e3f2fd',
    height: 28,
  },
  chipText: {
    color: '#1976d2',
    fontSize: 11,
    fontWeight: '600',
  },
  description: {
    marginBottom: 16,
    color: '#757575',
    fontSize: 14,
    lineHeight: 20,
  },
  infoContainer: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  info: {
    color: '#424242',
    fontSize: 13,
    flex: 1,
  },
  participantsContainer: {
    marginTop: 4,
  },
  participantsBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  participantsFill: {
    height: '100%',
    backgroundColor: '#6200ee',
    borderRadius: 3,
  },
  participants: {
    color: '#6200ee',
    fontWeight: '600',
    fontSize: 13,
    textAlign: 'right',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    textAlign: 'center',
    color: '#757575',
    fontSize: 16,
  },
});

