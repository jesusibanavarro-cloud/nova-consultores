const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");

const app = express();
const port = process.env.PORT || 3000;
const host = process.env.HOST || "0.0.0.0";
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, "uploads");
const allowedExtensions = new Set([".pdf", ".doc", ".docx"]);

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path
      .basename(file.originalname, ext)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "documento";
    cb(null, `${Date.now()}-${baseName}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(ext)) {
      return cb(new Error("Solo se permiten archivos PDF, DOC y DOCX."));
    }
    cb(null, true);
  }
});

function getDocumentList() {
  return fs
    .readdirSync(uploadDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && allowedExtensions.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => {
      const filePath = path.join(uploadDir, entry.name);
      const stats = fs.statSync(filePath);
      return {
        name: entry.name,
        size: stats.size,
        updatedAt: stats.mtime.toISOString(),
        url: `/uploads/${encodeURIComponent(entry.name)}`
      };
    })
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

app.use(express.static(__dirname));
app.use("/uploads", express.static(uploadDir));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "nova-consultores" });
});

app.get("/api/documents", (req, res) => {
  res.json({ documents: getDocumentList() });
});

// Subida pública: no pide contraseña.
app.post("/api/documents", upload.single("document"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Debe seleccionar un archivo." });
  }
  res.status(201).json({ document: getDocumentList().find((doc) => doc.name === req.file.filename) });
});

// Borrado público: no pide contraseña.
app.delete("/api/documents/:name", (req, res) => {
  const requestedName = path.basename(req.params.name);
  const filePath = path.join(uploadDir, requestedName);
  const resolvedPath = path.resolve(filePath);
  const resolvedUploadDir = path.resolve(uploadDir);

  if (!resolvedPath.startsWith(resolvedUploadDir + path.sep)) {
    return res.status(400).json({ error: "Nombre de archivo inválido." });
  }

  fs.rmSync(filePath, { force: true });
  res.json({ ok: true });
});

app.use((error, req, res, next) => {
  res.status(400).json({ error: error.message || "No se pudo procesar la solicitud." });
});

app.listen(port, host, () => {
  console.log(`Nova Consultores listo en http://${host}:${port}`);
});
