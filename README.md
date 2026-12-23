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
- **Y además:** el tiempo, portapapeles, cámara, volumen con la rueda y punto de micrófono y cámara en uso.

## Instalar

Este repositorio guarda el código. Con el zip completo de Isla, descomprímelo y abre `Isla.exe`; las instrucciones están en [LEEME.txt](LEEME.txt). Para actualizar una copia que ya tengas, cierra Isla y copia el contenido de `app` en `Isla\resources\app`.

## Desarrollo

Hace falta Windows y Node 22.

```
npm install
npm start
npm run prueba:ayudante
npm run prueba:arranque
```

| Archivo | Para qué |
| --- | --- |
| `app/main.js` | Ventana, bandeja y permisos |
| `app/helper.ps1` | Todo lo que se le pide a Windows: volumen, música, notificaciones y ventanas |
| `app/app.js` | Estados de la isla, música y panel |
| `app/avisos.js` | Cola de avisos, notificaciones y batería |
| `app/temporizador.js`, `uso.js`, `extras.js` | Pantallas y avisos de la versión 1.1 |

Cada subida se prueba en Windows con GitHub Actions.

## Privacidad

No envía datos a ningún servidor propio. El tiempo se pide a Open-Meteo con tu ciudad o tu ubicación. El historial del portapapeles vive en memoria y se borra al cerrar.
