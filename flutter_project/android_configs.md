# PhotoBill Pro — Android Production Ready APK Build Config

Follow these systematic steps to successfully compile your professional **PhotoBill Pro** Android APK using Flutter & Material 3.

## 1. Setup Environment
Ensure you have the Flutter SDK (>=3.0.0) and Java Development Kit (JDK 17) configured:
```bash
flutter doctor
```

## 2. Check Android Manifest Permissions
Ensure `/android/app/src/main/AndroidManifest.xml` has the necessary storage & internet permissions for PDF exports and shares:
```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.photobill.pro">
    
    <uses-permission android:name="android.permission.INTERNET"/>
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"/>
    
    <application
        android:label="PhotoBill Pro"
        android:name="${applicationName}"
        android:icon="@mipmap/ic_launcher">
        <!-- ... -->
    </application>
</manifest>
```

## 3. SQLite Proguard setup
If building with proguard enabled (default in release builder), append these lines to `android/app/proguard-rules.pro`:
```proguard
# Keep SQLite and connection APIs intact
-keep class jsqlite.** { *; }
-keep class DatabaseHelper { *; }
-dontwarn jsqlite.**
```

## 4. Build Release APK Command
Execute the compiler tool in your terminal:
```bash
# Clean previous state
flutter clean

# Retrieve dependencies
flutter pub get

# Compile splitting APK per architecture (arm64, v7a) to reduce file size
flutter build apk --split-per-abi
```
The production APKs will be exportable at:
`build/app/outputs/flutter-apk/app-release.apk`
