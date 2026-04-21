const cart = [];

const PROJECT_ADMIN_PASSWORD = "eddy123";
const CERT_ADMIN_PASSWORD = "eddy2026";

let projectAdminEnabled = false;
let certificateAdminEnabled = false;

/* =========================
   PORTAFOLIO / TABS
========================= */

function resetButtons(containerSelector) {
  document.querySelectorAll(`${containerSelector} .tab-btn`).forEach((btn) => {
    btn.classList.remove("active");
  });
}

function showPortfolio(type, btn) {
  document.querySelectorAll("#portafolio .tab-panel").forEach((panel) => {
    panel.classList.remove("active");
  });

  const target = document.getElementById(`portfolio-${type}`);
  if (target) target.classList.add("active");

  resetButtons("#portafolio");
  if (btn) btn.classList.add("active");

  const levels = document.getElementById("levels");
  if (levels) {
    levels.style.display = "flex";
  }

  const firstLevelBtn = document.querySelector(".level-btn");
  if (firstLevelBtn) {
    filterLevel("basico", firstLevelBtn);
  }
}

function filterLevel(level, btn) {
  document.querySelectorAll(".level-btn").forEach((b) => {
    b.classList.remove("active");
  });

  if (btn) btn.classList.add("active");

  const activePanel = document.querySelector("#portafolio .tab-panel.active");
  if (!activePanel) return;

  activePanel.querySelectorAll(".portfolio-card").forEach((card) => {
    card.style.display = card.dataset.level === level ? "block" : "none";
  });
}

function getLevelValueFromButton(button) {
  if (!button) return "basico";

  const text = button.textContent.trim().toLowerCase();
  if (text.includes("intermedio")) return "intermedio";
  if (text.includes("avanzado")) return "avanzado";
  return "basico";
}

/* =========================
   ADMIN PROYECTOS
========================= */

function toggleProjectAdmin() {
  const box = document.getElementById("projectUploadBox");
  if (!box) return;

  if (!projectAdminEnabled) {
    const password = prompt("Clave de administrador:");

    if (password !== PROJECT_ADMIN_PASSWORD) {
      alert("Clave incorrecta");
      return;
    }

    projectAdminEnabled = true;
    box.style.display = "block";
    alert("Modo administrador activado");
  } else {
    projectAdminEnabled = false;
    box.style.display = "none";
    alert("Modo administrador desactivado");
  }
}

/* =========================
   CARRITO
========================= */

function addToCart(name, price, category) {
  cart.push({ name, price, category });
  updateCartUI();

  const selectedService = document.getElementById("selectedService");
  if (selectedService) {
    selectedService.textContent = `Producto agregado: ${name}`;
  }

  const productoInput = document.getElementById("producto");
  if (productoInput && productoInput.value.trim() === "") {
    productoInput.value = name;
  }

  const contacto = document.getElementById("contacto");
  if (contacto) {
    contacto.scrollIntoView({ behavior: "smooth" });
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartUI();
}

function clearCart() {
  cart.length = 0;
  updateCartUI();

  const selectedService = document.getElementById("selectedService");
  if (selectedService) selectedService.textContent = "";

  const productoInput = document.getElementById("producto");
  if (productoInput) productoInput.value = "";
}

function updateCartUI() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const contactProductList = document.getElementById("contactProductList");
  const productoInput = document.getElementById("producto");
  const paypalStatus = document.getElementById("paypalStatus");
  const paypalContainer = document.getElementById("paypal-button-container");

  if (!cartItems || !cartTotal || !contactProductList) return;

  cartItems.innerHTML = "";
  contactProductList.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="cart-empty">Todavía no hay productos agregados.</div>';
    contactProductList.innerHTML = "<li>No hay productos agregados todavía.</li>";
    cartTotal.textContent = "Total: $0";

    if (productoInput) productoInput.value = "";

    if (paypalStatus) {
      paypalStatus.className = "paypal-note";
      paypalStatus.textContent = "Agrega productos al carrito para habilitar el pago con PayPal.";
    }

    if (paypalContainer) {
      paypalContainer.innerHTML = "";
    }

    return;
  }

  let total = 0;

  cart.forEach((item, index) => {
    total += Number(item.price || 0);

    const cartRow = document.createElement("div");
    cartRow.className = "cart-item";
    cartRow.innerHTML = `
      <div class="cart-item-info">
        <strong>${escapeHtml(item.name)}</strong>
        <span>${escapeHtml(item.category)} · $${escapeHtml(String(item.price))}</span>
      </div>
      <button type="button" class="btn btn-dark" onclick="removeFromCart(${index})">Quitar</button>
    `;
    cartItems.appendChild(cartRow);

    const li = document.createElement("li");
    li.textContent = `${item.name} - $${item.price}`;
    contactProductList.appendChild(li);
  });

  cartTotal.textContent = `Total: $${total.toFixed(2)}`;

  if (productoInput) {
    productoInput.value = cart[0].name;
  }

  if (paypalStatus) {
    paypalStatus.className = "paypal-note";
    paypalStatus.textContent = "Puedes pagar ahora con PayPal.";
  }

  if (typeof paypal !== "undefined" && paypalContainer) {
    paypalContainer.innerHTML = "";
    renderPayPalButtons();
  }
}

