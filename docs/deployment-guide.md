# Deployment Guide

## Overview

This guide covers the deployment process for both iOS and Android platforms, including environment setup, build processes, app store submissions, and release management.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [iOS Deployment](#ios-deployment)
4. [Android Deployment](#android-deployment)
5. [Version Management](#version-management)
6. [CI/CD Pipeline](#cicd-pipeline)
7. [Release Checklist](#release-checklist)
8. [Rollback Procedures](#rollback-procedures)
9. [Monitoring & Analytics](#monitoring--analytics)
10. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Development Tools

**Required**:
- Node.js 20+ ([nodejs.org](https://nodejs.org))
- npm or Yarn
- Git
- Xcode 15+ (macOS only, for iOS)
- Android Studio (for Android)
- CocoaPods (for iOS dependencies)

**Optional**:
- Fastlane (deployment automation)
- VS Code or preferred IDE
- React Native Debugger

### Accounts & Credentials

**iOS**:
- Apple Developer Account ($99/year)
- App Store Connect access
- Distribution certificates
- Provisioning profiles

**Android**:
- Google Play Developer Account ($25 one-time)
- Play Console access
- Signing keystore
- Service account for CI/CD

---

## Environment Setup

### Environment Variables

```bash
# config/env/.env.ios.production
APP_NAME=MyApp
APP_VERSION=1.0.0
BUILD_NUMBER=1
BUNDLE_ID=com.company.myapp

API_BASE_URL=https://api.production.com
API_TIMEOUT=30000

SENTRY_DSN=https://...@sentry.io/...
ANALYTICS_KEY=...

# iOS specific
IOS_APP_ID=...
APPLE_TEAM_ID=...

# config/env/.env.android.production
APP_NAME=MyApp
APP_VERSION=1.0.0
VERSION_CODE=1
PACKAGE_NAME=com.company.myapp

API_BASE_URL=https://api.production.com
API_TIMEOUT=30000

SENTRY_DSN=https://...@sentry.io/...
ANALYTICS_KEY=...

# Android specific
ANDROID_KEYSTORE_PASSWORD=...
ANDROID_KEY_ALIAS=...
ANDROID_KEY_PASSWORD=...
```

### Loading Environment Variables

```typescript
// config/env/index.ts
import Config from 'react-native-config';

export const ENV = {
  // App
  APP_NAME: Config.APP_NAME,
  APP_VERSION: Config.APP_VERSION,
  BUNDLE_ID: Platform.select({
    ios: Config.BUNDLE_ID,
    android: Config.PACKAGE_NAME,
  }),

  // API
  API_BASE_URL: Config.API_BASE_URL,
  API_TIMEOUT: parseInt(Config.API_TIMEOUT || '30000', 10),

  // Services
  SENTRY_DSN: Config.SENTRY_DSN,
  ANALYTICS_KEY: Config.ANALYTICS_KEY,

  // Environment
  IS_PRODUCTION: Config.ENV === 'production',
  IS_STAGING: Config.ENV === 'staging',
  IS_DEV: __DEV__,
};
```

---

## iOS Deployment

### 1. Initial Setup

#### Create App ID

1. Go to [Apple Developer Portal](https://developer.apple.com)
2. Navigate to Certificates, IDs & Profiles
3. Create new App ID
   - Name: MyApp
   - Bundle ID: com.company.myapp
   - Capabilities: Push Notifications, Associated Domains, etc.

#### Create Distribution Certificate

```bash
# Generate certificate signing request (CSR)
# Keychain Access > Certificate Assistant > Request Certificate from CA

# Upload CSR to Apple Developer Portal
# Download and install the distribution certificate
```

#### Create Provisioning Profile

1. Apple Developer Portal > Profiles
2. Create new Distribution Profile
3. Select App ID
4. Select Distribution Certificate
5. Download and install profile

### 2. Configure Xcode Project

```ruby
# ios/Podfile
platform :ios, '15.0'
require_relative '../node_modules/react-native/scripts/react_native_pods'
require_relative '../node_modules/@react-native-community/cli-platform-ios/native_modules'

target 'MyApp' do
  config = use_native_modules!
  use_react_native!(
    :path => config[:reactNativePath],
    :hermes_enabled => true
  )

  # Pods for MyApp
  pod 'RNVectorIcons', :path => '../node_modules/react-native-vector-icons'

  target 'MyAppTests' do
    inherit! :complete
  end

  post_install do |installer|
    react_native_post_install(installer)
  end
end
```

#### Update Info.plist

```xml
<!-- ios/MyApp/Info.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDisplayName</key>
    <string>$(APP_NAME)</string>
    <key>CFBundleIdentifier</key>
    <string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
    <key>CFBundleVersion</key>
    <string>$(BUILD_NUMBER)</string>
    <key>CFBundleShortVersionString</key>
    <string>$(APP_VERSION)</string>

    <!-- Privacy Permissions -->
    <key>NSCameraUsageDescription</key>
    <string>We need access to your camera to take photos</string>
    <key>NSPhotoLibraryUsageDescription</key>
    <string>We need access to your photos</string>

    <!-- App Transport Security -->
    <key>NSAppTransportSecurity</key>
    <dict>
        <key>NSAllowsArbitraryLoads</key>
        <false/>
    </dict>
</dict>
</plist>
```

### 3. Build for Release

#### Manual Build

```bash
# Install dependencies
cd ios
pod install

# Build archive
xcodebuild -workspace MyApp.xcworkspace \
           -scheme MyApp \
           -configuration Release \
           -archivePath build/MyApp.xcarchive \
           archive

# Export IPA
xcodebuild -exportArchive \
           -archivePath build/MyApp.xcarchive \
           -exportPath build \
           -exportOptionsPlist ExportOptions.plist
```

#### Using Fastlane

```ruby
# ios/fastlane/Fastfile
default_platform(:ios)

platform :ios do
  desc "Build and upload to TestFlight"
  lane :beta do
    # Increment build number
    increment_build_number(xcodeproj: "MyApp.xcodeproj")

    # Build app
    build_app(
      workspace: "MyApp.xcworkspace",
      scheme: "MyApp",
      export_method: "app-store"
    )

    # Upload to TestFlight
    upload_to_testflight(
      skip_waiting_for_build_processing: true
    )
  end

  desc "Build and submit to App Store"
  lane :release do
    # Increment version
    increment_version_number(xcodeproj: "MyApp.xcodeproj")
    increment_build_number(xcodeproj: "MyApp.xcodeproj")

    # Build app
    build_app(
      workspace: "MyApp.xcworkspace",
      scheme: "MyApp",
      export_method: "app-store"
    )

    # Upload to App Store
    upload_to_app_store(
      submit_for_review: true,
      automatic_release: false,
      force: true
    )
  end
end
```

### 4. TestFlight Distribution

```bash
# Build and upload to TestFlight
cd ios
fastlane beta

# Or using npm script
npm run ios:beta
```

**TestFlight Process**:
1. Build uploaded to App Store Connect
2. Processing (15-30 minutes)
3. Available to internal testers immediately
4. External testers after App Store review (24-48 hours)

### 5. App Store Submission

#### Prepare App Store Connect

1. Log in to [App Store Connect](https://appstoreconnect.apple.com)
2. Create new app
   - Platform: iOS
   - Name: MyApp
   - Bundle ID: com.company.myapp
   - SKU: unique identifier
3. Fill in app information
   - Description
   - Keywords
   - Support URL
   - Marketing URL
4. Upload screenshots (required sizes)
   - 6.7" (iPhone 15 Pro Max): 1290 x 2796
   - 6.5" (iPhone 11 Pro Max): 1242 x 2688
   - 5.5" (iPhone 8 Plus): 1242 x 2208
5. Set pricing and availability
6. Complete App Review Information

#### Submit for Review

```bash
# Build and submit
cd ios
fastlane release

# Or using npm script
npm run ios:release
```

#### App Store Review Checklist

- [ ] App metadata complete (name, description, keywords)
- [ ] Screenshots for all required device sizes
- [ ] App icon (1024x1024)
- [ ] Privacy policy URL
- [ ] Support URL
- [ ] App Review Information (contact, demo account)
- [ ] Export compliance documentation
- [ ] App Store review guidelines compliance
- [ ] Test build thoroughly
- [ ] All features functional

**Review Timeline**: 24-48 hours typically

---

## Android Deployment

### 1. Initial Setup

#### Generate Signing Key

```bash
# Generate release keystore
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore my-app-release.keystore \
  -alias my-app-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000

# Store keystore securely (not in git)
mv my-app-release.keystore android/app/
```

#### Configure Gradle

```groovy
// android/app/build.gradle
android {
    compileSdkVersion 34
    buildToolsVersion "34.0.0"

    defaultConfig {
        applicationId "com.company.myapp"
        minSdkVersion 23
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
    }

    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
        release {
            if (project.hasProperty('MYAPP_RELEASE_STORE_FILE')) {
                storeFile file(MYAPP_RELEASE_STORE_FILE)
                storePassword MYAPP_RELEASE_STORE_PASSWORD
                keyAlias MYAPP_RELEASE_KEY_ALIAS
                keyPassword MYAPP_RELEASE_KEY_PASSWORD
            }
        }
    }

    buildTypes {
        debug {
            debuggable true
        }
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
            signingConfig signingConfigs.release
        }
    }
}
```

#### Keystore Credentials

```properties
# android/gradle.properties (gitignored)
MYAPP_RELEASE_STORE_FILE=my-app-release.keystore
MYAPP_RELEASE_KEY_ALIAS=my-app-key
MYAPP_RELEASE_STORE_PASSWORD=*****
MYAPP_RELEASE_KEY_PASSWORD=*****
```

### 2. Configure AndroidManifest.xml

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.company.myapp">

    <!-- Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />

    <application
        android:name=".MainApplication"
        android:label="@string/app_name"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:allowBackup="false"
        android:theme="@style/AppTheme"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:label="@string/app_name"
            android:configChanges="keyboard|keyboardHidden|orientation|screenSize|uiMode"
            android:launchMode="singleTask"
            android:windowSoftInputMode="adjustResize"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

### 3. Build for Release

#### Manual Build

```bash
# Build release APK
cd android
./gradlew assembleRelease

# Output: android/app/build/outputs/apk/release/app-release.apk

# Build release AAB (recommended for Play Store)
./gradlew bundleRelease

# Output: android/app/build/outputs/bundle/release/app-release.aab
```

#### Using Fastlane

```ruby
# android/fastlane/Fastfile
default_platform(:android)

platform :android do
  desc "Build and upload to internal testing"
  lane :beta do
    # Increment version code
    increment_version_code(
      gradle_file_path: "app/build.gradle"
    )

    # Build AAB
    gradle(
      task: "bundle",
      build_type: "Release"
    )

    # Upload to Play Console
    upload_to_play_store(
      track: 'internal',
      aab: 'app/build/outputs/bundle/release/app-release.aab'
    )
  end

  desc "Deploy to production"
  lane :release do
    # Increment version
    increment_version_name(
      gradle_file_path: "app/build.gradle"
    )
    increment_version_code(
      gradle_file_path: "app/build.gradle"
    )

    # Build AAB
    gradle(
      task: "bundle",
      build_type: "Release"
    )

    # Upload to Play Console
    upload_to_play_store(
      track: 'production',
      aab: 'app/build/outputs/bundle/release/app-release.aab',
      skip_upload_metadata: false,
      skip_upload_images: false,
      skip_upload_screenshots: false
    )
  end
end
```

### 4. Play Console Setup

1. Log in to [Google Play Console](https://play.google.com/console)
2. Create new app
   - App name: MyApp
   - Default language: English (US)
   - App or game: App
   - Free or paid: Free
3. Complete Store Listing
   - Short description (80 chars)
   - Full description (4000 chars)
   - App icon (512x512)
   - Feature graphic (1024x500)
   - Screenshots (min 2, max 8 per device type)
4. Content Rating
   - Complete questionnaire
   - Submit for rating
5. App content
   - Privacy policy URL
   - Ads (yes/no)
   - Target audience
6. Pricing & distribution
   - Countries
   - Pricing (free/paid)

### 5. Release Tracks

**Internal Testing**:
- Up to 100 testers
- No review required
- Instant availability

**Closed Testing** (Alpha/Beta):
- Up to 100,000 testers (email list or Google Groups)
- No review required
- Instant availability

**Open Testing**:
- Public beta
- App Store review required
- 1-3 days review time

**Production**:
- Full release to all users
- App Store review required
- 1-3 days review time
- Staged rollout recommended

### 6. Submit for Review

```bash
# Build and upload to internal testing
cd android
fastlane beta

# Build and submit to production
fastlane release
```

#### Play Store Review Checklist

- [ ] Store listing complete (title, description, screenshots)
- [ ] App icon and feature graphic
- [ ] Privacy policy URL
- [ ] Content rating obtained
- [ ] Target audience specified
- [ ] Ad disclosure (if applicable)
- [ ] Test build on multiple devices
- [ ] All features functional
- [ ] Google Play policies compliance

**Review Timeline**: 1-3 days typically

---

## Version Management

### Semantic Versioning

Format: `MAJOR.MINOR.PATCH`

**MAJOR**: Breaking changes
**MINOR**: New features (backwards compatible)
**PATCH**: Bug fixes

Examples:
- `1.0.0` - Initial release
- `1.1.0` - New features
- `1.1.1` - Bug fixes
- `2.0.0` - Breaking changes

### iOS Versioning

```ruby
# Fastfile
lane :bump_patch do
  increment_version_number(
    bump_type: "patch",
    xcodeproj: "MyApp.xcodeproj"
  )
  increment_build_number(xcodeproj: "MyApp.xcodeproj")
end

lane :bump_minor do
  increment_version_number(
    bump_type: "minor",
    xcodeproj: "MyApp.xcodeproj"
  )
  increment_build_number(xcodeproj: "MyApp.xcodeproj")
end

lane :bump_major do
  increment_version_number(
    bump_type: "major",
    xcodeproj: "MyApp.xcodeproj"
  )
  increment_build_number(xcodeproj: "MyApp.xcodeproj")
end
```

### Android Versioning

```groovy
// android/app/build.gradle
def versionMajor = 1
def versionMinor = 0
def versionPatch = 0

android {
    defaultConfig {
        versionCode versionMajor * 10000 + versionMinor * 100 + versionPatch
        versionName "${versionMajor}.${versionMinor}.${versionPatch}"
    }
}
```

### Version Script

```bash
#!/bin/bash
# scripts/bump-version.sh

TYPE=$1 # major, minor, patch

if [ -z "$TYPE" ]; then
  echo "Usage: ./bump-version.sh [major|minor|patch]"
  exit 1
fi

# Update package.json
npm version $TYPE --no-git-tag-version

# Get new version
NEW_VERSION=$(node -p "require('./package.json').version")

# Update iOS
cd ios
fastlane bump_$TYPE

# Update Android
cd ../android
# Update build.gradle version

# Commit changes
git add .
git commit -m "chore: bump version to $NEW_VERSION"
git tag "v$NEW_VERSION"

echo "Version bumped to $NEW_VERSION"
```

---

## CI/CD Pipeline

### GitHub Actions - iOS

```yaml
# .github/workflows/ios-deploy.yml
name: iOS Deployment

on:
  push:
    tags:
      - 'ios-v*'

jobs:
  deploy:
    runs-on: macos-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true
          working-directory: ios

      - name: Install CocoaPods
        run: cd ios && pod install

      - name: Setup iOS certificates
        uses: apple-actions/import-codesign-certs@v2
        with:
          p12-file-base64: ${{ secrets.IOS_DIST_CERT }}
          p12-password: ${{ secrets.IOS_DIST_CERT_PASSWORD }}

      - name: Setup provisioning profile
        run: |
          mkdir -p ~/Library/MobileDevice/Provisioning\ Profiles
          echo "${{ secrets.IOS_PROVISIONING_PROFILE }}" | base64 --decode > ~/Library/MobileDevice/Provisioning\ Profiles/profile.mobileprovision

      - name: Build and deploy to TestFlight
        env:
          FASTLANE_USER: ${{ secrets.APPLE_ID }}
          FASTLANE_PASSWORD: ${{ secrets.APPLE_PASSWORD }}
          FASTLANE_APPLE_APPLICATION_SPECIFIC_PASSWORD: ${{ secrets.APPLE_APP_PASSWORD }}
        run: cd ios && fastlane beta
```

### GitHub Actions - Android

```yaml
# .github/workflows/android-deploy.yml
name: Android Deployment

on:
  push:
    tags:
      - 'android-v*'

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Setup JDK
        uses: actions/setup-java@v3
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Install dependencies
        run: npm ci

      - name: Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true
          working-directory: android

      - name: Decode keystore
        run: |
          echo "${{ secrets.ANDROID_KEYSTORE }}" | base64 --decode > android/app/my-app-release.keystore

      - name: Build and deploy to Play Store
        env:
          MYAPP_RELEASE_STORE_FILE: my-app-release.keystore
          MYAPP_RELEASE_KEY_ALIAS: ${{ secrets.ANDROID_KEY_ALIAS }}
          MYAPP_RELEASE_STORE_PASSWORD: ${{ secrets.ANDROID_STORE_PASSWORD }}
          MYAPP_RELEASE_KEY_PASSWORD: ${{ secrets.ANDROID_KEY_PASSWORD }}
          PLAY_STORE_JSON_KEY: ${{ secrets.PLAY_STORE_JSON_KEY }}
        run: cd android && fastlane beta
```

---

## Release Checklist

### Pre-Release

- [ ] All features implemented and tested
- [ ] All tests passing (unit, integration, E2E)
- [ ] Code review completed
- [ ] Version number bumped
- [ ] Changelog updated
- [ ] Environment variables verified
- [ ] API endpoints configured correctly
- [ ] Analytics/monitoring integrated
- [ ] Crash reporting configured
- [ ] Performance benchmarks met
- [ ] Accessibility audit passed
- [ ] Security audit completed

### iOS-Specific

- [ ] Build runs on physical iOS device
- [ ] All capabilities configured in App ID
- [ ] Certificates and profiles valid
- [ ] Screenshots prepared (all sizes)
- [ ] App icon finalized (1024x1024)
- [ ] Privacy manifest updated
- [ ] App Store metadata complete
- [ ] TestFlight beta testing completed
- [ ] App Store review guidelines reviewed

### Android-Specific

- [ ] Build runs on physical Android device
- [ ] Tested on multiple Android versions (min API 23+)
- [ ] Tested on multiple device sizes
- [ ] Keystore backed up securely
- [ ] ProGuard rules configured
- [ ] Screenshots prepared
- [ ] App icon finalized (512x512)
- [ ] Feature graphic created (1024x500)
- [ ] Play Store metadata complete
- [ ] Content rating obtained
- [ ] Internal testing completed

### Post-Release

- [ ] Monitor crash reports
- [ ] Monitor analytics
- [ ] Check user reviews
- [ ] Monitor performance metrics
- [ ] Respond to user feedback
- [ ] Plan hotfix if needed
- [ ] Update documentation
- [ ] Announce release

---

## Rollback Procedures

### iOS Rollback

**Option 1: Remove from Sale**
1. App Store Connect > My Apps > [App]
2. Pricing and Availability
3. Remove from sale
4. Fix issues
5. Re-submit

**Option 2: Expedited Review**
1. Fix critical bug
2. Submit new build
3. Request expedited review (critical bug fix)
4. Typically approved within hours

**TestFlight Rollback**:
- Cannot remove builds from TestFlight
- Upload new build with fixes
- Update tester groups to new build

### Android Rollback

**Option 1: Halt Rollout**
1. Play Console > Release > Production
2. Click "Halt rollout"
3. Fix issues
4. Resume rollout or create new release

**Option 2: Create New Release**
1. Prepare fixed build
2. Increment version code
3. Upload to production
4. Full rollout

**Staged Rollout**:
- Start with 10% rollout
- Monitor for 24-48 hours
- Increase to 50%, 100%
- Halt if issues detected

---

## Monitoring & Analytics

### Crash Reporting (Sentry)

```typescript
// src/shared/services/monitoring/crashReporting.ts
import * as Sentry from '@sentry/react-native';
import { ENV } from '@config/env';

export function initializeSentry(): void {
  Sentry.init({
    dsn: ENV.SENTRY_DSN,
    environment: ENV.IS_PRODUCTION ? 'production' : 'staging',
    enableAutoSessionTracking: true,
    tracesSampleRate: ENV.IS_PRODUCTION ? 0.2 : 1.0,
    beforeSend(event) {
      // Filter out development errors
      if (__DEV__) return null;
      return event;
    },
  });
}

export const crashReporting = {
  captureException: Sentry.captureException,
  captureMessage: Sentry.captureMessage,
  setUser: Sentry.setUser,
  addBreadcrumb: Sentry.addBreadcrumb,
};
```

### Analytics (Firebase)

```typescript
// src/shared/services/analytics/analyticsService.ts
import analytics from '@react-native-firebase/analytics';

export const analyticsService = {
  async logEvent(name: string, params?: object): Promise<void> {
    await analytics().logEvent(name, params);
  },

  async setUserId(userId: string): Promise<void> {
    await analytics().setUserId(userId);
  },

  async setUserProperty(name: string, value: string): Promise<void> {
    await analytics().setUserProperty(name, value);
  },

  async logScreenView(screenName: string): Promise<void> {
    await analytics().logScreenView({
      screen_name: screenName,
      screen_class: screenName,
    });
  },
};
```

### Key Metrics to Monitor

**Technical Metrics**:
- Crash-free rate (target: >99.5%)
- App launch time
- Screen load time
- API response time
- Memory usage
- Battery consumption

**Business Metrics**:
- Daily Active Users (DAU)
- Monthly Active Users (MAU)
- User retention (D1, D7, D30)
- Session duration
- Feature adoption
- Conversion rates

**User Feedback**:
- App Store rating
- Play Store rating
- Support tickets
- User reviews

---

## Troubleshooting

### Common iOS Issues

**Build fails with "No profiles for com.company.myapp"**
```bash
# Solution: Refresh provisioning profiles
cd ios
fastlane match development --readonly
fastlane match appstore --readonly
```

**"Could not find module 'React' for architecture"**
```bash
# Solution: Clean and rebuild
cd ios
rm -rf Pods
pod install
xcodebuild clean
```

**TestFlight processing stuck**
- Wait 30-60 minutes
- Check App Store Connect for errors
- Ensure build doesn't contain invalid assets

### Common Android Issues

**Build fails with "Execution failed for task :app:mergeReleaseResources"**
```bash
# Solution: Clean build
cd android
./gradlew clean
./gradlew bundleRelease
```

**"Failed to install the app. The application could not be installed: INSTALL_FAILED_UPDATE_INCOMPATIBLE"**
```bash
# Solution: Uninstall existing app
adb uninstall com.company.myapp
```

**ProGuard removes required classes**
```proguard
# android/app/proguard-rules.pro
-keep class com.company.myapp.** { *; }
-keep class com.facebook.react.** { *; }
```

---

**Last Updated**: 2025-11-22
**Version**: 1.0.0
**Maintained By**: DevOps & Engineering Teams
