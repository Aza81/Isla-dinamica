# Isla

Una Dynamic Island para Windows, hecha con Electron y PowerShell.

![Isla en reposo](capturas/reposo.png)

| Panel | Temporizador | Tu PC |
| --- | --- | --- |
| ![Panel](capturas/panel.png) | ![Temporizador](capturas/temporizador.png) | ![Uso del PC](capturas/uso.png) |

## Qué hace

- **Tres formas:** píldora, círculo y estilo iPhone.
- **Música:** carátula, controles y progreso de lo que suene en Windows.
- **Tiempo:** temporizador, Pomodoro y cronómetro, visibles con la isla en reposo.
- **Calendario:** notas, cuenta atrás y recordatorios para las notas con hora (`17:30 dentista`).
- **Avisos:** notificaciones de Windows, batería y no molestar.
- **PC:** procesador, memoria, disco, red, puertos y dispositivos de tu wifi.
- **Bandeja:** suelta archivos en la isla y arrástralos luego a donde quieras.
- **Modo juego:** se esconde y casi se para con algo a pantalla completa.
- **Y además:** el tiempo, portapapeles, cámara, volumen con la rueda y punto de micrófono y cámara en uso.

## Instalar

Descarga el zip de la [última versión](../../releases/latest), descomprímelo y abre `Isla.exe`. Las instrucciones están en [LEEME.txt](LEEME.txt).

## Desarrollo

Hace falta Windows y Node 22.

```
npm install
npm start
npm run prueba:ayudante
npm run prueba:arranque
npm run prueba:consumo
```

| Archivo | Para qué |
| --- | --- |
| `app/main.js` | Ventana, bandeja y permisos |
| `app/helper.ps1` | Todo lo que se le pide a Windows: volumen, música, notificaciones y ventanas |
| `app/app.js` | Estados de la isla, música y panel |
| `app/avisos.js` | Cola de avisos, notificaciones y batería |
| `app/temporizador.js`, `bandeja.js`, `uso.js` | Pantallas |
| `app/extras.js` | No molestar, recordatorios y punto de micrófono y cámara |

Cada subida se prueba en Windows con GitHub Actions, que también compara el consumo con la 1.1.

## Privacidad

No envía datos a ningún servidor propio. El tiempo se pide a Open-Meteo con tu ciudad o tu ubicación. El historial del portapapeles vive en memoria y se borra al cerrar.
