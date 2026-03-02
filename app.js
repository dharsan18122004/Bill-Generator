// Storage keys
const PRODUCTS_KEY = "grocery_products";
const SALES_KEY = "grocery_sales";

// In-memory state
let products = [];
let cartItems = [];
let sales = [];

// DOM elements
const sectionIds = ["billing-section", "report-section", "menu-section"];
const navTabs = document.querySelectorAll(".nav-tab");

const productGridEl = document.getElementById("product-grid");
const cartBodyEl = document.getElementById("cart-body");
const cartTotalEl = document.getElementById("cart-total");

const payNowBtn = document.getElementById("pay-now-btn");
const printBillBtn = document.getElementById("print-bill-btn");
const clearCartBtn = document.getElementById("clear-cart-btn");

const qrModalEl = document.getElementById("qr-modal");
const qrAmountEl = document.getElementById("qr-amount");
const markPaidBtn = document.getElementById("mark-paid-btn");
const closeQrBtn = document.getElementById("close-qr-btn");

const saleDetailsModalEl = document.getElementById("sale-details-modal");
const saleDetailsBodyEl = document.getElementById("sale-details-body");
const closeSaleDetailsBtn = document.getElementById("close-sale-details-btn");

const printAreaEl = document.getElementById("print-area");
const printBodyEl = document.getElementById("print-body");
const printTotalEl = document.getElementById("print-total");
const printDateTimeEl = document.getElementById("print-date-time");

// Report elements
const reportMonthInput = document.getElementById("report-month-input");
const reportTotalOrdersEl = document.getElementById("report-total-orders");
const reportTotalAmountEl = document.getElementById("report-total-amount");
const reportBodyEl = document.getElementById("report-body");

// Menu / CRUD elements
const menuBodyEl = document.getElementById("menu-body");
const menuFormEl = document.getElementById("menu-form");
const menuFormTitleEl = document.getElementById("menu-form-title");
const menuIdInput = document.getElementById("menu-id");
const menuNameInput = document.getElementById("menu-name");
const menuCategoryInput = document.getElementById("menu-category");
const menuPriceInput = document.getElementById("menu-price");
const menuUnitInput = document.getElementById("menu-unit");
const menuColorInput = document.getElementById("menu-color");
const menuImageInput = document.getElementById("menu-image");
const menuResetBtn = document.getElementById("menu-reset-btn");

// ---------- Utilities ----------

function formatCurrency(amount) {
  return `₹${amount.toFixed(2)}`;
}

