# 50:50

Ein einfacher Kartenspiel-Prototyp als Expo-/React-Native-App. Die Expo-Version liegt in `expo-app/` und ist für Expo Go vorbereitet.

## Spielprinzip

- Standardmäßig werden zwei Karten angezeigt: eine Gewinnkarte und eine Niete.
- Wer die Gewinnkarte wählt, erhält `Anzahl der Karten − 1` Punkte und kann die nächste Runde starten.
- Wer eine Niete wählt, behält den bisherigen Punktestand als Endstand; der Durchlauf endet.
- Die Kartenanzahl kann zwischen 2, 4, 8 und 16 gewechselt werden. Ein Wechsel startet eine neue Partie.
- Nach einer Auswahl werden alle Karten aufgedeckt.
- Der lokale Highscore wird mit AsyncStorage auf dem Gerät gespeichert.

| Karten | Gewinnchance | Punkte pro Gewinnkarte |
| --- | --- | --- |
| 2 | 50 % | 1 |
| 4 | 25 % | 3 |
| 8 | 12,5 % | 7 |
| 16 | 6,25 % | 15 |

## Mit Expo Go starten

Voraussetzungen: Node.js, die Expo-Go-App auf dem iPhone und ein Rechner, auf dem das Projekt lokal gestartet werden kann. Ein Mac ist für diesen Prototyp nicht erforderlich.

```sh
cd expo-app
npm install
npx expo start
```

Danach den QR-Code aus dem Terminal mit Expo Go beziehungsweise der iPhone-Kamera öffnen. Computer und iPhone müssen für die lokale Verbindung erreichbar sein. Das GitHub-Repository wird **nicht automatisch** mit Expo Go synchronisiert; der lokale Expo-Start stellt die Verbindung her.

## Tests und Prüfungen

```sh
cd expo-app
npm test
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
npx expo export --platform ios --output-dir dist
```

Aktuell verifiziert:

- `npm test`: 10 Tests bestanden.
- `npx @expo/agent-cli lint`: erfolgreich.
- `npx expo config --type public`: erfolgreich.
- `npx expo export --platform ios --output-dir dist`: iOS-Bundle mit 614 Modulen erfolgreich erstellt.
- `npx @expo/agent-cli typecheck`: nicht anwendbar, da dieses Projekt JavaScript statt TypeScript verwendet.
- Ein Lauf in Expo Go auf einem physischen iPhone steht noch aus.

Die reinen Spielregel-Tests laufen mit Node.js und benötigen kein iPhone. Der Export erzeugt nur lokale Build-Artefakte in `dist/`; er veröffentlicht nichts.

## Game Center, Werbung und App Store

- Game Center ist in dieser Expo-Go-Version nicht eingebaut und benötigt eine native Entwicklung mit entsprechenden Konten und Konfigurationen.
- Echte Werbebanner benötigen ein Werbenetzwerk wie AdMob, dessen SDK und eigene Anzeigen-IDs. Die Einnahmen kommen vom Werbenetzwerk, nicht automatisch vom App Store.
- Für einen eigenständigen App-Store-Build kann später Expo EAS mit Cloud-Build verwendet werden. Dafür werden ein Expo-Konto, ein Apple-Developer-Konto, Signierung und App-Store-Connect-Konfiguration benötigt.
- Vor einer Veröffentlichung müssen App-Icon, Bundle Identifier, Datenschutzangaben und gegebenenfalls App-Tracking-Transparenz ergänzt werden.

## Projektstruktur

- `expo-app/App.js`: Oberfläche, Auswahl der Karten und Highscore-Anzeige
- `expo-app/gameLogic.mjs`: reine Spielregeln und Rundenübergänge
- `expo-app/gameLogic.test.mjs`: automatisierte Tests der Spielregeln
- `expo-app/app.json`: Expo-Konfiguration
