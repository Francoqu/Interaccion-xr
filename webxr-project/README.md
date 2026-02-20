# WebXR Professional Project

Un entorno de Realidad Extendida (XR) interactivo, accesible y optimizado para la web.

## 🚀 Descripción

Este proyecto implementa una experiencia WebXR modular que demuestra:
1.  **Interacción Basada en Presencia**: Un sistema de narrativa dinámica que reacciona a la mirada (gaze) del usuario.
2.  **Accesibilidad Universal**: Menú flotante con modos de Alto Contraste y Subtítulos Espaciales.
3.  **Rendimiento en Móvil**: Optimizado para 60 FPS en dispositivos móviles compatibles con WebXR.

## 🛠 Tecnologías Usadas

*   **Three.js**: Motor gráfico 3D estándar para la web.
*   **WebXR API**: Para experiencias inmersivas (VR/AR).
*   **JavaScript (ES6+)**: Arquitectura modular sin dependencias de compilación complejas.

## 📂 Estructura del Proyecto

*   `main.js`: Orquestador principal, render loop y configuración de Three.js.
*   `interaction.js`: Lógica de Raycasting, temporizadores de mirada y eventos.
*   `accessibility.js`: Gestión de modos de accesibilidad (contraste, subtítulos).
*   `performance.js`: Monitoreo de FPS y utilidades de gestión de memoria.

## 🔧 Instalación y Ejecución

1.  **Requisitos**: Necesitas un servidor web local para cargar módulos ES6 y evitar errores de CORS.
2.  **Ejecutar Localmente**:
    *   Si tienes Python instalado: `python3 -m http.server` en la carpeta del proyecto.
    *   O usa VS Code con la extensión "Live Server".
    *   Abre tu navegador en `http://localhost:8000`.
3.  **Probar en VR**:
    *   Usa un navegador compatible con WebXR (Chrome en Android, Meta Quest Browser, Firefox Reality).
    *   O usa la extensión "WebXR API Emulator" en Chrome de escritorio.

## 🎮 Guía de Interacción

1.  **Entrar en VR**: Haz clic en el botón "ENTER VR" en la parte inferior.
2.  **Narrativa**: Busca la "Estación de Reciclaje" (cubo verde). Mantén tu mirada o puntero sobre ella por 10 segundos.
    *   *Feedback*: El cubo brillará y aparecerá un panel informativo.
3.  **Accesibilidad**: Mira hacia tu izquierda para encontrar el menú flotante.
    *   Manten la mirada en "High Contrast" para activar el modo de alto contraste.
    *   Manten la mirada en "Subtítulos" para activar subtítulos espaciales.

## 📱 Notas de Rendimiento

El proyecto incluye un medidor de FPS en la esquina superior izquierda (en modo escritorio) o visible en el overlay. Se utilizan geometrías primitivas para asegurar máxima compatibilidad y reducir el peso de descarga inicial.
