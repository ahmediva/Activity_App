# Stockage des Données - Activity App

## Stockage Actuel (AsyncStorage - Local)

Actuellement, **toutes les données sont stockées localement** sur l'appareil de l'utilisateur avec **AsyncStorage**. Il n'y a **pas de base de données distante**.

### Données Stockées Localement :

#### 1. **Informations Utilisateur** :
- `userToken` - Token d'authentification
- `userEmail` - Email de l'utilisateur
- `userName` - Nom de l'utilisateur

#### 2. **Activités** :
- `activities` - Liste de toutes les activités (JSON array)
  - Chaque activité contient : id, title, description, mainCategory, subCategory, city, date, time, maxParticipants, creator, creatorEmail, participants, latitude, longitude, etc.

#### 3. **Activités Rejointes** :
- `joinedActivities` - Liste des IDs des activités rejointes par l'utilisateur (JSON array)

#### 4. **Messages de Chat** :
- `chat_${activityId}` - Messages du chat pour chaque activité (JSON array)
  - Chaque message contient : id, text, sender, timestamp, time

### Limitations du Stockage Local :

❌ **Les données ne sont partagées qu'entre les utilisateurs du même appareil**
❌ **Si l'utilisateur désinstalle l'app, toutes les données sont perdues**
❌ **Pas de synchronisation entre appareils**
❌ **Pas de sauvegarde cloud**
❌ **Pas de partage réel entre utilisateurs**

---

## Options pour une Vraie Base de Données

Pour une application en production, vous devriez utiliser une base de données distante. Voici les meilleures options :

### 1. **Firebase (Recommandé pour débutants)**

**Avantages :**
- ✅ Gratuit jusqu'à un certain usage
- ✅ Facile à intégrer avec React Native
- ✅ Base de données en temps réel (Firestore)
- ✅ Authentification intégrée
- ✅ Stockage de fichiers
- ✅ Notifications push

**Installation :**
```bash
npm install @react-native-firebase/app @react-native-firebase/firestore @react-native-firebase/auth
```

**Structure de données :**
- Collection `users` - Informations utilisateurs
- Collection `activities` - Toutes les activités
- Collection `messages` - Messages de chat par activité
- Collection `participants` - Liste des participants par activité

### 2. **Supabase (Alternative Open Source)**

**Avantages :**
- ✅ Open source
- ✅ PostgreSQL (base de données relationnelle)
- ✅ API REST automatique
- ✅ Authentification intégrée
- ✅ Temps réel

**Installation :**
```bash
npm install @supabase/supabase-js
```

### 3. **Backend Personnalisé (Node.js + MongoDB/PostgreSQL)**

**Avantages :**
- ✅ Contrôle total
- ✅ Personnalisable à 100%
- ✅ Scalable

**Technologies :**
- Backend : Node.js + Express
- Base de données : MongoDB, PostgreSQL, ou MySQL
- API REST ou GraphQL

---

## Migration vers une Base de Données

Si vous voulez migrer vers Firebase (exemple) :

### Étapes :

1. **Créer un projet Firebase**
   - Aller sur https://console.firebase.google.com
   - Créer un nouveau projet
   - Activer Firestore Database
   - Activer Authentication

2. **Installer Firebase**
   ```bash
   npm install @react-native-firebase/app @react-native-firebase/firestore
   ```

3. **Créer un service de données**
   - Créer `services/firebase.js`
   - Créer `services/activityService.js`
   - Créer `services/userService.js`

4. **Remplacer AsyncStorage**
   - Remplacer tous les `AsyncStorage.getItem/setItem` par des appels Firebase
   - Utiliser Firestore pour stocker les activités
   - Utiliser Firebase Auth pour l'authentification

### Structure Firestore suggérée :

```
users/
  {userId}/
    email: string
    name: string
    createdAt: timestamp

activities/
  {activityId}/
    title: string
    description: string
    mainCategory: string
    subCategory: string
    city: string
    date: string
    time: string
    maxParticipants: number
    creatorId: string
    creatorName: string
    participants: number
    latitude: number
    longitude: number
    createdAt: timestamp

participants/
  {activityId}/
    {userId}: true

messages/
  {activityId}/
    {messageId}/
      text: string
      senderId: string
      senderName: string
      timestamp: timestamp
```

---

## Recommandation

Pour une application de production, je recommande **Firebase** car :
- Facile à intégrer
- Gratuit pour commencer
- Temps réel pour le chat
- Authentification sécurisée
- Scalable

Souhaitez-vous que je vous aide à migrer vers Firebase ou une autre solution de base de données ?

