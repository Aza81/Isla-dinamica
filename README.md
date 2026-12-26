# Isla

**English** · [Español](README.es.md)

A Dynamic Island for Windows, built with Electron and PowerShell.

![The island opening: music with lyrics, panel, weather, timer and a notification](capturas/en/isla.webp)

<a href="https://github.com/Aza81/Isla-dinamica/releases/latest"><img src="capturas/en/download.png" alt="Download for Windows" height="52"></a>

On the page that opens, click `Instalar-Isla` (the `.exe` file). It's free, and it updates itself from then on.

| Panel | Timer | Your PC |
| --- | --- | --- |
| ![Panel](capturas/en/panel.png) | ![Timer](capturas/en/temporizador.png) | ![PC usage](capturas/en/uso.png) |

| Lyrics | Discord | Themes |
| --- | --- | --- |
| ![Song lyrics](capturas/en/letra.png) | ![Discord call](capturas/en/discord.png) | ![Themes](capturas/en/temas.png) |

## What it does

- **Welcome tour:** set it up your way and watch every change on a sample island.
- **Three shapes:** pill, circle and iPhone style.
- **Music:** artwork, controls and synced lyrics for whatever is playing on Windows.
- **Discord:** see who's talking and who's calling, and mute or leave from the island.
- **Themes:** colour, size and transparency.
- **Time:** timer, Pomodoro and stopwatch, visible while the island is closed.
- **Calendar:** notes, countdowns and reminders for notes with a time (`17:30 dentist`).
- **Alerts:** Windows notifications, battery and do not disturb.
- **PC:** processor, memory, disk, network, ports and the devices on your Wi-Fi.
- **Tray:** drop files on the island and drag them out wherever you need them.
- **Out of your way:** with a window underneath it tucks into a thin line and leaves your tabs free.
- **English and Spanish:** follows your Windows language, and you can change it in Settings.
- **Game mode:** hides and almost stops when something is full screen.
- **And also:** weather, clipboard, camera, volume with the mouse wheel, and a dot when the microphone or camera is in use.

## Install

Download `Instalar-Isla` from the [latest release](../../releases/latest) and open it. After that it updates itself. Windows shows a warning the first time because the app isn't signed: choose "More info" and "Run anyway".

There is also a zip that doesn't need installing.

| Shortcut | |
| --- | --- |
| Click | Open the island |
| Right-click | Settings |
| Mouse wheel | Volume |
| `Ctrl` + `0` | Open or close it |

## Development

You need Windows and Node 22.

```
npm install
cd app && npm install && cd ..
npm start
npm run prueba:ayudante
npm run prueba:arranque
npm run prueba:novedades
npm run prueba:bienvenida
npm run prueba:ingles
npm run prueba:consumo
npm run instalador
```

The code and its comments are in Spanish.

| File | What it's for |
| --- | --- |
| `app/main.js` | Window, tray icon and permissions |
| `app/helper.ps1` | Everything we ask Windows for: volume, music, notifications and windows |
| `app/app.js` | Island states, music and panel |
| `app/avisos.js` | Alert queue, notifications and battery |
| `app/temporizador.js`, `bandeja.js`, `uso.js` | Timer, file tray and PC usage views |
| `app/discord.js`, `voz.js` | Local connection to Discord and its view |
| `app/letras.js`, `letra.js` | Finding the lyrics and following them |
| `app/actualizar.js`, `version.js` | Updates |
| `app/idiomas.js` | Every text in English; another language only needs another list |
| `app/bienvenida.*`, `temas.js` | Welcome tour and colours |
| `app/extras.js` | Do not disturb, reminders and the microphone and camera dot |

Every push is tested on Windows with GitHub Actions, which also compares resource usage with 1.2 and installs, updates and uninstalls Isla. When the version in `app/package.json` changes on `main`, it is released automatically with the notes in `notas/`.

The Discord logo comes from [Simple Icons](https://simpleicons.org). Discord is a trademark of Discord Inc.; Isla is not affiliated with them.

## Privacy

Isla has no server of its own and sends it nothing. Weather is requested from Open-Meteo with your city or location. Lyrics are looked up on LRCLIB by title, artist and duration. Discord is reached through its local channel, and the permission is stored encrypted with your Windows account. New versions are checked on GitHub. Clipboard history lives in memory and is erased when you close Isla.

## License

[MIT](LICENSE). Use it, change it and share it, as long as you keep the notice with the author's name.
