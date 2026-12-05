# IBIZA DJ: iOS + Android app shell

The native app for **IBIZA DJ** (https://ibizadj.app). It is a Capacitor 8 project: a real Xcode project (and an Android Studio project) that loads the live IBIZA web app and adds native features on top.

## How IBIZA is built (read this first)
- IBIZA is a web app (PWA) hosted on Vercel. Its code is deployed straight to Vercel; there is no separate web-app repo to build. **You don't need the web code to ship the iPhone app.**
- This repo is the native shell. It opens `https://ibizadj.app` inside the app and adds what a browser can't do: background audio, lock-screen controls, Taptic haptics, home-screen quick actions, native share sheet, offline screen, in-app account deletion and the rate-the-app prompt.
- Every web update to ibizadj.app shows up in the app right away, with no new App Store build. Only native changes (this repo) need a new build.

## Build it on a Mac (about 10 minutes)
Needs: Xcode 16+ (Xcode 26 recommended), Node 20+, an Apple Developer account.

```bash
npm install
npx cap sync ios
npx cap open ios        # opens ios/App/App.xcodeproj
```
In Xcode:
1. Select the **App** target > **Signing & Capabilities** > pick your **Team**. Keep "Automatically manage signing" on.
2. Bundle ID is `app.ibizadj.dj`. Change it if that ID is taken, and use the same ID in App Store Connect.
3. Check **Background Modes > Audio, AirPlay, and Picture in Picture** is on (already set in Info.plist; Xcode shows it under Capabilities).
4. Run on a real iPhone first: start a DJ, lock the phone, music should keep playing with the song on the lock screen.
5. **Product > Archive**, then **Distribute App > App Store Connect > Upload**.
6. In App Store Connect create the app (same bundle ID), paste the listing from `store/STORE-LISTING.md`, upload the screenshots from `store/screenshots/`, pick the build, submit.

Version and build number: App target > General (`MARKETING_VERSION` 1.0, `CURRENT_PROJECT_VERSION` 1). Bump the build number for every upload.

## What's native (and why: App Store rule 4.2)
| Feature | Where |
|---|---|
| Background playback (DJ keeps mixing when the screen locks) | `UIBackgroundModes: audio`, `AVAudioSession .playback` in `AppDelegate.swift` / `SceneDelegate.swift` |
| Lock screen + Control Center Now Playing (title, artist, cover art, play/pause, next) | Media Session from the page + `MPRemoteCommandCenter` in `SceneDelegate.swift` |
| Taptic haptics on decks, crossfader, platters and every song change | Capacitor Haptics, wired in the injected layer |
| Home-screen quick actions: Start the DJ, Viral hits, Blend Studio, Search | `UIApplicationShortcutItems` in Info.plist |
| Native share sheet | Capacitor Share |
| Branded offline screen that reconnects by itself | `www/offline.html` (`server.errorPath`) |
| In-app **Delete account** (App Store rule 5.1.1(v)) | added under the account menu next to Sign out |
| Rate-the-app prompt (5th, 25th, 80th launch) | `AppStore.requestReview` |
| Privacy manifest | `ios/App/App/PrivacyInfo.xcprivacy` |

The page layer lives in `ios/App/App/SceneDelegate.swift` (`IbizaNativeJS.source`). It only runs on ibizadj.app pages. It also:
- shows **email sign-in only** (Google blocks sign-in inside embedded web views, and with no third-party login App Store rule 4.8 / Sign in with Apple doesn't apply),
- hides "Get the app", Chrome extension and other-store links inside the app (App Store rule 2.3.10).

## Android
`npx cap sync android && npx cap open android` opens Android Studio. Set the app icon and signing key there, build an App Bundle (.aab), upload to Google Play.

## Updating
- Web changes: deploy ibizadj.app as usual. Nothing to do here.
- Native changes: edit, `npx cap sync`, archive, upload a new build.