function saveProducts() {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function loadProducts() {
  const raw = localStorage.getItem(PRODUCTS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveSales() {
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

function loadSales() {
  const raw = localStorage.getItem(SALES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function ensureSeedProducts() {
  const existing = loadProducts();
  if (existing && Array.isArray(existing) && existing.length > 0) {
    products = existing;
    return;
  }

  products = [
    {
      id: "milk-green",
      name: "Milk - Green",
      category: "milk",
      price: 50,
      unit: "1 L",
      imageUrl: "",
      colorTag: "green",
    },
    {
      id: "milk-blue",
      name: "Milk - Blue",
      category: "milk",
      price: 52,
      unit: "1 L",
      imageUrl: "",
      colorTag: "blue",
    },
    {
      id: "milk-orange",
      name: "Milk - Orange",
      category: "milk",
      price: 54,
      unit: "1 L",
      imageUrl: "",
      colorTag: "orange",
    },
    {
      id: "marie-gold",
      name: "Marie Gold Biscuit",
      category: "biscuit",
      price: 30,
      unit: "1 packet",
      imageUrl: "",
      colorTag: "neutral",
    },
    {
      id: "marie-light",
      name: "Marie Light Biscuit",
      category: "biscuit",
      price: 32,
      unit: "1 packet",
      imageUrl: "",
      colorTag: "neutral",
    },
    {
      id: "milk-biscuit",
      name: "Milk Biscuit",
      category: "biscuit",
      price: 28,
      unit: "1 packet",
      imageUrl: "",
      colorTag: "neutral",
    },
    {
      id: "milk-classic-biscuit",
      name: "Milk Classic Biscuit",
      category: "biscuit",
      price: 35,
      unit: "1 packet",
      imageUrl: "",
      colorTag: "neutral",
    },
    {
      id: "egg",
      name: "Egg",
      category: "other",
      price: 6,
      unit: "1 piece",
      imageUrl: "",
      colorTag: "neutral",
    },
    {
      id: "atta",
      name: "Atta Flour",
      category: "other",
      price: 60,
      unit: "1 kg",
      imageUrl: "",
      colorTag: "neutral",
    },
  ];

  saveProducts();
}

// ---------- Rendering ----------

function renderProducts() {
  productGridEl.innerHTML = "";
  products.forEach((p) => {
    const card = document.createElement("button");
    card.className = "product-card";

    if (p.category === "milk") {
      if (p.colorTag === "green") card.classList.add("milk-green");
      else if (p.colorTag === "blue") card.classList.add("milk-blue");
      else if (p.colorTag === "orange") card.classList.add("milk-orange");
    }

    card.addEventListener("click", () => addToCart(p.id));

    const header = document.createElement("div");
    header.className = "product-header";

    const image = document.createElement("div");
    image.className = "product-image";
    if (p.imageUrl) {
      const img = document.createElement("img");
      img.src = p.imageUrl;
      img.alt = p.name;
      image.appendChild(img);
    } else {
      image.textContent = p.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 3)
        .toUpperCase();
    }

    const nameWrap = document.createElement("div");
    const name = document.createElement("div");
    name.className = "product-name";
    name.textContent = p.name;
    const unit = document.createElement("div");
    unit.className = "product-unit";
    unit.textContent = p.unit || "";
    nameWrap.appendChild(name);
    nameWrap.appendChild(unit);

    header.appendChild(image);
    header.appendChild(nameWrap);

    const footer = document.createElement("div");
    footer.className = "product-footer";
    const price = document.createElement("div");
    price.className = "product-price";
    price.textContent = formatCurrency(p.price);

    const pill = document.createElement("span");
    pill.className = "pill " + (p.category || "other");
    pill.textContent = p.category || "other";

    footer.appendChild(price);
    footer.appendChild(pill);

    card.appendChild(header);
    card.appendChild(footer);

    productGridEl.appendChild(card);
  });
}

function renderCart() {
  cartBodyEl.innerHTML = "";
  let total = 0;

  cartItems.forEach((item) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = item.name;

    const qtyTd = document.createElement("td");
    const controls = document.createElement("div");
    controls.className = "qty-controls";
    const minusBtn = document.createElement("button");
    minusBtn.className = "qty-btn";
    minusBtn.textContent = "-";
    minusBtn.addEventListener("click", () =>
      updateCartQuantity(item.productId, item.quantity - 1)
    );
    const qtyVal = document.createElement("span");
    qtyVal.className = "qty-value";
    qtyVal.textContent = item.quantity;
    const plusBtn = document.createElement("button");
    plusBtn.className = "qty-btn";
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () =>
      updateCartQuantity(item.productId, item.quantity + 1)
    );
    controls.appendChild(minusBtn);
    controls.appendChild(qtyVal);
    controls.appendChild(plusBtn);
    qtyTd.appendChild(controls);

    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(item.price);

    const lineTotal = item.price * item.quantity;
    total += lineTotal;

    const totalTd = document.createElement("td");
    totalTd.textContent = formatCurrency(lineTotal);

    const removeTd = document.createElement("td");
    const removeBtn = document.createElement("button");
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", () => removeFromCart(item.productId));
    removeTd.appendChild(removeBtn);

    tr.appendChild(nameTd);
    tr.appendChild(qtyTd);
    tr.appendChild(priceTd);
    tr.appendChild(totalTd);
    tr.appendChild(removeTd);

    cartBodyEl.appendChild(tr);
  });

  cartTotalEl.textContent = formatCurrency(total);
}

function renderReport() {
  const monthVal = reportMonthInput.value;
  if (!monthVal) {
    reportBodyEl.innerHTML = "";
    reportTotalOrdersEl.textContent = "0";
    reportTotalAmountEl.textContent = formatCurrency(0);
    return;
  }
  const [year, month] = monthVal.split("-");
  const prefix = `${year}-${month}`;

  const filtered = sales.filter((s) => s.date.startsWith(prefix));
  reportBodyEl.innerHTML = "";

  let totalAmount = 0;

  filtered.forEach((sale) => {
    totalAmount += sale.totalAmount;
    const tr = document.createElement("tr");
    const dateTd = document.createElement("td");
    dateTd.textContent = sale.timestampReadable;

    const countTd = document.createElement("td");
    countTd.textContent = sale.items.length;

    const totalTd = document.createElement("td");
    totalTd.textContent = formatCurrency(sale.totalAmount);

    const detailsTd = document.createElement("td");
    const detailsBtn = document.createElement("button");
    detailsBtn.className = "details-link";
    detailsBtn.textContent = "View";
    detailsBtn.addEventListener("click", () => openSaleDetails(sale));
    detailsTd.appendChild(detailsBtn);

    tr.appendChild(dateTd);
    tr.appendChild(countTd);
    tr.appendChild(totalTd);
    tr.appendChild(detailsTd);

    reportBodyEl.appendChild(tr);
  });

  reportTotalOrdersEl.textContent = filtered.length.toString();
  reportTotalAmountEl.textContent = formatCurrency(totalAmount);
}

function renderMenuTable() {
  menuBodyEl.innerHTML = "";
  products.forEach((p) => {
    const tr = document.createElement("tr");
    const nameTd = document.createElement("td");
    nameTd.textContent = p.name;
    const categoryTd = document.createElement("td");
    categoryTd.textContent = p.category;
    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(p.price);
    const colorTd = document.createElement("td");
    colorTd.textContent = p.colorTag || "neutral";

    const actionsTd = document.createElement("td");
    const editBtn = document.createElement("button");
    editBtn.className = "details-link";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => loadProductIntoForm(p.id));
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "remove-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteProduct(p.id));
    actionsTd.appendChild(editBtn);
    actionsTd.appendChild(deleteBtn);

    tr.appendChild(nameTd);
    tr.appendChild(categoryTd);
    tr.appendChild(priceTd);
    tr.appendChild(colorTd);
    tr.appendChild(actionsTd);

    menuBodyEl.appendChild(tr);
  });
}

// ---------- Cart operations ----------

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cartItems.find((c) => c.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cartItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  }
  renderCart();
}

function updateCartQuantity(productId, newQty) {
  const item = cartItems.find((c) => c.productId === productId);
  if (!item) return;
  if (newQty <= 0) {
    cartItems = cartItems.filter((c) => c.productId !== productId);
  } else {
    item.quantity = newQty;
  }
  renderCart();
}

function removeFromCart(productId) {
  cartItems = cartItems.filter((c) => c.productId !== productId);
  renderCart();
}

function clearCart(confirmNeeded = true) {
  if (confirmNeeded) {
    const ok = window.confirm("Clear cart?");
    if (!ok) return;
  }
  cartItems = [];
  renderCart();
}

function getCartTotal() {
  return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// ---------- Sales / billing ----------

function recordSale() {
  if (cartItems.length === 0) {
    alert("Cart is empty.");
    return null;
  }
  const total = getCartTotal();
  const now = new Date();
  const id = `sale-${now.getTime()}`;
  const date = now.toISOString().slice(0, 10);

  const timestampReadable = now.toLocaleString();

  const sale = {
    id,
    timestamp: now.toISOString(),
    timestampReadable,
    date,
    items: cartItems.map((i) => ({
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      lineTotal: i.price * i.quantity,
    })),
    totalAmount: total,
  };

  sales.push(sale);
  saveSales();
  return sale;
}

function openQrModal() {
  const total = getCartTotal();
  if (total === 0) {
    alert("Cart is empty.");
    return;
  }
  qrAmountEl.textContent = formatCurrency(total);
  qrModalEl.classList.remove("hidden");
}

function closeQrModal() {
  qrModalEl.classList.add("hidden");
}

function openSaleDetails(sale) {
  saleDetailsBodyEl.innerHTML = "";
  sale.items.forEach((item) => {
    const tr = document.createElement("tr");
    const nameTd = document.createElement("td");
    nameTd.textContent = item.name;
    const qtyTd = document.createElement("td");
    qtyTd.textContent = item.quantity;
    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(item.price);
    const totalTd = document.createElement("td");
    totalTd.textContent = formatCurrency(item.lineTotal);
    tr.appendChild(nameTd);
    tr.appendChild(qtyTd);
    tr.appendChild(priceTd);
    tr.appendChild(totalTd);
    saleDetailsBodyEl.appendChild(tr);
  });
  saleDetailsModalEl.classList.remove("hidden");
}

function closeSaleDetailsModal() {
  saleDetailsModalEl.classList.add("hidden");
}

function preparePrintArea() {
  const total = getCartTotal();
  if (total === 0) {
    alert("Cart is empty.");
    return false;
  }
  printBodyEl.innerHTML = "";
  cartItems.forEach((item) => {
    const tr = document.createElement("tr");
    const nameTd = document.createElement("td");
    nameTd.textContent = item.name;
    const qtyTd = document.createElement("td");
    qtyTd.textContent = item.quantity;
    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(item.price);
    const totalTd = document.createElement("td");
    totalTd.textContent = formatCurrency(item.price * item.quantity);
    tr.appendChild(nameTd);
    tr.appendChild(qtyTd);
    tr.appendChild(priceTd);
    tr.appendChild(totalTd);
    printBodyEl.appendChild(tr);
  });
  printTotalEl.textContent = formatCurrency(total);
  printDateTimeEl.textContent = new Date().toLocaleString();
  return true;
}

// ---------- Menu CRUD ----------

function resetMenuForm() {
  menuIdInput.value = "";
  menuNameInput.value = "";
  menuCategoryInput.value = "milk";
  menuPriceInput.value = "";
  menuUnitInput.value = "";
  menuColorInput.value = "green";
  menuImageInput.value = "";
  menuFormTitleEl.textContent = "Add / Edit Item";
}

function loadProductIntoForm(productId) {
  const p = products.find((pr) => pr.id === productId);
  if (!p) return;
  menuIdInput.value = p.id;
  menuNameInput.value = p.name;
  menuCategoryInput.value = p.category || "other";
  menuPriceInput.value = p.price;
  menuUnitInput.value = p.unit || "";
  menuColorInput.value = p.colorTag || "neutral";
  menuImageInput.value = p.imageUrl || "";
  menuFormTitleEl.textContent = "Edit Item";
}

function deleteProduct(productId) {
  const ok = window.confirm("Delete this item from menu?");
  if (!ok) return;
  products = products.filter((p) => p.id !== productId);
  saveProducts();
  cartItems = cartItems.filter((c) => c.productId !== productId);
  renderProducts();
  renderCart();
  renderMenuTable();
}

function onMenuFormSubmit(event) {
  event.preventDefault();
  const name = menuNameInput.value.trim();
  const category = menuCategoryInput.value;
  const price = parseFloat(menuPriceInput.value);
  const unit = menuUnitInput.value.trim();
  const colorTag = menuColorInput.value;
  const imageUrl = menuImageInput.value.trim();

  if (!name || Number.isNaN(price) || price < 0) {
    alert("Please enter valid name and price.");
    return;
  }

  const existingId = menuIdInput.value;
  if (existingId) {
    const p = products.find((pr) => pr.id === existingId);
    if (!p) return;
    p.name = name;
    p.category = category;
    p.price = price;
    p.unit = unit || "";
    p.colorTag = colorTag || "neutral";
    p.imageUrl = imageUrl || "";
  } else {
    const id =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
    products.push({
      id,
      name,
      category,
      price,
      unit: unit || "",
      imageUrl: imageUrl || "",
      colorTag: colorTag || "neutral",
    });
  }

  saveProducts();
  renderProducts();
  renderMenuTable();
  resetMenuForm();
}

// ---------- Navigation ----------

function switchSection(sectionId) {
  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === sectionId) el.classList.add("visible");
    else el.classList.remove("visible");
  });

  navTabs.forEach((tab) => {
    const target = tab.getAttribute("data-section");
    if (target === sectionId) tab.classList.add("active");
    else tab.classList.remove("active");
  });
}

