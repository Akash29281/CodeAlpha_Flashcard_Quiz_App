# CodeAlpha Flashcard Quiz App

An offline Android flashcard app for studying. Create question-and-answer cards, flip them to check your answers, and navigate through the deck. Cards are saved on the phone.

## Features
- Show or hide the answer with a card flip animation
- Previous and Next navigation, wrapping at both ends
- Add, edit and delete cards, with a confirmation before delete
- All cards list with search, that jumps to any card
- Cards persist between sessions (AsyncStorage)
- Dark mode that follows the system setting

## Screenshots
| Question | Answer | All cards | Dark mode |
|---|---|---|---|
| ![Study](screenshots/study.png) | ![Answer](screenshots/answer.png) | ![List](screenshots/list.png) | ![Dark](screenshots/dark.png) |

## Tech stack
- React Native with Expo
- React Navigation-free single-screen architecture with modals
- AsyncStorage for on-device storage
- Plus Jakarta Sans via `@expo-google-fonts`

## Run locally
```bash
npm install
npx expo start
```
Scan the QR code with the Expo Go app on Android.

## Download
Install the APK from the link in the Releases section (or build it yourself with `eas build -p android --profile preview`).

## Project structure
```
src/
├── components/   CardFormModal, CardListModal
├── data/         sample cards
├── screens/      StudyScreen
├── storage/      AsyncStorage helpers
└── theme.js      colours, fonts, dark mode hook
```

## Author
Akash

4. Commit and push, then merge

bash
git add .
git commit -m "docs: add README, screenshots and release config"
git push -u origin feature/release

Merge the pull request on GitHub. Then git checkout main and git pull