# Fishmarket Web (Frontend)

Interfaz web **marca blanca** para pescaderías. Construida con **React 19**, **TypeScript**, **Vite** y **React Router**.

Incluye landing pública, autenticación, tienda online con carrito, historial de pedidos, área de cuenta y una herramienta opcional de importación Word → HTML.

## Requisitos

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/)
- Backend API en ejecución (ver repositorio `backend`)

## Inicio rápido

### 1. Instalar dependencias

```bash
pnpm install
```

### 2. Configurar entorno (opcional)

```bash
cp .env.example .env
```

Por defecto, Vite hace proxy de `/api` al backend en `http://localhost:3000`. Solo necesitas cambiar `VITE_API_BASE_URL` si despliegas en otra URL.

### 3. Arrancar el backend

En el repositorio del backend:

```bash
pnpm run start:dev
```

### 4. Arrancar el frontend

```bash
pnpm run dev
```

Abre [http://localhost:5173](http://localhost:5173).

## Scripts

| Comando | Descripción |
|---------|-------------|
| `pnpm run dev` | Servidor de desarrollo con HMR |
| `pnpm run build` | Build de producción en `dist/` |
| `pnpm run preview` | Previsualizar el build |
| `pnpm run lint` | ESLint |
| `pnpm run verify:docx` | Verificar el importador Word (fixture de prueba) |

## Rutas

| Ruta | Acceso | Descripción |
|------|--------|-------------|
| `/` | Público | Landing de la pescadería |
| `/login` | Público | Inicio de sesión |
| `/tienda` | Autenticado | Catálogo y checkout |
| `/carrito` | Autenticado | Carrito de compra |
| `/pedidos` | Autenticado | Historial con fechas de compra |
| `/cuenta` | Autenticado | Perfil y accesos rápidos |
| `/herramientas/docx` | Público | Importador Word → HTML (herramienta independiente) |

## Login de desarrollo

Usa cualquier usuario del backend con contraseña **`Test1234!`**, por ejemplo:

- `admin@pescaderia.local`
- `maria@pescaderia.local`

## Marca blanca

El diseño no hardcodea colores ni nombre de tienda. Todo se configura en `src/config/tenantConfig.ts`:

- Colores → variables CSS (`--color-primary`, etc.) vía `TenantProvider`
- Logo, hero e imágenes → `public/tenants/default/`

Para otro comercio, duplica la carpeta del tenant y ajusta `tenantConfig.ts`.

## Estructura del proyecto

```
src/
├── components/       # Header, carrito, botones, Icon (lucide-react)
├── context/          # Auth, carrito, tenant
├── pages/            # Pantallas de la aplicación
├── services/         # Cliente API y almacenamiento de sesión
├── config/           # tenantConfig (marca blanca)
├── types/            # Tipos alineados con la API
└── web-components/   # docx-importer (WebComponent aislado)
public/tenants/       # Assets por tenant
```

## Iconos

Se usa [lucide-react](https://lucide.dev/). El wrapper `components/Icon.tsx` aplica `currentColor` para respetar el tema del tenant.

## Proxy de desarrollo

En `vite.config.ts`, las peticiones a `/api` se redirigen al backend:

```
/api/products  →  http://localhost:3000/products
```

## Build de producción

```bash
pnpm run build
```

Sirve la carpeta `dist/` con un servidor estático. Configura el proxy inverso para que `/api` apunte a tu backend en producción.

## Notas

- El archivo `.env` está en `.gitignore`. Usa `.env.example` como referencia.
- La carpeta `.cursor/` (reglas del agente IDE) es local y no se versiona.
- Este frontend consume la API documentada en el repositorio del backend.
