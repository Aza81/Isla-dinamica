# Isla

[English](README.md) · **Español**

Una Dynamic Island para Windows, hecha con Electron y PowerShell.

![La isla abriéndose: música con letra, panel, tiempo, temporizador y una notificación](capturas/isla.webp)

<a href="https://github.com/Aza81/Isla-dinamica/releases/latest"><img src="capturas/descargar.png" alt="Descargar para Windows" height="52"></a>

En la página que se abre, pulsa `Instalar-Isla` (el archivo `.exe`). Es gratis y luego se actualiza sola.

| Panel | Temporizador | Tu PC |
| --- | --- | --- |
| ![Panel](capturas/panel.png) | ![Temporizador](capturas/temporizador.png) | ![Uso del PC](capturas/uso.png) |

| Letra | Discord | Temas |
| --- | --- | --- |
| ![Letra de la canción](capturas/letra.png) | ![Llamada de Discord](capturas/discord.png) | ![Temas](capturas/temas.png) |

## Qué hace

- **Presentación al instalar:** se deja a tu gusto viendo cada cambio en una isla de muestra.
- **Tres formas:** píldora, círculo y estilo iPhone.
- **Música:** carátula, controles y letra sincronizada de lo que suene en Windows.
- **Discord:** quién habla, quién te llama, y silenciarte o salir desde la isla.
- **Temas:** color, tamaño y transparencia.
- **Tiempo:** temporizador, Pomodoro y cronómetro, visibles con la isla en reposo.
- **Calendario:** notas, cuenta atrás y recordatorios para las notas con hora (`17:30 dentista`).
- **Avisos:** notificaciones de Windows, batería y no molestar.
- **PC:** procesador, memoria, disco, red, puertos y dispositivos de tu wifi.
- **Bandeja:** suelta archivos en la isla y arrástralos luego a donde quieras.
- **No estorba:** con una ventana debajo se recoge en una línea fina y deja libres las pestañas.
- **En español y en inglés:** sigue el idioma de Windows, y se cambia en Ajustes.
- **Modo juego:** se esconde y casi se para con algo a pantalla completa.
- **Y además:** el tiempo, portapapeles, cámara, volumen con la rueda y punto de micrófono y cámara en uso.

## Instalar

Descarga `Instalar-Isla` de la [última versión](../../releases/latest) y ábrelo. Después se actualiza sola. Windows avisa la primera vez porque el programa no está firmado: «Más información» y «Ejecutar de todas formas».

También hay un zip que no necesita instalarse. El resto de instrucciones están en [LEEME.txt](LEEME.txt).

## Desarrollo

Hace falta Windows y Node 22.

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

| Archivo | Para qué |
| --- | --- |
| `app/main.js` | Ventana, bandeja y permisos |
| `app/helper.ps1` | Todo lo que se le pide a Windows: volumen, música, notificaciones y ventanas |
| `app/app.js` | Estados de la isla, música y panel |
| `app/avisos.js` | Cola de avisos, notificaciones y batería |
| `app/temporizador.js`, `bandeja.js`, `uso.js` | Pantallas |
| `app/discord.js`, `voz.js` | Conexión local con Discord y su pantalla |
| `app/letras.js`, `letra.js` | Buscar la letra y seguirla |
| `app/actualizar.js`, `version.js` | Actualizaciones |
| `app/idiomas.js` | Todos los textos en inglés; para otro idioma basta otra lista |
| `app/bienvenida.*`, `temas.js` | Presentación y colores |
| `app/extras.js` | No molestar, recordatorios y punto de micrófono y cámara |

Cada subida se prueba en Windows con GitHub Actions, que también compara el consumo con la 1.2, instala Isla, la actualiza y la desinstala. Cuando en `main` cambia la versión de `app/package.json`, se publica sola con las notas de `notas/`.

El logo de Discord sale de [Simple Icons](https://simpleicons.org). Discord es una marca de Discord Inc.; Isla no tiene relación con ellos.

## Privacidad

No envía datos a ningún servidor propio. El tiempo se pide a Open-Meteo con tu ciudad o tu ubicación. La letra se busca en LRCLIB con el título, el artista y la duración. Discord se habla por su canal local, y el permiso se guarda cifrado con tu cuenta de Windows. Las versiones nuevas se miran en GitHub. El historial del portapapeles vive en memoria y se borra al cerrar.

## Licencia

[MIT](LICENSE). Puedes usarla, cambiarla y compartirla si mantienes el aviso con el nombre del autor.
