# Hamstash

Hamstash is a free mobile expense and allowance tracker built with Expo and React Native. It stores account data in Supabase and is designed around Philippine pesos (PHP).

## Features

- Username and password sign-up, login, and logout (an email is kept for password recovery)
- Record and manage expenses and income
- Default and custom transaction categories
- Allowance balance, remaining days, and spending progress
- Recent transactions and date-grouped history
- Offline reading of the last loaded allowance, categories, and history
- Android app with a branded icon and splash screen

## Screenshots

Screenshots are not included yet. Capture them from the tested Android release APK before publishing the first GitHub release so they show the actual app.

## Download

Download the app from the [GitHub Releases page](https://github.com/marcoasegurado/Hamstash/releases/latest), or go straight to the APK:

**[hamstash-1.0.0.apk](https://github.com/marcoasegurado/Hamstash/releases/download/v1.0.0/hamstash-1.0.0.apk)** (Android, ~108 MB)

1. Open the link on your Android phone and download the file.
2. Tap it and allow "Install unknown apps" for your browser when Android asks.
3. Sign up with an email and password, then set your allowance in Settings.

Android may warn that the app was not scanned by Play Protect because it is installed outside the Play Store. That is expected for a sideloaded APK.

## Set up for development

### Requirements

- Node.js and npm
- A Supabase project
- Expo Go for testing on an Android phone

### Configure Supabase

1. Run every file in [`supabase/migrations/`](./supabase/migrations) in the Supabase SQL Editor, oldest first (`20261130000000_init.sql`, then `20261203000000_profiles.sql`).
2. Copy `.env.example` to `.env`.
3. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env` using the project's public URL and anon/publishable key.

The `.env` file is ignored by Git. Never put a Supabase `service_role` key in the app or repository.

### Run the app

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on Android. To type-check the project:

```bash
npx tsc --noEmit
```

## Build an Android APK

The EAS `preview` profile is configured to create an installable APK. An Expo account and available EAS Build quota are required.

1. Log in and link this project to your Expo account once:

   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init
   ```

2. Add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the Expo project's `preview` environment variables.
3. Start the APK build:

   ```bash
   npx eas-cli@latest build --platform android --profile preview
   ```

4. Install and test the downloaded APK on Android. Then attach that tested APK to a new GitHub Release.
