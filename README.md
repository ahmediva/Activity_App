# Activity App

A mobile application for Tunisian teenagers and young adults to create and join group activities like hiking, camping, café hangouts, food tours, desert adventures, and more. Users can search for activities by city, type, and keywords with advanced filtering.

## Features

- 🔐 **Authentication**: Login and registration system with profile photo upload
- 🏠 **Home Feed**: Browse all available activities with beautiful cards
- 🔍 **Advanced Search**: Search activities by keywords, city, and activity type
- ➕ **Create Activities**: Create new activities with:
  - Category selection (main category + subcategory)
  - Interactive map for location selection (satellite view)
  - Date, time, and participant limits
- 👥 **Join Activities**: Join activities and see participant counts
- 💬 **Chat System**: Secure chat for activity participants with:
  - Link blocking for security
  - Bad word filtering
  - Real-time messaging
- 👤 **User Profiles**: 
  - View your profile with statistics
  - Follow/Unfollow other users
  - See followers and following counts
  - View created and joined activities
- 📍 **Maps Integration**: 
  - Interactive maps with satellite view
  - Location selection for activities
  - Open in Google Maps or native map apps
- 🎯 **Filtering**: Filter activities by:
  - Activity type (Nourriture, Sport, Nature, Rencontres, and more)
  - City (All major Tunisian cities)
  - Search keywords

## Tech Stack

- **React Native** with **Expo**
- **React Navigation** for navigation
- **React Native Paper** for UI components
- **AsyncStorage** for local data persistence

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the Expo development server:
```bash
npm start
```

3. Run on your device:
   - Scan the QR code with Expo Go app (iOS/Android)
   - Or press `i` for iOS simulator / `a` for Android emulator

## Project Structure

```
activity-app/
├── App.js                 # Main app component with navigation
├── screens/
│   ├── LoginScreen.js          # Login screen
│   ├── RegisterScreen.js       # Registration screen with photo upload
│   ├── HomeScreen.js           # Home feed with all activities
│   ├── SearchScreen.js         # Search and filter activities
│   ├── CreateActivityScreen.js # Create new activity with map
│   ├── ActivityDetailScreen.js # Activity details, join, and chat
│   ├── ProfileScreen.js        # User profile with stats
│   ├── UserProfileScreen.js    # View other users' profiles
│   └── ChatScreen.js           # Secure chat for activities
├── DEPLOYMENT.md               # Deployment guide
├── STORAGE.md                  # Database migration guide
└── QUICKSTART.md              # Quick start guide
├── package.json
└── README.md
```

## Usage

1. **Register/Login**: Create an account or login
2. **Browse Activities**: View all activities on the home screen
3. **Search**: Use the search tab to find specific activities with filters
4. **Create**: Create your own activity for others to join
5. **Join**: Tap on any activity to view details and join
6. **Profile**: Check your profile and manage your account

## Activity Categories

- **Nourriture**: Restaurant, Café, Petit déjeuner, Déjeuner, Dîner, Food Tour, Pâtisserie, Glacier
- **Sport**: Football, Basketball, Volleyball, Tennis, Natation, Fitness, Yoga, Course à pied
- **Nature**: Randonnée, Camping, Pique-nique, Observation des oiseaux, Photographie nature
- **Sports nautiques**: Kayak, Plongée, Kitesurf, Surf, Voile
- **Sports d'aventure**: Escalade, Parapente, ULM, Spéléologie, Canyoning
- **Désert / Culture**: Trek dans le désert, Visite culturelle, Maisons troglodytes, Oasis
- **Faune / Safari**: Parc zoologique, Safari, Observation des animaux
- **Team Building**: Activités de groupe, Jeux d'équipe, Weekend d'intégration
- **Activités sociales**: Escape Room, Bowling, Jeux de société, Bénévolat, Cinéma
- **Rencontres**: Café rencontre, Dîner romantique, Promenade, Cinéma, Concert, Activité en couple, Speed dating, Rencontre amicale
- **Voyage**: Excursion, Weekend, Road trip, Découverte
- **Autre**: Autre

## Cities

The app supports filtering by major Tunisian cities:
- Tunis (Capital)
- Sfax
- Sousse
- Kairouan
- Bizerte
- Gabès
- Gafsa
- Monastir
- Mahdia
- Tozeur
- Djerba
- Hammamet
- Nabeul
- Zaghouan
- Matmata
- Aïn Draham
- Tabarka
- Kélibia

## Recent Updates

- ✅ Chat system with security features
- ✅ Follow/Unfollow system
- ✅ Profile photo upload
- ✅ Interactive maps with satellite view
- ✅ Beautiful modern UI design
- ✅ Dating/Rencontres category added
- ✅ All test data removed

## Future Enhancements

- Backend API integration (Firebase/Supabase)
- Real-time notifications
- Push notifications
- Image uploads for activities
- User ratings and reviews
- Activity sharing
- Event reminders

## Stockage des Données

**Actuellement**, l'application utilise **AsyncStorage** pour le stockage local sur l'appareil. Cela signifie que :
- Les données sont stockées uniquement sur l'appareil de l'utilisateur
- Les données ne sont pas partagées entre différents appareils
- Si l'app est désinstallée, les données sont perdues

**Pour la production**, il est recommandé d'utiliser une base de données distante comme :
- **Firebase** (Recommandé) - Facile à intégrer, temps réel, gratuit pour commencer
- **Supabase** - Open source, PostgreSQL
- **Backend personnalisé** - Node.js + MongoDB/PostgreSQL

Voir `STORAGE.md` pour plus de détails sur la migration vers une base de données.