function sendToWhatsApp(event) {
  event.preventDefault();

  const nombre = document.getElementById("nombre")?.value.trim() || "";
  const correo = document.getElementById("correo")?.value.trim() || "";
  const numero = document.getElementById("numero")?.value.trim() || "";
  const producto = document.getElementById("producto")?.value.trim() || "";
  const mensaje = document.getElementById("mensaje")?.value.trim() || "";

  let productosTexto = "Sin productos agregados";
  let total = 0;

  if (cart.length > 0) {
    productosTexto = cart
      .map((item) => {
        total += Number(item.price || 0);
        return `- ${item.name} ($${item.price})`;
      })
      .join("%0A");
  }

  const texto =
    "Hola, quiero solicitar información sobre estos servicios.%0A%0A" +
    `Nombre: ${nombre}%0A` +
    `Correo: ${correo}%0A` +
    `Número: ${numero}%0A` +
    `Producto principal: ${producto}%0A%0A` +
    `Carrito:%0A${productosTexto}%0A%0A` +
    `Total: $${total}%0A%0A` +
    `Mensaje: ${mensaje}`;

  window.open(`https://wa.me/50689854340?text=${texto}`, "_blank");
}

/* =========================
   SUBIR PROYECTOS
========================= */

function clearUploadInputs() {
  const projectType = document.getElementById("projectType");
  const projectLevel = document.getElementById("projectLevel");
  const projectTitle = document.getElementById("projectTitle");
  const projectDesc = document.getElementById("projectDesc");
  const projectFiles = document.getElementById("projectFiles");

  if (projectType) projectType.value = "excel";
  if (projectLevel) projectLevel.value = "basico";
  if (projectTitle) projectTitle.value = "";
  if (projectDesc) projectDesc.value = "";
  if (projectFiles) projectFiles.value = "";
}

function handleProjectUpload() {
  if (!projectAdminEnabled) {
    alert("Debes activar el acceso de administrador para subir proyectos.");
    return;
  }

  const type = document.getElementById("projectType")?.value || "excel";
  const level = document.getElementById("projectLevel")?.value || "basico";
  const titleInput = document.getElementById("projectTitle")?.value.trim() || "";
  const descInput = document.getElementById("projectDesc")?.value.trim() || "";
  const files = document.getElementById("projectFiles")?.files;

  if (!files || files.length === 0) {
    alert("Selecciona al menos un archivo.");
    return;
  }

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const fileName = file.name.toLowerCase();

    const title = titleInput || removeExtension(file.name);
    const description = descInput || defaultDescription(type, fileName);

    if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
      addExcelProject(file, title, description, level);
    } else if (
      fileName.endsWith(".png") ||
      fileName.endsWith(".jpg") ||
      fileName.endsWith(".jpeg") ||
      fileName.endsWith(".webp")
    ) {
      addImageProject(file, title, description, type, level);
    } else if (fileName.endsWith(".pbix")) {
      addPbixProject(file, title, description, level);
    } else {
      alert(`Formato no soportado: ${file.name}`);
    }
  }

  clearUploadInputs();
}

function removeExtension(filename) {
  return filename.replace(/\.[^/.]+$/, "");
}

function defaultDescription(type, fileName) {
  if (fileName.endsWith(".pbix")) {
    return "Archivo de proyecto Power BI agregado al portafolio.";
  }

  if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
    return "Archivo de Excel agregado al portafolio con vista previa de datos.";
  }

  if (type === "powerbi") {
    return "Vista previa visual de dashboard agregada al portafolio.";
  }

  return "Proyecto agregado al portafolio.";
}

