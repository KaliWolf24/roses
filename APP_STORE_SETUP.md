# Ship Roses to the App Store without a Mac

The website stays at the repository root and can go on GitHub Pages with no build. The iOS app is built by GitHub Actions on Apple’s `macos-latest` runner. You create the Apple credentials in a browser, plus a certificate request from OpenSSL, and store them as GitHub Actions secrets. Then you press **Run workflow**.

Do this in the GitHub repository **KaliWolf24/roses**.

You need an [Apple Developer Program](https://developer.apple.com/programs/) membership. Enrollment is on the web. A Mac is not required for the steps below.

## What the workflow uses

| Secret | What it is |
| --- | --- |
| `APPLE_CERT_P12_BASE64` | Apple Distribution certificate and private key, `.p12`, base64 |
| `APPLE_CERT_PASSWORD` | Password for that `.p12` |
| `APPLE_PROVISIONING_PROFILE_BASE64` | App Store provisioning profile, `.mobileprovision`, base64 |
| `APPLE_TEAM_ID` | 10-character Team ID |
| `APP_BUNDLE_ID` | Bundle id, the same one as the profile. `com.rosesapp.roses` is a fine choice if it is free on your team |
| `ASC_KEY_ID` | App Store Connect API key id |
| `ASC_ISSUER_ID` | App Store Connect issuer id |
| `ASC_API_KEY_P8_BASE64` | The API key file `AuthKey_XXXX.p8`, base64 |

The workflow file is `.github/workflows/ios-app-store.yml`. It runs when you use **Run workflow**, and when you push a tag such as `v1.0.0`. The marketing version is the number you type, or the tag without the leading `v`. The build number is the GitHub Actions run number, so each upload is a new build.

## 1. Create the app in App Store Connect

1. Open [App Store Connect](https://appstoreconnect.apple.com) → Apps → New App.
2. Platform iOS, name Roses, language English. Choose the bundle id you will register in the next section. SKU can be `roses`.
3. User Access: you need a role that can upload builds (Account Holder, Admin, or App Manager).

You can fill screenshots, the description, and the age rating in the browser later. The upload only sends the binary. Processing into TestFlight often takes a while after the workflow finishes.

Privacy Policy URL: the GitHub Pages address of `privacy.html`, such as `https://kaliwolf24.github.io/roses/privacy.html`, after Pages is turned on. Support URL can be the site root. The app does not collect data off the device, so the App Privacy questionnaire is Data Not Collected.

## 2. Register the App ID

1. [Certificates, Identifiers & Profiles](https://developer.apple.com/account/resources) → Identifiers → plus → App IDs → App.
2. Description: Roses. Bundle ID: Explicit, the same value you will put in `APP_BUNDLE_ID`.
3. No extra capabilities are required. Camera and microphone are usage strings inside the app, not capabilities you switch on here.

Copy the Team ID from Membership details. It is 10 letters and numbers. That value is `APPLE_TEAM_ID`.

## 3. Create the App Store Connect API key

1. App Store Connect → Users and Access → Integrations → App Store Connect API.
2. Request access if Apple asks. Then generate a key with the **App Manager** role.
3. Download `AuthKey_<Key ID>.p8` once. Apple will not offer it again. Store it somewhere private.
4. Write down the **Key ID** and the **Issuer ID** at the top of that page.

Those become `ASC_KEY_ID`, `ASC_ISSUER_ID`, and `ASC_API_KEY_P8_BASE64`.

## 4. Make a distribution certificate with OpenSSL

This works on Linux, Windows with OpenSSL, or the terminal on a Mac. It does not need Keychain Access.

Pick a password you will also store as `APPLE_CERT_PASSWORD`. In the commands below it is `YOUR_PASSWORD`. Use your own.

```
openssl genrsa -out roses.key 2048
openssl req -new -key roses.key -out roses.csr -subj "/CN=Roses Distribution/O=Roses/C=US"
curl -fsSL -o AppleWWDRCAG3.cer https://www.apple.com/certificateauthority/AppleWWDRCAG3.cer
openssl x509 -inform DER -in AppleWWDRCAG3.cer -out AppleWWDRCAG3.pem
```

On the developer site: Certificates → plus → **Apple Distribution** → upload `roses.csr` → download `distribution.cer`.

```
openssl x509 -inform DER -in distribution.cer -out distribution.pem
openssl pkcs12 -export -out distribution.p12 -inkey roses.key -in distribution.pem -certfile AppleWWDRCAG3.pem -passout pass:YOUR_PASSWORD
```

Keep `roses.key` private. Anyone with the key and the certificate can sign as you. Do not commit the key, the `.p12`, or the `.p8`.

## 5. Make the App Store provisioning profile

1. Profiles → plus → **App Store Connect** (distribution, not development) → select the Roses App ID → select the Apple Distribution certificate you just made.
2. Name it `Roses App Store` and download the `.mobileprovision` file.

The profile’s application identifier must be `TEAMID.BUNDLEID`. The workflow stops if it does not match `APPLE_TEAM_ID` and `APP_BUNDLE_ID`.

## 6. Base64

From a shell that has the files:

```
base64 -w0 distribution.p12
base64 -w0 Roses_App_Store.mobileprovision
base64 -w0 AuthKey_XXXXXXXXXX.p8
```

`-w0` keeps the output on one line. On macOS, use `base64 < distribution.p12 | tr -d '\n'` instead. Windows PowerShell:

```
[Convert]::ToBase64String([IO.File]::ReadAllBytes("distribution.p12"))
```

Copy the whole string. A line break inside the GitHub secret is all right; the workflow decodes it either way.

## 7. Add the GitHub secrets

Open [https://github.com/KaliWolf24/roses/settings/secrets/actions](https://github.com/KaliWolf24/roses/settings/secrets/actions) → New repository secret. Add each name from the table with the matching value. `APPLE_CERT_PASSWORD`, `APPLE_TEAM_ID`, `APP_BUNDLE_ID`, `ASC_KEY_ID`, and `ASC_ISSUER_ID` are plain text. The other three are the base64 strings.

## 8. Run the workflow

1. On GitHub, open **KaliWolf24/roses** → Actions → **iOS App Store** → **Run workflow**.
2. Leave the marketing version at `1.0.0`, or type the version you want. Choose the branch that contains `.github/workflows/ios-app-store.yml`.
3. The runner installs XcodeGen, copies `index.html`, `styles.css`, `app.js`, and the rest of the web app into `ios/Resources/web/`, generates `Roses.xcodeproj`, imports the certificate into a temporary keychain, installs the profile, archives, exports a signed `.ipa`, and uploads it with the API key.

You can also push a tag `v1.0.0` to run the same job. The marketing version becomes `1.0.0`.

When the job is green, the `.ipa` is also saved as the Actions artifact **Roses-ipa** for 14 days. App Store Connect → TestFlight shows the build after Apple finishes processing. The first build for a new app can sit in processing for a while, and Apple may email about export compliance. The app sets `ITSAppUsesNonExemptEncryption` to false.

The signing files are deleted at the end of the job, including when a later step fails.

## What the native app does

Reviewers looking at Guideline 4.2 can see more than a web view:

- The web app is inside the app and opens with no network server. A loopback listener on `127.0.0.1` serves the bundled pages so the camera is allowed to start. It does not accept connections from other devices.
- Camera and microphone permission are requested only after Go Live. The usage strings are in `ios/Info.plist`.
- Share uses the system share sheet through `window.webkit.messageHandlers.rosesShare`.
- Rose reactions use `UIImpactFeedbackGenerator` through `window.webkit.messageHandlers.rosesHaptic`.
- The page is laid out with the iOS safe area.

`window.ROSES_IOS_APP` is set before the page scripts run. External tip and donation links stay hidden unless the person using the app turns on **Show external support links** in Edit profile. Leave that off for review unless you have the entitlement Apple requires for external purchase links. The website is unchanged and still shows X Money and donation links. Roses never charges inside the app.

A short note you can paste for App Review:

> Roses is an offline social app for short videos, clips, notes, boards, groups, and a live room on the device. The camera and microphone start only from Go Live. Share uses the system share sheet, and reactions use haptics. Content stays on the device. External payment links are hidden in this build.

## If a run fails

- **Missing GitHub secret.** The log names the secret. Add it and run again.
- **The .p12 did not contain an Apple Distribution identity.** The certificate was exported without `roses.key`. Repeat the OpenSSL `pkcs12` command so the private key is inside the `.p12`.
- **Profile does not match.** The profile was built for a different bundle id or team. Download a new App Store profile for this App ID.
- **No signing certificate matches.** The keychain has a development certificate. Create an **Apple Distribution** certificate, not Apple Development.
- **Export failed.** The log from `xcodebuild -exportArchive` is the one that matters. On an older Xcode, `app-store-connect` in the export options may need to be `app-store`. Current `macos-latest` runners accept `app-store-connect`.
- **Upload failed, archive succeeded.** Download the **Roses-ipa** artifact. Check that the API key role is App Manager, the `.p8` belongs to that Key ID, and an app record with the same bundle id already exists in App Store Connect. The workflow cannot create the app record for you.
- **Duplicate build.** Each run uses a new build number. If you reused an old ipa by hand, raise the version or run the workflow again.

## Pages and the app together

GitHub Pages serves the files at the repository root. The iOS job copies those same files into the app at build time. Editing `index.html`, `styles.css`, `app.js`, `clips.js`, `support.js`, or `privacy.html` updates both the site and the next App Store build. You do not keep a second copy of the site under `ios/` in git. `ios/copy-web.sh` does that copy, and the Xcode project runs it before each build.
