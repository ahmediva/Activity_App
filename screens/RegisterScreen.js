import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { TextInput, Button, Text, Card, Avatar } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

export default function RegisterScreen({ navigation, setIsAuthenticated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [profileImage, setProfileImage] = useState(null);

  const pickImage = async () => {
    try {
      // Demander la permission d'accéder à la galerie
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission requise', 'Nous avons besoin de votre permission pour accéder à vos photos.');
        return;
      }

      // Ouvrir le sélecteur d'image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner l\'image. Veuillez réessayer.');
    }
  };

  const takePhoto = async () => {
    try {
      // Demander la permission d'accéder à la caméra
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission requise', 'Nous avons besoin de votre permission pour accéder à votre caméra.');
        return;
      }

      // Ouvrir la caméra
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Erreur', 'Impossible de prendre la photo. Veuillez réessayer.');
    }
  };

  const showImagePickerOptions = () => {
    Alert.alert(
      'Photo de profil',
      'Choisissez une option',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Prendre une photo', onPress: takePhoto },
        { text: 'Choisir depuis la galerie', onPress: pickImage },
        ...(profileImage ? [{ text: 'Supprimer la photo', onPress: () => setProfileImage(null), style: 'destructive' }] : []),
      ]
    );
  };

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Simulate API call - In production, replace with actual API
      const token = 'user_token_' + Date.now();
      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userEmail', email);
      await AsyncStorage.setItem('userName', name);
      
      // Stocker la photo de profil si elle existe (en base64 pour AsyncStorage)
      if (profileImage) {
        // Pour AsyncStorage, on stocke l'URI directement
        // En production, vous devriez uploader l'image sur un serveur
        await AsyncStorage.setItem('userProfileImage', profileImage);
      }
      
      setIsAuthenticated(true);
    } catch (err) {
      setError('L\'inscription a échoué. Veuillez réessayer.');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerContainer}>
          <Text variant="displaySmall" style={styles.logo}>🎯</Text>
          <Text variant="headlineMedium" style={styles.title}>
            Créer un compte
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Rejoignez la communauté d'activités
          </Text>
        </View>

        <Card style={styles.card}>
          <Card.Content style={styles.cardContent}>
            {error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            ) : null}

            {/* Photo de profil - Optionnelle */}
            <View style={styles.profileImageContainer}>
              <TouchableOpacity onPress={showImagePickerOptions} style={styles.avatarContainer}>
                {profileImage ? (
                  <Avatar.Image size={100} source={{ uri: profileImage }} style={styles.avatar} />
                ) : (
                  <Avatar.Icon size={100} icon="camera" style={styles.avatar} />
                )}
                <View style={styles.cameraIconOverlay}>
                  <Avatar.Icon size={30} icon="camera" style={styles.cameraIcon} />
                </View>
              </TouchableOpacity>
              <Text variant="bodySmall" style={styles.profileImageHint}>
                Photo de profil (optionnel)
              </Text>
            </View>

            <TextInput
              label="Nom complet *"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
              left={<TextInput.Icon icon="account" />}
              editable={true}
            />

            <TextInput
              label="Email *"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              left={<TextInput.Icon icon="email" />}
              editable={true}
            />

            <TextInput
              label="Mot de passe *"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              left={<TextInput.Icon icon="lock" />}
              editable={true}
            />

            <TextInput
              label="Confirmer le mot de passe *"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              left={<TextInput.Icon icon="lock-check" />}
              editable={true}
            />

            <Button
              mode="contained"
              onPress={handleRegister}
              loading={loading}
              style={styles.button}
              buttonColor="#6200ee"
              contentStyle={styles.buttonContent}
            >
              S'inscrire
            </Button>

            <Button
              mode="text"
              onPress={() => navigation.navigate('Login')}
              style={styles.linkButton}
              textColor="#6200ee"
            >
              Vous avez déjà un compte ? Se connecter
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 20,
  },
  logo: {
    fontSize: 64,
    marginBottom: 16,
  },
  card: {
    elevation: 8,
    borderRadius: 24,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  cardContent: {
    padding: 24,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '700',
    color: '#1a1a1a',
    fontSize: 28,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 8,
    color: '#757575',
    fontSize: 15,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    fontWeight: '500',
    fontSize: 14,
  },
  input: {
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  button: {
    marginTop: 8,
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  linkButton: {
    marginTop: 8,
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  avatar: {
    backgroundColor: '#6200ee',
    elevation: 4,
  },
  cameraIconOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#6200ee',
    borderRadius: 18,
    borderWidth: 3,
    borderColor: '#fff',
    elevation: 4,
  },
  cameraIcon: {
    backgroundColor: 'transparent',
  },
  profileImageHint: {
    color: '#757575',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 4,
  },
});

