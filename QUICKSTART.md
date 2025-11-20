# Quick Start Guide

## Getting Started

1. **Navigate to the project directory:**
   ```bash
   cd activity-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the Expo development server:**
   ```bash
   npm start
   ```

4. **Run on your device:**
   - Install **Expo Go** app on your iOS or Android device
   - Scan the QR code displayed in the terminal
   - Or press `i` for iOS simulator / `a` for Android emulator

## App Features

### 🔐 Authentication
- **Login Screen**: Email and password login
- **Register Screen**: Create a new account with name, email, and password

### 🏠 Home Tab
- Browse all available activities
- Pull to refresh
- Tap any activity to view details

### 🔍 Search Tab
- Search activities by keywords
- Filter by activity type (Camping, Eating Together, Mountain Hiking, etc.)
- Filter by city (Paris, Lyon, Marseille, etc.)
- Clear filters option

### ➕ Create Tab
- Create new activities with:
  - Title and description
  - Activity type selection
  - City location
  - Date and time
  - Maximum participants

### 👤 Profile Tab
- View your profile information
- See count of joined activities
- Quick navigation to other screens
- Logout functionality

### 📋 Activity Details
- View full activity information
- Join or leave activities
- See participant count
- View organizer details

## Activity Types Available

- Camping
- Eating Together
- Mountain Hiking
- Sports
- Music
- Art
- Travel
- Other

## Supported Cities

- Paris
- Lyon
- Marseille
- Toulouse
- Nice
- Nantes
- Strasbourg
- Montpellier
- Bordeaux
- Lille

## Data Storage

Currently, the app uses **AsyncStorage** for local data persistence. All data is stored locally on your device. For production use, you would want to integrate with a backend API.

## Troubleshooting

If you encounter issues:

1. **Clear cache and reinstall:**
   ```bash
   npm start -- --clear
   ```

2. **Check Node.js version:** Make sure you have Node.js 14+ installed

3. **Check Expo CLI:** Make sure Expo CLI is installed globally:
   ```bash
   npm install -g expo-cli
   ```

## Next Steps

To make this production-ready, consider:
- Backend API integration (Firebase, Node.js, etc.)
- Real-time updates
- Push notifications
- Image uploads
- User profiles with photos
- Chat functionality
- Activity ratings and reviews

