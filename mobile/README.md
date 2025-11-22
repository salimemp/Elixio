# Elixio Mobile App

React Native mobile application for iOS and Android platforms, enabling creators and buyers to access the Elixio marketplace on the go.

## Features

### For Creators
- **Dashboard** - View sales, revenue, and analytics in real-time
- **Product Management** - Create, edit, and manage digital products
- **Earnings** - Track commissions, referrals, and payouts
- **Notifications** - Receive alerts for sales, referrals, and account updates
- **Team Management** - Collaborate with team members and manage revenue splits

### For Buyers
- **Product Discovery** - Browse and search digital products
- **Personalized Recommendations** - AI-powered product suggestions
- **Purchase History** - View and download purchased items
- **Wishlist** - Save products for later
- **Reviews** - Read and write product reviews

## Project Structure

```
mobile/
├── app/                          # Expo app configuration
├── src/
│   ├── screens/                 # Screen components
│   │   ├── auth/               # Authentication screens
│   │   ├── creator/            # Creator-specific screens
│   │   ├── buyer/              # Buyer-specific screens
│   │   └── common/             # Shared screens
│   ├── components/             # Reusable components
│   ├── hooks/                  # Custom React hooks
│   ├── services/               # API and service integrations
│   ├── navigation/             # Navigation configuration
│   ├── contexts/               # React contexts
│   ├── utils/                  # Utility functions
│   └── App.tsx                 # Root component
├── app.json                    # Expo configuration
├── package.json                # Dependencies
└── tsconfig.json               # TypeScript configuration
```

## Setup Instructions

### Prerequisites
- Node.js 16+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator

### Installation

```bash
# Install dependencies
npm install

# Start development server
expo start

# Run on iOS
expo run:ios

# Run on Android
expo run:android
```

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **State Management**: React Context + Zustand
- **Navigation**: React Navigation
- **UI Components**: React Native Paper + Custom components
- **HTTP Client**: Axios with interceptors
- **Authentication**: JWT with secure storage
- **Analytics**: Segment or Mixpanel

## API Integration

The mobile app connects to the Elixio backend API at `https://api.elixio.io`. All requests include JWT authentication tokens stored securely in the device keychain.

### Key Endpoints
- `POST /api/auth/login` - User authentication
- `GET /api/products` - Product listing
- `GET /api/creator/dashboard` - Creator analytics
- `POST /api/purchases` - Create purchase
- `GET /api/downloads/:fileId` - Download purchased product

## Authentication Flow

1. User enters credentials on login screen
2. App sends credentials to backend
3. Backend returns JWT token
4. Token stored in secure device storage (Keychain/Keystore)
5. Token included in all subsequent API requests
6. Token refreshed automatically before expiration

## State Management

The app uses React Context for global state (auth, user) and Zustand for feature-specific state (products, cart, etc.).

### Global Context
- `AuthContext` - Authentication state and methods
- `UserContext` - Current user profile and preferences

### Zustand Stores
- `productStore` - Product catalog and search
- `cartStore` - Shopping cart management
- `creatorStore` - Creator dashboard data

## Performance Optimization

- Image caching with `react-native-fast-image`
- List virtualization with `FlatList`
- Code splitting with lazy loading
- Bundle size optimization with tree-shaking
- Network request batching and debouncing

## Testing

```bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Generate coverage report
npm run test:coverage
```

## Deployment

### iOS
```bash
# Build for App Store
eas build --platform ios --auto-submit

# Or build locally
expo build:ios
```

### Android
```bash
# Build for Google Play
eas build --platform android --auto-submit

# Or build locally
expo build:android
```

## Troubleshooting

### Common Issues

**Issue**: App crashes on startup
- **Solution**: Clear cache and reinstall dependencies
  ```bash
  expo prebuild --clean
  npm install
  ```

**Issue**: API connection errors
- **Solution**: Check API endpoint configuration in `.env`
  ```bash
  REACT_APP_API_URL=https://api.elixio.io
  ```

**Issue**: Authentication token expired
- **Solution**: App automatically refreshes tokens. If issue persists, log out and log back in.

## Contributing

1. Create a feature branch
2. Make your changes
3. Write tests for new features
4. Submit a pull request

## License

Proprietary - Elixio Platform
