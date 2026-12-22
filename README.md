# 50:50

Ein nativer iPhone-Prototyp mit SwiftUI für iOS 16 oder neuer.

## Spielprinzip

- Standardmäßig werden zwei Karten angezeigt: eine Gewinnkarte und eine Niete.
- Wer die Gewinnkarte wählt, erhält `Anzahl der Karten − 1` Punkte und kann die nächste Runde starten.
- Wer eine Niete wählt, verliert keine bereits gesammelten Punkte; der Durchlauf endet aber.
- Die Kartenanzahl kann zwischen 2, 4, 8 und 16 gewechselt werden. Ein Wechsel startet eine neue Partie.
- Der lokale Highscore bleibt auf dem Gerät gespeichert.

| Karten | Gewinnchance | Punkte pro Gewinnkarte |
| --- | --- | --- |
| 2 | 50 % | 1 |
| 4 | 25 % | 3 |
| 8 | 12,5 % | 7 |
| 16 | 6,25 % | 15 |

## Projekt in Xcode öffnen

Voraussetzungen für den lokalen Build: ein Mac mit Xcode 15 oder neuer.

1. Repository klonen und `FiftyFifty.xcodeproj` in Xcode öffnen.
2. Das Target **FiftyFifty** auswählen und unter **Signing & Capabilities** dein Apple-Entwicklerteam auswählen.
3. Die Bundle Identifier `com.example.FiftyFifty` durch eine eigene Identifier ersetzen.
4. Ein iPhone oder einen iOS-Simulator auswählen und die App starten.

Ohne Mac kann der Build über einen Cloud-Mac oder eine macOS-CI-Umgebung erfolgen. In der aktuellen Entwicklungsumgebung wurde kein Xcode-Build ausgeführt.

## Game Center

Die Anbindung ist in `FiftyFifty/GameCenterManager.swift` vorbereitet. Der lokale Highscore funktioniert unabhängig davon.

1. In App Store Connect einen App-Datensatz mit deiner Bundle Identifier anlegen.
2. Game Center für die App und dein App-ID-Profil aktivieren.
3. Ein Leaderboard mit der ID `50_50_highscore` anlegen oder die Konstante `leaderboardID` im `GameCenterManager` anpassen.
4. Mit einem Sandbox-Tester auf einem echten Gerät anmelden und den Highscore testen.

Ohne diese Konfiguration bleibt die App spielbar; Game Center zeigt dann lediglich einen entsprechenden Status an.

## Werbebanner

Es ist bewusst noch kein Werbenetzwerk eingebunden. Für echte Banner werden ein Werbenetzwerk-Konto, dessen SDK und deine Anzeigen-IDs benötigt. Die Einnahmen kommen vom Werbenetzwerk, nicht automatisch vom App Store. Vor der Veröffentlichung müssen Datenschutzangaben und gegebenenfalls die App-Tracking-Transparenz ergänzt werden.

## Tests

`FiftyFiftyTests/GameStateTests.swift` prüft Kartenanzahl, Gewinnkarte, Punkte, Nietenende und den Rundenwechsel. In Xcode mit **Product > Test** ausführen.
