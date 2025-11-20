# Guide de Déploiement - Activity App

Ce guide explique comment héberger et déployer votre application Activity App.

## 📱 Options de Déploiement

### 1. **Expo EAS Build (Recommandé pour Mobile)**

Expo Application Services (EAS) est la solution officielle pour créer des builds de production.

#### Prérequis :
```bash
npm install -g eas-cli
eas login
```

#### Configuration :

1. **Initialiser EAS** :
```bash
eas build:configure
```

2. **Créer un build Android** :
```bash
eas build --platform android
```

3. **Créer un build iOS** :
```bash
eas build --platform ios
```

4. **Créer les deux** :
```bash
eas build --platform all
```

#### Options de build :
- **APK** (Android) : Pour tester directement
- **AAB** (Android App Bundle) : Pour Google Play Store
- **IPA** (iOS) : Pour App Store

#### Coûts :
- **Gratuit** : 30 builds/mois
- **Payant** : À partir de $29/mois pour plus de builds

---

### 2. **Google Play Store (Android)**

#### Étapes :

1. **Créer un compte développeur** :
   - Aller sur https://play.google.com/console
   - Payer $25 (paiement unique)

2. **Créer le build** :
```bash
eas build --platform android --profile production
```

3. **Télécharger le fichier AAB** depuis Expo

4. **Uploader sur Google Play Console** :
   - Créer une nouvelle application
   - Uploader le fichier AAB
   - Remplir les informations (description, screenshots, etc.)
   - Soumettre pour révision

#### Temps de révision : 1-3 jours

---

### 3. **Apple App Store (iOS)**

#### Prérequis :
- Compte développeur Apple ($99/an)
- Mac (pour certaines étapes)

#### Étapes :

1. **Créer un compte développeur** :
   - Aller sur https://developer.apple.com
   - S'inscrire au programme développeur

2. **Créer le build** :
```bash
eas build --platform ios --profile production
```

3. **Soumettre à l'App Store** :
```bash
eas submit --platform ios
```

#### Temps de révision : 1-7 jours

---

### 4. **Hébergement Web (Version Web)**

Si vous voulez une version web accessible via navigateur :

#### Option A : Expo Web

```bash
# Build pour web
expo export:web

# Les fichiers seront dans le dossier web-build/
```

#### Option B : Vercel (Recommandé)

1. **Installer Vercel CLI** :
```bash
npm install -g vercel
```

2. **Déployer** :
```bash
expo export:web
cd web-build
vercel
```

3. **Configuration automatique** :
   - Vercel détecte automatiquement Expo
   - Déploiement automatique à chaque push

#### Option C : Netlify

1. **Installer Netlify CLI** :
```bash
npm install -g netlify-cli
```

2. **Déployer** :
```bash
expo export:web
cd web-build
netlify deploy --prod
```

---

### 5. **Backend/Base de Données**

**⚠️ IMPORTANT** : Actuellement, l'app utilise AsyncStorage (local). Pour la production, vous DEVEZ migrer vers une base de données distante.

#### Options recommandées :

1. **Firebase** (Recommandé)
   - Gratuit jusqu'à 50K utilisateurs
   - Facile à intégrer
   - Voir `STORAGE.md` pour la migration

2. **Supabase**
   - Open source
   - PostgreSQL
   - Gratuit jusqu'à 500MB

3. **Backend personnalisé**
   - Node.js + Express
   - MongoDB/PostgreSQL
   - Hébergement : Heroku, Railway, Render

---

## 🚀 Déploiement Rapide (Étapes Minimales)

### Pour Android (APK de test) :

```bash
# 1. Installer EAS CLI
npm install -g eas-cli

# 2. Se connecter
eas login

# 3. Configurer
eas build:configure

# 4. Créer le build
eas build --platform android --profile preview

# 5. Télécharger l'APK depuis le lien fourni
```

### Pour Web :

```bash
# 1. Exporter pour web
expo export:web

# 2. Déployer sur Vercel
cd web-build
vercel --prod
```

---

## 📋 Checklist Avant Déploiement

- [ ] Supprimer toutes les données de test
- [ ] Tester toutes les fonctionnalités
- [ ] Configurer les variables d'environnement
- [ ] Mettre à jour `app.json` avec les bonnes informations
- [ ] Créer des icônes et splash screens
- [ ] Configurer un backend/base de données
- [ ] Tester sur appareils réels
- [ ] Préparer les screenshots pour les stores
- [ ] Rédiger la description de l'app
- [ ] Configurer les permissions

---

## 🔧 Configuration de `app.json`

Avant de déployer, mettez à jour `app.json` :

```json
{
  "expo": {
    "name": "Activity App",
    "slug": "activity-app",
    "version": "1.0.0",
    "icon": "./assets/icon.png",  // Ajoutez votre icône
    "splash": {
      "image": "./assets/splash.png",  // Ajoutez votre splash screen
      "resizeMode": "contain",
      "backgroundColor": "#6200ee"
    },
    "ios": {
      "bundleIdentifier": "com.votredomaine.activityapp",
      "buildNumber": "1.0.0"
    },
    "android": {
      "package": "com.votredomaine.activityapp",
      "versionCode": 1
    }
  }
}
```

---

## 📦 Créer les Assets

### Icône de l'application :
- **Android** : 1024x1024px (PNG)
- **iOS** : 1024x1024px (PNG)
- Placez dans `./assets/icon.png`

### Splash Screen :
- **Taille** : 2048x2048px (PNG)
- Placez dans `./assets/splash.png`

---

## 🌐 URLs et Domaines

Pour la version web, vous obtiendrez une URL comme :
- Vercel : `votre-app.vercel.app`
- Netlify : `votre-app.netlify.app`

Vous pouvez configurer un domaine personnalisé dans les paramètres.

---

## 💰 Coûts Estimés

### Gratuit :
- Expo EAS : 30 builds/mois
- Vercel : Illimité (plan gratuit)
- Firebase : Jusqu'à 50K utilisateurs

### Payant :
- **Google Play** : $25 (paiement unique)
- **Apple App Store** : $99/an
- **EAS Build Plus** : $29/mois (si besoin)
- **Firebase** : À partir de $25/mois (si > 50K utilisateurs)

---

## 🆘 Support

- **Documentation Expo** : https://docs.expo.dev
- **EAS Build** : https://docs.expo.dev/build/introduction/
- **Expo Forums** : https://forums.expo.dev

---

## ⚠️ Notes Importantes

1. **Base de données** : Migrez vers Firebase/Supabase avant le déploiement
2. **Sécurité** : N'exposez jamais les clés API dans le code
3. **Tests** : Testez sur plusieurs appareils avant de publier
4. **Backup** : Sauvegardez votre code sur GitHub/GitLab
5. **Versioning** : Utilisez le versioning sémantique (1.0.0, 1.0.1, etc.)

---

## 🎯 Prochaines Étapes Recommandées

1. Migrer vers Firebase pour la base de données
2. Créer les assets (icônes, splash screens)
3. Tester sur appareils réels
4. Créer un build de test avec EAS
5. Publier sur les stores

Bon déploiement ! 🚀

