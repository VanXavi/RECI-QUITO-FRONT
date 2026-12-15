# Arquitectura del Frontend — RECI-QUITO

Documento técnico generado a partir del análisis del repositorio `RECI-QUITO-FRONT-main` (React Native + Expo SDK 58 + TypeScript).

---

## 1. Mapa Completo de Carpetas y Archivos

### Raíz del proyecto
- **`App.tsx`**: Componente raíz de la aplicación. Gestiona el estado global en memoria (`screen`, `dashboardTab`, `isDark`, `user`, `deliveries`, `redeemedHistory`) y conecta las pantallas `WelcomeScreen`, `LoginScreen`, `SignUpScreen` y `DashboardScreen`.
- **`index.ts`**: Punto de entrada de Expo (`registerRootComponent(App)`).
- **`app.json`**: Configuración de Expo (nombre, slug, icono, splash, permisos iOS `NSCameraUsageDescription`, bundleIdentifier `ec.quito.reciquito`).
- **`package.json`**: Dependencias (`expo ~58.1.3`, `react-native 0.88.2`, `expo-camera`, `expo-linear-gradient`, `react-native-svg`, `react-native-safe-area-context`, `@expo/vector-icons`).
- **`.env` / `.env.example`**: Variables de entorno públicas (`EXPO_PUBLIC_API_URL`).
- **`metro.config.js` / `tsconfig.json`**: Configuración de Metro bundler y TypeScript.

### `app/` (Pantallas principales)
- **`app/index.ts`**: Barrel file que reexporta `WelcomeScreen`, `LoginScreen`, `SignUpScreen` y `DashboardScreen`.
- **`app/WelcomeScreen.tsx`**: Pantalla inicial de bienvenida con el logo panorámico de RECI-QUITO, mensaje principal y botones hacia Login o Registro.
- **`app/LoginScreen.tsx`**: Pantalla de inicio de sesión. Usa `useLoginForm` y `AuthHeader`.
- **`app/SignUpScreen.tsx`**: Pantalla de creación de cuenta. Usa `useSignUpForm` y `AuthHeader`.
- **`app/DashboardScreen.tsx`**: Contenedor principal tras autenticarse. Incluye las 4 pestañas (`Inicio`, `Mapa`, `Recompensas`, `Perfil`), la barra de navegación inferior (`bottomNav`), el modal de escaneo QR con `expo-camera` (`CameraView`) para registrar entregas, y los modales de recompensas.

### `services/` (Lógica de negocio, API y temas)
- **`services/api/env.ts`**: Lee `process.env.EXPO_PUBLIC_API_URL` y `process.env.EXPO_PUBLIC_GEMINI_API_KEY`.
- **`services/api/httpClient.ts`**: Cliente HTTP basado en `fetch` (`apiRequest<TResponse>(path, options)`).
- **`services/api/qrMatrix.ts`**: Generador determinístico de matriz QR en SVG a partir de un `seed`.
- **`services/api/index.ts`**: Barrel file de `services/api`.
- **`services/auth/authService.ts`**: Funciones puras locales (`inferUserFromLoginEmail`, `applySignUpProfile`, `applyUpdatedProfile`) para construir/actualizar el `UserProfile` en memoria.
- **`services/auth/index.ts`**: Barrel file de `services/auth`.
- **`services/recompensas/rewardsService.ts`**: Lógica local de entregas y canje (`buildDeliveryRecord`, `applyDeliveryToProfile`, `generateDiscountCouponCode`, `createRedeemedClaim`, `calculateEnvironmentalImpact`).
- **`services/recompensas/index.ts`**: Barrel file de `services/recompensas`.
- **`services/theme/colors.ts` / `services/theme/index.ts`**: Paleta de colores para modo claro y modo oscuro (`getThemeColors(isDark)`).

### `components/` (Componentes reutilizables y hooks)
- **`components/auth/hooks/useAuthForms.ts`**: Hooks `useLoginForm` y `useSignUpForm` con estado local de los formularios.
- **`components/auth/ui/AuthHeader.tsx`**: Encabezado reutilizable para Login y SignUp.
- **`components/home/hooks/useHeroThemeTransition.ts` y `useQuitoMapFilter.ts`**: Hooks para transición de tema y filtrado de puntos de reciclaje en el mapa.
- **`components/home/ui/BrandBadge.tsx`, `QuitoMapView.tsx`, `TeleferiqoIllustration.tsx`**: Componentes visuales del Home y Mapa.
- **`components/recompensas/hooks/useMetroTicketStep.ts`**: Hook para el flujo de tickets del Metro de Quito.
- **`components/recompensas/ui/MetroTicketModal.tsx`, `RewardQrModal.tsx`, `QrCodeSvg.tsx`**: Modales de cupones/QR (incluyendo código alfanumérico de 10 caracteres y botón de copiar).
- **`components/ui/BottomSheetModal.tsx` y `ToastBanner.tsx`**: Componentes base de UI.

### `src/` (Tipos y datos mock)
- **`src/types/reciquito.ts`**: Definiciones TypeScript (`UserProfile`, `DeliveryRecord`, `RewardItem`, `RedeemedRewardRecord`, `CollectionPoint`, etc.) y datos iniciales mock (`DEFAULT_USER`, `INITIAL_DELIVERIES`, `QUITO_REWARDS`, `QUITO_COLLECTION_POINTS`).
- **`src/types/assets.d.ts`**: Declaraciones de tipos para importación de imágenes.

