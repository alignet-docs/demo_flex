# Demo Flex para Vercel

Demo de checkout Pay-me/Flex con frontend React/Vite y una función serverless segura en `/api/flex/session`. Las credenciales Flex se leen únicamente desde las Environment Variables de Vercel y no se incorporan al JavaScript del navegador.

## Publicar todo en Vercel

1. En Vercel selecciona **Add New → Project** e importa `alignet-docs/demo_flex`.
2. Vercel detectará Vite. Conserva:
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. En **Project Settings → Environment Variables**, agrega las variables indicadas abajo para `Production` y, si lo necesitas, `Preview`.
4. Pulsa **Deploy**. Si agregas o cambias variables después, ejecuta **Redeploy** para aplicarlas.

La aplicación y la API se publican juntas en un único proyecto y dominio de Vercel. El frontend llama a `/api/flex/session` en el mismo origen, sin una URL base adicional.

## Variables de Vercel

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `URL_JS` | Sí | URL completa del JavaScript de Flex |
| `URL_CSS` | Sí | URL completa de la hoja de estilos de Flex |
| `PAYME_AUTH_BASE_URL` | Sí | URL base de autenticación de Pay-me |
| `PAYME_API_AUDIENCE` | Sí | Audience de la API de Pay-me |
| `PAYME_CLIENT_ID` | Sí | Client ID de Pay-me |
| `PAYME_CLIENT_SECRET` | Sí | Client secret de Pay-me |
| `PAYME_MERCHANT_CODE` | Sí | Código de comercio de Pay-me |

Estas son las únicas variables que consume la conexión con la pasarela. No uses el prefijo `VITE_` para las credenciales Pay-me: Vite publicaría sus valores.

### Paleta visual

La paleta se configura durante el build mediante estas variables públicas. Agrégalas en Vercel para `Production`, `Preview` y `Development` según corresponda:

| Variable | Valor predeterminado |
| --- | --- |
| `VITE_COLOR_PRIMARY` | `#EF784C` |
| `VITE_COLOR_SECONDARY` | `#BF501C` |
| `VITE_COLOR_BACKGROUND` | `#111617` |
| `VITE_COLOR_SURFACE` | `#242526` |
| `VITE_COLOR_TEXT_PRIMARY` | `#F5F3EE` |
| `VITE_COLOR_TEXT_SECONDARY` | `#C5C5C3` |
| `VITE_COLOR_MUTED` | `#929594` |

Estas variables no son secretas y se incorporan al frontend. Después de cambiar una de ellas en Vercel, ejecuta un redeploy para generar el sitio con la nueva paleta.

## Desarrollo

El frontend local puede iniciarse con `npm run dev`. Para ejecutar también la función `/api`, utiliza `vercel dev` después de vincular el proyecto y configurar sus variables de desarrollo.

## Validación

```bash
npm ci
npm run lint
npm run build
```
