import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Card,
  Avatar,
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute } from '@react-navigation/native';

export default function ChatScreen() {
  const route = useRoute();
  const { activity } = route.params;
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [userName, setUserName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const flatListRef = useRef(null);

  useEffect(() => {
    loadUserName();
    loadMessages();
    // Refresh messages every 2 seconds
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const loadUserName = async () => {
    try {
      const name = await AsyncStorage.getItem('userName') || 'Utilisateur';
      setUserName(name);
    } catch (error) {
      console.error('Error loading user name:', error);
    }
  };

  // Liste de mots interdits (en français et anglais)
  const badWords = ['nik','asba',
    'merde', 'putain', 'connard', 'salope', 'enculé', 'fuck', 'shit', 'bitch', 'asshole',
    'pute', 'con', 'connasse', 'salaud', 'crétin', 'idiot', 'stupide', 'imbécile',
    'damn', 'hell', 'bastard', 'dick', 'piss', 'crap', 'douche', 'moron'
  ];

  // Fonction pour détecter les liens/URLs
  const containsLink = (text) => {
    const urlPattern = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}[^\s]*)/gi;
    return urlPattern.test(text);
  };

  // Fonction pour détecter les mots interdits
  const containsBadWords = (text) => {
    const lowerText = text.toLowerCase();
    return badWords.some(word => lowerText.includes(word.toLowerCase()));
  };

  // Fonction pour nettoyer le texte (remplacer les caractères spéciaux pour contourner les filtres)
  const sanitizeText = (text) => {
    // Remplacer les caractères spéciaux utilisés pour contourner les filtres
    const replacements = {
      '@': 'a',
      '0': 'o',
      '1': 'i',
      '3': 'e',
      '4': 'a',
      '5': 's',
      '7': 't',
      '$': 's',
      '!': 'i',
    };
    
    let sanitized = text;
    Object.entries(replacements).forEach(([char, replacement]) => {
      sanitized = sanitized.replace(new RegExp(char, 'gi'), replacement);
    });
    
    return sanitized;
  };

  const loadMessages = async () => {
    try {
      const chatKey = `chat_${activity.id}`;
      const storedMessages = await AsyncStorage.getItem(chatKey);
      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !userName) return;

    setErrorMessage('');

    // Vérifier les liens
    if (containsLink(newMessage)) {
      setErrorMessage('Les liens ne sont pas autorisés dans le chat pour votre sécurité.');
      return;
    }

    // Nettoyer et vérifier les mots interdits
    const sanitizedText = sanitizeText(newMessage);
    if (containsBadWords(sanitizedText)) {
      setErrorMessage('Votre message contient des mots interdits. Veuillez être respectueux.');
      return;
    }

    // Vérifier la longueur
    if (newMessage.trim().length > 500) {
      setErrorMessage('Le message est trop long (maximum 500 caractères).');
      return;
    }

    const message = {
      id: Date.now().toString(),
      text: newMessage.trim(),
      sender: userName,
      timestamp: new Date().toISOString(),
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };

    try {
      const chatKey = `chat_${activity.id}`;
      const updatedMessages = [...messages, message];
      await AsyncStorage.setItem(chatKey, JSON.stringify(updatedMessages));
      setMessages(updatedMessages);
      setNewMessage('');
      setErrorMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      setErrorMessage('Erreur lors de l\'envoi du message. Veuillez réessayer.');
    }
  };

  const renderMessage = ({ item }) => {
    const isMyMessage = item.sender === userName;
    
    return (
      <View
        style={[
          styles.messageContainer,
          isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer,
        ]}
      >
        {!isMyMessage && (
          <Avatar.Text
            size={32}
            label={item.sender.charAt(0).toUpperCase()}
            style={styles.avatar}
          />
        )}
        <Card
          style={[
            styles.messageCard,
            isMyMessage ? styles.myMessageCard : styles.otherMessageCard,
          ]}
        >
          <Card.Content style={styles.messageContent}>
            {!isMyMessage && (
              <Text variant="labelSmall" style={styles.senderName}>
                {item.sender}
              </Text>
            )}
            <Text variant="bodyMedium" style={[styles.messageText, isMyMessage && { color: '#fff' }]}>
              {item.text}
            </Text>
            <Text variant="bodySmall" style={[styles.messageTime, isMyMessage && { color: 'rgba(255, 255, 255, 0.7)' }]}>
              {item.time}
            </Text>
          </Card.Content>
        </Card>
        {isMyMessage && (
          <Avatar.Text
            size={32}
            label={item.sender.charAt(0).toUpperCase()}
            style={styles.avatar}
          />
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={90}
    >
      <View style={styles.chatContainer}>
        <Card style={styles.headerCard}>
          <Card.Content style={styles.headerContent}>
            <Text variant="titleMedium" style={styles.activityTitle}>
              {activity.title}
            </Text>
            <Text variant="bodySmall" style={styles.participantsText}>
              {activity.participants} participants
            </Text>
            <Text variant="labelSmall" style={styles.securityNote}>
              🔒 Chat sécurisé : liens et mots interdits bloqués
            </Text>
          </Card.Content>
        </Card>

        {errorMessage ? (
          <Card style={styles.errorCard}>
            <Card.Content>
              <Text variant="bodySmall" style={styles.errorText}>
                ⚠️ {errorMessage}
              </Text>
            </Card.Content>
          </Card>
        ) : null}

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text variant="bodyMedium" style={styles.emptyText}>
                Aucun message encore. Soyez le premier à écrire !
              </Text>
            </View>
          }
        />

        <View style={styles.inputContainer}>
          <TextInput
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Tapez votre message..."
            mode="outlined"
            style={styles.input}
            multiline
            maxLength={500}
            right={
              <TextInput.Icon
                icon="send"
                onPress={sendMessage}
                disabled={!newMessage.trim()}
              />
            }
          />
          <Button
            mode="contained"
            onPress={sendMessage}
            disabled={!newMessage.trim()}
            style={styles.sendButton}
            compact
          >
            Envoyer
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  chatContainer: {
    flex: 1,
  },
  headerCard: {
    elevation: 2,
    marginBottom: 8,
  },
  headerContent: {
    paddingVertical: 12,
  },
  activityTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  participantsText: {
    color: '#666',
  },
  messagesList: {
    padding: 16,
    paddingBottom: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageCard: {
    maxWidth: '70%',
    elevation: 1,
  },
  myMessageCard: {
    backgroundColor: '#6200ee',
    marginLeft: 8,
  },
  otherMessageCard: {
    backgroundColor: '#fff',
    marginRight: 8,
  },
  messageContent: {
    padding: 8,
  },
  senderName: {
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#6200ee',
  },
  messageText: {
    color: '#333',
  },
  messageTime: {
    marginTop: 4,
    color: '#999',
    fontSize: 10,
  },
  avatar: {
    backgroundColor: '#6200ee',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 8,
    backgroundColor: '#fff',
    elevation: 4,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    marginRight: 8,
    maxHeight: 100,
  },
  sendButton: {
    minWidth: 80,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
  },
  securityNote: {
    marginTop: 8,
    color: '#4CAF50',
    fontSize: 11,
    fontStyle: 'italic',
  },
  errorCard: {
    margin: 8,
    marginBottom: 0,
    backgroundColor: '#ffebee',
    elevation: 1,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
  },
});

