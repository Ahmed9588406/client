# MyVideoApp

A React Native app for browsing and playing YouTube videos.

## Feature

- Displays a list of YouTube videos with thumbnail and title
- Fetches video info from a Node.js backend
- Plays YouTube videos using `react-native-youtube-iframe`
- Navigation between video list and player screens



## Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/Ahmed/MyVideoApp.git
   cd MyVideoApp
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the Expo development server**

   ```bash
   npx expo start
   ```

4. **Run on your device**

   - Install [Expo Go](https://expo.dev/client) on your phone
   - Scan the QR code shown in the terminal

## Configuration

- Make sure to update the backend URL in your code (usually in `VideoListScreen.js`) to point to your running backend server.

## Dependencies

- [React Native](https://reactnative.dev/)
- [react-native-youtube-iframe](https://github.com/LucasStevens/react-native-youtube-iframe)
- [Expo](https://expo.dev/)

