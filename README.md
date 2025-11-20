# Activity App

A mobile application for Tunisian teenagers and young adults to create and join group activities like hiking, camping, café hangouts, food tours, desert adventures, and more. Users can search for activities by city, type, and keywords with advanced filtering.

## Features

- 🔐 **Authentication**: Login and registration system
- 🏠 **Home Feed**: Browse all available activities
- 🔍 **Advanced Search**: Search activities by keywords, city, and activity type
- ➕ **Create Activities**: Create new activities with details (title, description, type, city, date, time, max participants)
- 👥 **Join Activities**: Join activities and see participant counts
- 📱 **Profile**: View your profile and joined activities
- 🎯 **Filtering**: Filter activities by:
  - Activity type (Café/Hangout, Food Tour, Hiking & Nature, Camping, Water Sports, Adventure Sports, Desert/Cultural, Wildlife/Safari, Team Building, Social Activities, Travel, Other)
  - City (Tunis, Sfax, Sousse, Djerba, Hammamet, and more Tunisian cities)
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
│   ├── LoginScreen.js     # Login screen
│   ├── RegisterScreen.js  # Registration screen
│   ├── HomeScreen.js      # Home feed with all activities
│   ├── SearchScreen.js    # Search and filter activities
│   ├── CreateActivityScreen.js  # Create new activity
│   ├── ActivityDetailScreen.js  # Activity details and join
│   └── ProfileScreen.js   # User profile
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

## Activity Types

- **Café / Hangout**: Visit cafés, cultural bookstores, board games, study sessions
- **Food Tour**: Try local restaurants, traditional Tunisian dishes, food crawls
- **Hiking & Nature**: Boukornine National Park, mountain trails, nature walks
- **Camping**: Organized camping trips, Aïn Soltane, Zencamp
- **Water Sports**: Kayaking, Scuba Diving, Kiteboarding
- **Adventure Sports**: Rock Climbing, Paragliding, ULM flights
- **Desert / Cultural**: Sahara camel treks, troglodyte homes (Matmata), canyon hiking
- **Wildlife / Safari**: Friguia Park, nature and animal outings
- **Team Building**: Organized weekends with hiking, meals, games
- **Social Activities**: Escape Rooms, Bowling, Arcade, Volunteering
- **Travel**: Group trips and adventures
- **Other**: Any other activity ideas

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

## Future Enhancements

- Backend API integration
- Real-time notifications
- Chat functionality for activities
- Location-based services
- Image uploads for activities
- User ratings and reviews
- Push notifications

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