function addExcelProject(file, title, description, level) {
  const reader = new FileReader();

  reader.onload = function (e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: "array" });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    const previewRows = rows.slice(0, 6);
    const tableHtml = buildExcelTable(previewRows);

    const article = document.createElement("article");
    article.className = "card portfolio-card portfolio-excel";
    article.dataset.level = level;
    article.innerHTML = `
      <div class="portfolio-icon">📗</div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(description)}</p>
      <div class="mini-note"><strong>Hoja detectada:</strong> ${escapeHtml(firstSheetName)}</div>
      <div class="portfolio-preview" style="padding:0; background:#fff; align-items:stretch;">
        <div class="excel-preview-wrap">${tableHtml}</div>
      </div>
      <div class="product-actions">
        <a href="${URL.createObjectURL(file)}" download="${escapeHtml(file.name)}" class="btn btn-primary">Descargar Excel</a>
      </div>
    `;

    const list = document.getElementById("portfolio-excel-list");
    if (list) list.prepend(article);

    const activeLevelBtn = document.querySelector(".level-btn.active");
    if (activeLevelBtn) {
      filterLevel(getLevelValueFromButton(activeLevelBtn), activeLevelBtn);
    }
  };

  reader.readAsArrayBuffer(file);
}

function addImageProject(file, title, description, type, level) {
  const url = URL.createObjectURL(file);
  const targetId = type === "powerbi" ? "portfolio-powerbi-list" : "portfolio-excel-list";
  const extraClass = type === "powerbi" ? "portfolio-bi" : "portfolio-excel";
  const icon = type === "powerbi" ? "📊" : "📗";

  const article = document.createElement("article");
  article.className = `card portfolio-card ${extraClass}`;
  article.dataset.level = level;
  article.innerHTML = `
    <div class="portfolio-icon">${icon}</div>
    <h3>${escapeHtml(title)}</h3>
    <p>${escapeHtml(description)}</p>
    <div class="portfolio-preview" style="padding:0;">
      <img src="${url}" alt="${escapeHtml(title)}">
    </div>
    <div class="product-actions">
      <button class="btn btn-primary" onclick="openDemo('${url}', '${escapeJs(title)}')">Ver demo interactivo</button>
    </div>
  `;

  const target = document.getElementById(targetId);
  if (target) target.prepend(article);

  const activeLevelBtn = document.querySelector(".level-btn.active");
  if (activeLevelBtn) {
    filterLevel(getLevelValueFromButton(activeLevelBtn), activeLevelBtn);
  }
}

function addPbixProject(file, title, description, level) {
  const url = URL.createObjectURL(file);

  const article = document.createElement("article");
  article.className = "card portfolio-card portfolio-bi";
  article.dataset.level = level;
  article.innerHTML = `
    <div class="portfolio-icon">📊</div>
    <h3>${escapeHtml(title)}</h3>
    <p>${escapeHtml(description)}</p>
    <div class="portfolio-preview">
      Archivo Power BI detectado.<br>
      El navegador no puede mostrar el dashboard .pbix directamente,<br>
      pero el proyecto quedó agregado al portafolio.
    </div>
    <div class="product-actions">
      <a href="${url}" download="${escapeHtml(file.name)}" class="btn btn-primary">Descargar PBIX</a>
    </div>
  `;

  const list = document.getElementById("portfolio-powerbi-list");
  if (list) list.prepend(article);

  const activeLevelBtn = document.querySelector(".level-btn.active");
  if (activeLevelBtn) {
    filterLevel(getLevelValueFromButton(activeLevelBtn), activeLevelBtn);
  }
}

function buildExcelTable(rows) {
  if (!rows || rows.length === 0) {
    return '<div style="padding:16px; color:#666;">No se pudo generar vista previa.</div>';
  }

  let html = '<table class="excel-preview-table">';

  rows.forEach((row, rowIndex) => {
    html += "<tr>";
    row.forEach((cell) => {
      const tag = rowIndex === 0 ? "th" : "td";
      html += `<${tag}>${escapeHtml(String(cell ?? ""))}</${tag}>`;
    });
    html += "</tr>";
  });

  html += "</table>";
  return html;
}

/* =========================
   MODALES
========================= */

