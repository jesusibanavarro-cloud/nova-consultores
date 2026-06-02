# Nova Consultores

Sitio web minimalista de Nova Consultores con apartado de documentos PDF/Word.

## Ejecutar localmente

```bash
npm install
npm start
```

Abra `http://localhost:3000`.

## Documentos

Esta versión permite subir y borrar documentos **sin contraseña**.

Archivos permitidos:

- PDF
- DOC
- DOCX

## Subir a GitHub

```bash
git init
git add .
git commit -m "Sitio Nova Consultores con documentos sin contraseña"
git branch -M main
git remote add origin URL_DE_SU_REPOSITORIO
git push -u origin main
```

## Publicar en Render

1. Cree un repositorio en GitHub y suba este proyecto.
2. En Render, cree un `Web Service` conectado al repositorio.
3. Use estos comandos:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Configure estas variables de entorno:
   - `NODE_ENV=production`
   - `UPLOAD_DIR=/opt/render/project/src/uploads`
5. Para conservar documentos después de reinicios, agregue un Disk en Render y configure `UPLOAD_DIR` apuntando a la ruta del disco.

Nota: si usa el plan gratuito sin disco persistente, los archivos subidos pueden perderse cuando Render reinicie el servicio.
