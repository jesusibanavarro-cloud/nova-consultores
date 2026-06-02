# Configuración para subir Nova Consultores a Render

Este proyecto debe subirse como **Web Service**, no como Static Site, porque usa Node.js/Express para el apartado de documentos.

## Configuración en Render

- Runtime / Environment: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/api/health`

## Variables de entorno

Configure estas variables en Render > Environment:

```env
NODE_ENV=production
UPLOAD_DIR=/opt/render/project/src/uploads
```

Esta versión no usa `ADMIN_PASSWORD`, porque la subida de documentos quedó sin contraseña.

## Importante sobre los documentos subidos

En el plan gratuito de Render, los archivos subidos se guardan en almacenamiento temporal. Eso significa que podrían perderse cuando Render reinicie o redepliegue el servicio.

Para conservar documentos de forma permanente, use un servicio pagado con Persistent Disk y cambie:

```env
UPLOAD_DIR=/var/data/uploads
```

Además, en Render debe agregar un Disk con mount path:

```text
/var/data
```

## Revisión hecha

- Se corrigieron rutas internas del ZIP para Linux/Render: `css/`, `js/`, `images/`, `uploads/`.
- Se agregó `/api/health`.
- El servidor escucha en `0.0.0.0` usando `PORT`, como espera Render.