function openDemo(imageSrc, title) {
  const demoImage = document.getElementById("demoImage");
  const demoTitle = document.getElementById("demoTitle");
  const demoModal = document.getElementById("demoModal");

  if (demoImage) demoImage.src = imageSrc;
  if (demoTitle) demoTitle.textContent = title;
  if (demoModal) demoModal.classList.add("active");

  document.body.style.overflow = "hidden";
}

function closeDemo() {
  const demoModal = document.getElementById("demoModal");
  if (demoModal) demoModal.classList.remove("active");
  document.body.style.overflow = "auto";
}

function closePdf() {
  const pdfModal = document.getElementById("pdfModal");
  const pdfViewer = document.getElementById("pdfViewer");
  const pdfOpenNewTab = document.getElementById("pdfOpenNewTab");

  if (pdfModal) pdfModal.classList.remove("active");
  if (pdfViewer) pdfViewer.src = "";
  if (pdfOpenNewTab) pdfOpenNewTab.href = "#";

  document.body.style.overflow = "auto";
}

/* =========================
   UTILIDADES
========================= */

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function escapeJs(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

function getCartTotalAmount() {
  return cart.reduce((sum, item) => sum + Number(item.price || 0), 0).toFixed(2);
}

/* =========================
   PAYPAL
========================= */

function renderPayPalButtons() {
  if (typeof paypal === "undefined") return;
  if (cart.length === 0) return;

  paypal.Buttons({
    createOrder: function (data, actions) {
      return actions.order.create({
        purchase_units: [
          {
            amount: {
              value: getCartTotalAmount(),
            },
          },
        ],
      });
    },

    onApprove: function (data, actions) {
      return actions.order.capture().then(function () {
        const paypalStatus = document.getElementById("paypalStatus");
        if (paypalStatus) {
          paypalStatus.className = "paypal-success";
          paypalStatus.textContent = "Pago completado con éxito.";
        }
        clearCart();
      });
    },

    onCancel: function () {
      const paypalStatus = document.getElementById("paypalStatus");
      if (paypalStatus) {
        paypalStatus.className = "paypal-note";
        paypalStatus.textContent = "El pago fue cancelado.";
      }
    },

    onError: function (err) {
      console.error(err);
      const paypalStatus = document.getElementById("paypalStatus");
      if (paypalStatus) {
        paypalStatus.className = "paypal-error";
        paypalStatus.textContent = "Ocurrió un error con PayPal.";
      }
    },
  }).render("#paypal-button-container");
}

/* =========================
   CERTIFICADOS
========================= */

function toggleCertificateAdmin() {
  const certificateUploadBox = document.getElementById("certificateUploadBox");
  if (!certificateUploadBox) return;

  if (!certificateAdminEnabled) {
    const password = prompt("Ingresa la clave de administrador para certificados:");
    if (password !== CERT_ADMIN_PASSWORD) {
      alert("Clave incorrecta.");
      return;
    }

    certificateAdminEnabled = true;
    certificateUploadBox.style.display = "block";
    renderDynamicCertificates();
    alert("Modo administrador de certificados activado.");
  } else {
    certificateAdminEnabled = false;
    certificateUploadBox.style.display = "none";
    renderDynamicCertificates();
    alert("Modo administrador de certificados desactivado.");
  }
}

function clearCertificateInputs() {
  const certTitle = document.getElementById("certTitle");
  const certInstitution = document.getElementById("certInstitution");
  const certDate = document.getElementById("certDate");
  const certCategory = document.getElementById("certCategory");
  const certDesc = document.getElementById("certDesc");
  const certPdf = document.getElementById("certPdf");

  if (certTitle) certTitle.value = "";
  if (certInstitution) certInstitution.value = "";
  if (certDate) certDate.value = "";
  if (certCategory) certCategory.value = "excel-card";
  if (certDesc) certDesc.value = "";
  if (certPdf) certPdf.value = "";
}

function getCertificatesFromStorage() {
  try {
    return JSON.parse(localStorage.getItem("myCertificates")) || [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

function saveCertificatesToStorage(certificates) {
  localStorage.setItem("myCertificates", JSON.stringify(certificates));
}

function handleCertificateUpload() {
  if (!certificateAdminEnabled) {
    alert("Debes activar el modo administrador de certificados.");
    return;
  }

  const title = document.getElementById("certTitle")?.value.trim() || "";
  const institution = document.getElementById("certInstitution")?.value.trim() || "";
  const date = document.getElementById("certDate")?.value.trim() || "";
  const category = document.getElementById("certCategory")?.value || "neutral-card";
  const desc = document.getElementById("certDesc")?.value.trim() || "";
  const pdfInput = document.getElementById("certPdf");
  const file = pdfInput?.files?.[0];

  if (!title || !institution || !date || !desc || !file) {
    alert("Completa todos los campos y selecciona un PDF.");
    return;
  }

  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    alert("Solo se permiten archivos PDF.");
    return;
  }

  const reader = new FileReader();

  reader.onload = function (e) {
    const certificates = getCertificatesFromStorage();

    const newCertificate = {
      id: Date.now(),
      title,
      institution,
      date,
      category,
      desc,
      pdfUrl: e.target?.result || "",
      fileName: file.name,
    };

    certificates.unshift(newCertificate);
    saveCertificatesToStorage(certificates);
    renderDynamicCertificates();
    clearCertificateInputs();

    alert("Certificado PDF subido correctamente.");
  };

  reader.readAsDataURL(file);
}

function renderDynamicCertificates() {
  const certificatesList = document.getElementById("certificatesList");
  if (!certificatesList) return;

  certificatesList.querySelectorAll(".dynamic-certificate").forEach((item) => {
    item.remove();
  });

  const certificates = getCertificatesFromStorage();

  certificates.forEach((cert) => {
    const article = document.createElement("article");
    article.className = `card cert-card dynamic-certificate compact-certificate ${cert.category}`;

    article.innerHTML = `
      <div class="cert-icon">📄</div>
      <h3>${escapeHtml(cert.title)}</h3>
      <p>${escapeHtml(cert.desc)}</p>
      <div class="product-actions compact-actions">
        <button class="btn btn-primary compact-btn" onclick="openCertificatePdf(${Number(cert.id)})">
          Título
        </button>
        ${
          certificateAdminEnabled
            ? `<button class="btn btn-soft compact-btn" onclick="deleteCertificate(${Number(cert.id)})">Eliminar</button>`
            : ""
        }
      </div>
    `;

    certificatesList.prepend(article);
  });
}

function openCertificatePdf(certId) {
  const certificates = getCertificatesFromStorage();
  const certificate = certificates.find((item) => Number(item.id) === Number(certId));

  if (!certificate) {
    alert("No se encontró el PDF.");
    return;
  }

  const pdfViewer = document.getElementById("pdfViewer");
  const pdfModal = document.getElementById("pdfModal");
  const pdfTitle = document.getElementById("pdfTitle");
  const pdfOpenNewTab = document.getElementById("pdfOpenNewTab");

  if (pdfTitle) {
    pdfTitle.textContent = certificate.title || "Documento PDF";
  }

  if (pdfViewer) {
    pdfViewer.src = certificate.pdfUrl;
  }

  if (pdfOpenNewTab) {
    pdfOpenNewTab.href = certificate.pdfUrl;
  }

  if (pdfModal) {
    pdfModal.classList.add("active");
  }

  document.body.style.overflow = "hidden";
}

function deleteCertificate(certId) {
  if (!certificateAdminEnabled) {
    alert("Debes activar el modo administrador.");
    return;
  }

  const confirmDelete = confirm("¿Seguro que deseas eliminar este certificado?");
  if (!confirmDelete) return;

  const certificates = getCertificatesFromStorage().filter(
    (item) => Number(item.id) !== Number(certId)
  );

  saveCertificatesToStorage(certificates);
  renderDynamicCertificates();
}

/* =========================
   INICIO
========================= */

document.addEventListener("DOMContentLoaded", function () {
  updateCartUI();
  renderDynamicCertificates();

  const demoModal = document.getElementById("demoModal");
  if (demoModal) {
    demoModal.addEventListener("click", function (e) {
      if (e.target.id === "demoModal") {
        closeDemo();
      }
    });
  }

  const pdfModal = document.getElementById("pdfModal");
  if (pdfModal) {
    pdfModal.addEventListener("click", function (e) {
      if (e.target.id === "pdfModal") {
        closePdf();
      }
    });
  }

  const levels = document.getElementById("levels");
  if (levels) {
    levels.style.display = "flex";
  }

  const firstTabBtn = document.querySelector("#portafolio .tab-btn.active");
  if (firstTabBtn) {
    showPortfolio("excel", firstTabBtn);
  }
});