// ---------- Init ----------

function init() {
  ensureSeedProducts();
  sales = loadSales();

  renderProducts();
  renderCart();
  renderMenuTable();

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  reportMonthInput.value = `${yyyy}-${mm}`;
  renderReport();

  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const section = tab.getAttribute("data-section");
      if (section) switchSection(section);
      if (section === "report-section") {
        renderReport();
      }
    });
  });

  payNowBtn.addEventListener("click", () => {
    openQrModal();
  });

  printBillBtn.addEventListener("click", () => {
    if (!preparePrintArea()) return;
    recordSale();
    window.print();
    clearCart(false);
    renderReport();
  });

  clearCartBtn.addEventListener("click", () => clearCart(true));

  markPaidBtn.addEventListener("click", () => {
    const sale = recordSale();
    if (!sale) return;
    closeQrModal();
    clearCart(false);
    renderReport();
  });

  closeQrBtn.addEventListener("click", () => closeQrModal());
  qrModalEl.addEventListener("click", (e) => {
    if (e.target === qrModalEl || e.target.classList.contains("modal-backdrop")) {
      closeQrModal();
    }
  });

  closeSaleDetailsBtn.addEventListener("click", () => closeSaleDetailsModal());
  saleDetailsModalEl.addEventListener("click", (e) => {
    if (
      e.target === saleDetailsModalEl ||
      e.target.classList.contains("modal-backdrop")
    ) {
      closeSaleDetailsModal();
    }
  });

  reportMonthInput.addEventListener("change", () => renderReport());

  menuFormEl.addEventListener("submit", onMenuFormSubmit);
  menuResetBtn.addEventListener("click", () => resetMenuForm());
}

document.addEventListener("DOMContentLoaded", init);