---

## 2. Flujo de Autenticación y Credenciales (Login y SignUp)

Actualmente **no existe validación contra el backend**:

1. **`LoginScreen.tsx` (`components/auth/hooks/useAuthForms.ts` líneas 3–13)**:
   - Los campos vienen prellenados por defecto (`ivan.sevilla@yavirac.edu.ec` / `QuitoRecicla2026`).
   - Al presionar el botón de ingresar, `handleSubmit` toma `email.trim() || 'ivan.sevilla@yavirac.edu.ec'` e invoca directamente `onLoginSuccess(cleanEmail)` **sin validar la contraseña** ni llamar a ningún endpoint.
   - En `App.tsx` (líneas 40–43), `handleLoginSuccess` llama a `inferUserFromLoginEmail(prev, email)` (que solo extrae el nombre del correo) y cambia `screen` a `'dashboard'`.

2. **`SignUpScreen.tsx` (`components/auth/hooks/useAuthForms.ts` líneas 26–41)**:
   - Los campos vienen prellenados (`Iván Sevilla`, `ivan.sevilla@yavirac.edu.ec`, `QuitoVerde2026`).
   - Al presionar el botón de registro, `handleSubmit` invoca directamente `onSignUpSuccess({ name, fullName, email })` sin enviar datos al servidor ni validar duplicados.
   - En `App.tsx` (líneas 45–52), `handleSignUpSuccess` actualiza `user` en memoria con `applySignUpProfile` y navega directo a `'dashboard'`.

---

## 3. Configuración de Red y API (`services/` y `.env`)

- **Variable de entorno**: `services/api/env.ts` lee `process.env.EXPO_PUBLIC_API_URL`.
- **Prefijo `/api/v1`**: `services/api/httpClient.ts` (`apiRequest`) **NO agrega `/api/v1` automáticamente**; concatena `${baseUrl}${path}`. Sin embargo, en `.env` la variable ya incluye el prefijo:
  ```env
  EXPO_PUBLIC_API_URL=https://subsector-sagging-hassle.ngrok-free.dev/api/v1
  ```
  Por lo tanto, las rutas pasadas a `apiRequest` deben ser relativas a `/api/v1` (ej. `'/auth/login'`, `'/auth/register'`).
- **Servicios creados vs. conectados**:
  - `apiRequest` en `services/api/httpClient.ts` está creado pero **ninguna pantalla ni servicio lo está llamando todavía**.
  - `services/auth/authService.ts` y `services/recompensas/rewardsService.ts` operan 100% en memoria con datos mock de `src/types/reciquito.ts`.
  - Faltan por conectar: autenticación (`POST /auth/login`, `POST /auth/register`), perfil de usuario (`GET /users/me`), registro de entregas (`POST /deliveries`) y canje de recompensas (`POST /rewards/redeem`).

---

## 4. Plan Exacto para Validación Real con el Backend NestJS

Para conectar `LoginScreen` y `SignUpScreen` a `POST /api/v1/auth/login` y `POST /api/v1/auth/register`, guardar el token JWT y bloquear el acceso ante credenciales incorrectas:

1. **`services/api/httpClient.ts`**:
   - Agregar soporte de token JWT en memoria (o `AsyncStorage` / `expo-secure-store`) e inyectar `Authorization: Bearer <token>` en `headers` cuando exista sesión activa.
   - Parsear el cuerpo JSON de error cuando `!response.ok` para propagar el `message` del backend NestJS (ej. `Credenciales inválidas`).

2. **`services/auth/authService.ts`**:
   - Crear `loginWithApi(email: string, password: string)` que llame a `apiRequest('/auth/login', { method: 'POST', body: { email, password } })`.
   - Crear `registerWithApi(fullName: string, email: string, password: string)` que llame a `apiRequest('/auth/register', { method: 'POST', body: { fullName, email, password } })`.

3. **`components/auth/hooks/useAuthForms.ts`**:
   - En `useLoginForm` (líneas 10–13) y `useSignUpForm` (líneas 33–41):
     - Convertir `handleSubmit` en `async`.
     - Agregar estados `loading` y `errorMessage`.
     - Envolver la llamada a `loginWithApi` / `registerWithApi` en `try / catch`: solo invocar `onLoginSuccess` / `onSignUpSuccess` si la petición responde `200/201` con el token JWT; en caso de error (`401`, `400`, red), capturar el mensaje y mostrarlo en pantalla sin navegar al `DashboardScreen`.

4. **`app/LoginScreen.tsx` (líneas 31–40 y 118–125) y `app/SignUpScreen.tsx` (líneas 30–39 y 120–127)**:
   - Mostrar `errorMessage` en un texto de alerta rojo encima del botón de envío y deshabilitar el botón mientras `loading` sea `true`.

5. **`App.tsx` (líneas 34–52)**:
   - Guardar `authToken` en estado (y opcionalmente persistirlo) al recibir la respuesta exitosa de login/registro, y limpiarlo al cerrar sesión.
