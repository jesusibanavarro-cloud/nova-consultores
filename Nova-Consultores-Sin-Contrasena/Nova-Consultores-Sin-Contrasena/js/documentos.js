const documentForm = document.getElementById("documentForm");
const documentFile = document.getElementById("documentFile");
const documentList = document.getElementById("documentList");
const documentStatus = document.getElementById("documentStatus");

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${size.toFixed(size >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function setStatus(message, type) {
  documentStatus.textContent = message;
  documentStatus.className = `nova-status ${type || ""}`.trim();
}

async function loadDocuments() {
  const response = await fetch("/api/documents");
  const data = await response.json();

  if (!data.documents.length) {
    documentList.innerHTML = "<p>No hay documentos todavía.</p>";
    return;
  }

  documentList.innerHTML = data.documents.map((doc) => `
    <article class="nova-document-item">
      <div>
        <h3>${doc.name}</h3>
        <p>${formatBytes(doc.size)} · ${new Date(doc.updatedAt).toLocaleDateString("es-CR")}</p>
      </div>
      <div class="nova-document-actions">
        <a class="nova-btn nova-btn-secondary" href="${doc.url}" target="_blank" rel="noopener">Ver</a>
        <button type="button" data-name="${doc.name}" class="nova-delete-button">Borrar</button>
      </div>
    </article>
  `).join("");
}

documentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = documentFile.files[0];

  if (!file) {
    setStatus("Seleccione un archivo PDF o Word.", "error");
    return;
  }

  const formData = new FormData();
  formData.append("document", file);
  setStatus("Subiendo documento...", "");

  const response = await fetch("/api/documents", {
    method: "POST",
    body: formData
  });
  const data = await response.json();

  if (!response.ok) {
    setStatus(data.error || "No se pudo subir el documento.", "error");
    return;
  }

  documentFile.value = "";
  setStatus("Documento subido correctamente.", "success");
  await loadDocuments();
});

documentList.addEventListener("click", async (event) => {
  const button = event.target.closest(".nova-delete-button");
  if (!button) return;

  const fileName = button.dataset.name;
  setStatus("Borrando documento...", "");

  const response = await fetch(`/api/documents/${encodeURIComponent(fileName)}`, {
    method: "DELETE"
  });
  const data = await response.json();

  if (!response.ok) {
    setStatus(data.error || "No se pudo borrar el documento.", "error");
    return;
  }

  setStatus("Documento borrado correctamente.", "success");
  await loadDocuments();
});

loadDocuments().catch(() => {
  documentList.innerHTML = "<p>No se pudieron cargar los documentos.</p>";
});
