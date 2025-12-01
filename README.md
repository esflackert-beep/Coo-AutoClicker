<div align="center">
  <img src="logo.png" alt="Coo-AutoClicker Logo" width="200"/>
  
  # Coo-AutoClicker 🎯🤖
  
  **Browser-Automatisierung mit präziser Koordinaten-Steuerung**
  
  Ein leistungsstarker Tampermonkey/Greasemonkey Userscript für automatisierte Klicks auf Webseiten mit einstellbaren Parametern.
</div>

---

## ✨ Features

- 🎯 **Präzise Koordinaten-Auswahl** - Klicke auf beliebige Stelle und speichere die Position
- 🔢 **ClickCount** - Anzahl der Klicks pro Zyklus einstellbar
- ⏱️ **Intervall** - Zeitabstand zwischen einzelnen Klicks (in Millisekunden)
- 🔄 **Cycle-Time** - Wartezeit bis zur Wiederholung des Klick-Zyklus
- 💾 **Automatisches Speichern** - Alle Einstellungen werden im Browser gespeichert
- 🎨 **Retro Matrix-Style GUI** - Verschiebbare Oberfläche mit Hacker-Ästhetik
- 🧪 **Test-Funktion** - Teste deine Koordinaten bevor du startest

---

## 📥 Installation

### Voraussetzungen
- Browser: Chrome, Firefox, Edge, Opera
- Extension: [Tampermonkey](https://www.tampermonkey.net/) oder [Greasemonkey](https://www.greasespot.net/)

### Schritt-für-Schritt

1. **Tampermonkey installieren**
   - Chrome: [Chrome Web Store](https://chrome.google.com/webstore/detail/tampermonkey/)
   - Firefox: [Firefox Add-ons](https://addons.mozilla.org/de/firefox/addon/tampermonkey/)

2. **Script installieren**
   - Öffne das [coo-autoclicker.user.js](https://github.com/esflackert-beep/Coo-AutoClicker/raw/main/coo-autoclicker.user.js) direkt
   - Tampermonkey erkennt das Script automatisch
   - Klicke auf "Installieren"

3. **Fertig!** 🎉
   - Das Script läuft auf allen Webseiten (`@match https://*/*`)

---

## 🎮 Bedienung

### GUI-Elemente

**Status-Anzeige**
- Zeigt aktuellen Zustand (Bereit, Running, Gestoppt)

**Koordinaten-Anzeige**
- Zeigt die gespeicherten X/Y-Koordinaten

**Eingabefelder:**
- **ClickCount**: Anzahl Klicks pro Zyklus (z.B. 5)
- **Intervall (ms)**: Pause zwischen Klicks (z.B. 400ms = 0.4s)
- **Cycle (ms)**: Wartezeit bis der Zyklus wiederholt wird (z.B. 120000ms = 2min)

**Buttons:**
1. **Koordinaten setzen** - Klicke danach auf gewünschte Stelle
2. **Test-Click** - Führt einen einzelnen Klick aus
3. **Start** - Startet die automatische Klick-Schleife
4. **Stop** - Stoppt die Automatisierung

### Anwendungsbeispiel

**Automatischer 5er-Klick alle 2 Minuten:**
1. ClickCount: `5`
2. Intervall: `400` (0.4s zwischen Klicks)
3. Cycle: `120000` (2 Minuten)
4. "Koordinaten setzen" → Klicke auf Ziel
5. "Start" drücken

---

## 🛠️ Konfiguration

### Anpassung der Match-URL

Standardmäßig läuft das Script auf **allen Webseiten**.
Um es auf spezifische Seiten zu beschränken, ändere in `coo-autoclicker.user.js`:

```javascript
// @match        https://example.com/*
// @match        https://another-site.com/*
```

### Speicherung

Alle Einstellungen werden in `localStorage` gespeichert:
```javascript
Key: "cooClickerSettings"
```

---

## ⚠️ Wichtige Hinweise

### Rechtliches & Ethik
- ⚖️ **Nutzungsbedingungen beachten** - Viele Webseiten verbieten Automatisierung
- 🔒 **Bot-Detection** - Seiten können Automatisierung erkennen und blockieren
- 🎯 **Verantwortungsvolle Nutzung** - Keine Überlastung von Servern
- 💼 **Keine kommerzielle Nutzung** ohne Erlaubnis

### Technische Hinweise
- Das Script funktioniert nur auf Seiten die JavaScript erlauben
- Single Page Applications (SPAs) können dynamische Koordinaten haben
- Bei Seiten-Reloads müssen Koordinaten ggf. neu gesetzt werden

---

## 🔧 Technische Details

### Technologie-Stack
- **Pure JavaScript** (Vanilla JS)
- **DOM Manipulation** für UI
- **LocalStorage API** für Persistenz
- **MouseEvent API** für Klick-Simulation

### Browser-Kompatibilität
- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Edge
- ✅ Opera
- ✅ Brave

---

## 📝 Changelog

### Version 1.0.0 (2025-11-24)
- Initial Release
- Koordinaten-Auswahl per Click
- ClickCount, Intervall, Cycle-Einstellungen
- Verschiebbare GUI
- LocalStorage Persistenz
- Test-Click Funktion

---

## 🤝 Contributing

Contributions sind willkommen! 

1. Fork das Repository
2. Erstelle einen Feature-Branch (`git checkout -b feature/AmazingFeature`)
3. Commit deine Changes (`git commit -m 'Add AmazingFeature'`)
4. Push zum Branch (`git push origin feature/AmazingFeature`)
5. Öffne einen Pull Request

---

## 📜 Lizenz

Dieses Projekt ist Open Source. Nutzen auf eigene Verantwortung.

---

## 🙏 Credits

- **Tampermonkey** - Userscript Manager
- **Matrix-Style Design** - Inspired by Hacker-Aesthetik

---

**Coo-AutoClicker - Präzise Automatisierung für deine Browser-Workflows!** 🎯🤖
