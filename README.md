# Rutas — Frontend (React + TypeScript)

Frontend del clon de Uber para CS2031, construido con Vite + React + TypeScript.
Consume los 12 endpoints del backend Spring Boot (ver `../README.md`).

## Levantar el proyecto

Con el backend corriendo en `http://localhost:8080` (`../mvnw spring-boot:run`):

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`.

La URL del backend se configura en `.env` (`VITE_API_URL`, por defecto `http://localhost:8080`).

## Estructura

```
src/
├── api/              # cliente axios (interceptor JWT) + funciones por endpoint
├── context/          # AuthContext (usuario actual, login/logout)
├── components/       # Navbar, ProtectedLayout, TripCard, RouteLine, StatusBadge, StarRatingInput
├── pages/
│   ├── AuthPage.tsx           # login + registro (pantalla 1)
│   ├── HistoryPage.tsx        # historial con filtro (pantalla 7)
│   ├── TripDetailPage.tsx     # detalle de viaje, ambos roles (pantallas 4 y 6)
│   ├── passenger/             # dashboard + solicitar viaje (pantallas 2 y 3)
│   └── driver/                # dashboard conductor (pantalla 5)
├── types.ts          # tipos compartidos con el backend
└── utils/format.ts   # helpers de formato (fechas, iniciales, rating)
```

## Notas de implementación

- El JWT se guarda en `localStorage` y se adjunta automáticamente vía interceptor de Axios; un 401 redirige a `/login`.
- `TripDetailPage` hace polling cada 4s mientras el viaje está `PENDING` o `IN_PROGRESS`.
- El rol se determina con `GET /users/me` tras login/registro, y decide a qué dashboard redirigir.
