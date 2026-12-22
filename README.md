# RECI-QUITO (React Native / Expo)

Versión nativa en React Native + Expo SDK 58 para celulares Android e iOS, conectada al backend modular en NestJS + Bun + PostgreSQL (https://github.com/VanXavi/BACK-RECI-QUITO). Desarrollado por Iván Sevilla (Líder técnico, Backend y Arquitectura) y Edison Muñoz (Analista de metodologías, UX/UI y Documentación).

## Estructura del Proyecto
- app/: Vistas y navegación principal
- assets/: Recursos gráficos e imágenes
- components/: Componentes reutilizables
- services/: Conexión a API REST (Axios / JWT)
- src/: Lógica interna y utilidades
- .env.example, ARQUITECTURA_FRONTEND.md, App.tsx, app.json, metro.config.js, package.json, tsconfig.json

## Cómo ejecutarlo en tu celular (Inicio rápido)
cd react-native
npm install
npx expo start

Escanea el código QR en tu terminal con la app Expo Go (Android o iOS) o ejecuta:
- npm run android
- npm run ios
  
*************************OBLIGATORIO*************************************************************************************
## Instalación completa de dependencias (Mapas y GPS) 
Ejecuta en la carpeta raíz del repositorio (RECI-QUITO-FRONT):
npm install --legacy-peer-deps
npx expo install react-native-maps expo-location -- --legacy-peer-deps
npx expo start -c

- --legacy-peer-deps resuelve la compatibilidad entre react-native@0.88.2 (Expo SDK 58) y @types/react@18.3.
- react-native-maps renderiza el mapa interactivo de Quito (18 Puntos Verdes, vista estándar/satélite y brújula).
- expo-location obtiene permisos y coordenadas GPS en tiempo real (cálculo Haversine y detección de sector).


## Nota para producción
No subir node_modules/ (las librerías quedan en package.json y package-lock.json). Al conectar el servidor real, cambiar DEV_BYPASS_AUTH = false en el frontend.
