# Touyube

> Descargador de YouTube multiplataforma con interfaz gráfica, búsqueda integrada y soporte para audio.

![Build](https://github.com/anomalyco/touyube/actions/workflows/build.yml/badge.svg)
![Licencia](https://img.shields.io/badge/licencia-GPLv3-blue.svg)

Touyube es una aplicación de escritorio construida con **Electron + React + TypeScript** que permite buscar, previsualizar y descargar videos de YouTube. Usa `yt-dlp` como motor de descarga y `FFmpeg` para conversión de audio y mezcla de formatos.

---

## Características

- **Buscar videos** por término desde la interfaz, con sugerencias automáticas
- **Pegar URL** de YouTube para ir directo a la descarga
- **Previsualización en vivo** del video dentro de la app (streaming vía `yt-dlp`)
- **Selector de calidad** dinámico: desde 144p hasta 8K (según lo que ofrezca el video)
- **Descarga de audio** MP3 con metadatos y miniatura incrustada
- **Cola de descargas** con hasta 3 descargas simultáneas
- **Cancelar descargas** en cualquier momento
- **Progreso en tiempo real**: porcentaje, velocidad, ETA, tamaño
- **Abrir carpeta** al completar la descarga
- **Tema oscuro / claro** con persistencia
- **Multiplataforma**: Linux (AppImage) y Windows (instalador NSIS)

---

## Instalación

### Desde Releases (recomendado)

Descarga el archivo correspondiente a tu sistema desde la [página de Releases](https://github.com/anomalyco/touyube/releases/latest):

| Sistema | Archivo |
|---|---|
| **Linux** | `Touyube-*.AppImage` |
| **Windows** | `Touyube Setup *.exe` |

**Linux**: da permisos de ejecución al AppImage y ejecútalo:

```bash
chmod +x Touyube-*.AppImage
./Touyube-*.AppImage
```

Para integración con el menú de aplicaciones, ejecuta el script incluido:

```bash
sudo bash setup-linux.sh /ruta/a/Touyube.AppImage
```

**Windows**: ejecuta el instalador y sigue los pasos. Se creará un acceso directo en el menú Inicio y en el escritorio.

### Desde código fuente

```bash
# Requisitos: Node.js 20+, npm

git clone https://github.com/anomalyco/touyube.git
cd touyube

# Descargar binarios de yt-dlp y FFmpeg para tu plataforma
bash bin/download-binaries.sh

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

También puedes usar el lanzador incluido:

```bash
bash launch.sh
```

---

## Uso

1. **Busca** un video escribiendo un término en la barra de búsqueda, o **pega** una URL de YouTube directamente
2. Espera a que se carguen los formatos disponibles
3. **Selecciona la calidad** deseada (o elige "Solo audio MP3")
4. Presiona **Descargar**
5. El progreso se muestra en el panel inferior. Puedes **cancelar** en cualquier momento
6. Al completarse, puedes **abrir la carpeta** donde se guardó el archivo

Los archivos se guardan en `~/Downloads/Touyube/` con el nombre del video como nombre de archivo.

---

## Compilar para producción

```bash
npm run package:linux     # AppImage
npm run package:win       # Instalador NSIS
npm run package           # Todos los disponibles para tu SO

# Los archivos compilados quedan en dist/
```

### Estructura de binarios

La app incluye `yt-dlp` y `FFmpeg` empaquetados. El script `bin/download-binaries.sh` los descarga para la plataforma actual:

```
bin/
├── yt-dlp/
│   ├── linux/yt-dlp
│   ├── win/yt-dlp.exe
│   └── mac/yt-dlp
├── ffmpeg/
│   ├── linux/ffmpeg
│   ├── win/ffmpeg.exe
│   └── mac/ffmpeg
```

En modo desarrollo se resuelven desde `bin/`; en modo empaquetado desde `resources/`.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| UI | React 19 + TypeScript |
| Estilos | Tailwind CSS v4 |
| Desktop | Electron 35 |
| Empaquetado | electron-vite + electron-builder |
| Motor de descarga | yt-dlp |
| Audio/Video | FFmpeg |
| Búsqueda | Invidious API (5 instancias con failover) |
| CI/CD | GitHub Actions (AppImage + NSIS) |

---

## Licencia

**GNU General Public License v3.0** — ver el archivo [LICENSE](LICENSE) para más detalles.
