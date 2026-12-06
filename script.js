// North Star Bakery - Touchstone 4 Interactivity, Validation & Storage

// Array 1: Product catalog (array of objects)
const bakeryCatalog = [
  {
    id: "signature-loaf",
    name: "North Star Signature Loaf",
    category: "breads",
    price: 9,
    description: "36-hour cold-fermented heritage wheat sourdough."
  },
  {
    id: "rosemary-focaccia",
    name: "Rosemary Sea Salt Focaccia",
    category: "breads",
    price: 8,
    description: "Olive oil crusted focaccia with fresh garden rosemary."
  },
  {
    id: "seeded-rye",
    name: "Seeded Rye Loaf",
    category: "breads",
    price: 11,
    description: "Hearty dark rye topped with toasted sunflower and flax seeds."
  },
  {
    id: "butter-croissant",
    name: "Butter Croissant",
    category: "pastries",
    price: 4,
    description: "Flaky, golden laminated pastry made with cultured butter."
  },
  {
    id: "pain-au-chocolat",
    name: "Pain au Chocolat",
    category: "pastries",
    price: 5,
    description: "Crisp croissant dough wrapped around dark chocolate batons."
  },
  {
    id: "almond-bostock",
    name: "Almond Bostock",
    category: "pastries",
    price: 6,
    description: "Brioche soaked in orange blossom syrup with almond frangipane."
  },
  {
    id: "seasonal-layer-cake",
    name: "Seasonal Layer Cake (8-inch)",
    category: "cakes",
    price: 65,
    description: "Three-layer sponge with seasonal fruit compote and buttercream."
  },
  {
    id: "honey-chamomile-cake",
    name: "Honey Chamomile Celebration Cake",
    category: "cakes",
    price: 85,
    description: "Custom neighborhood celebration cake with local wildflower honey."
  }
];

// Array 2: Active pre-order tray (array of objects)
let preOrderTray = [];

// Storage keys
const TRAY_STORAGE_KEY = "northStarPreOrder";
const CATEGORY_STORAGE_KEY = "northStarCategory";
const CUSTOMER_STORAGE_KEY = "northStarCustomer";

// --- Storage Helpers ---
function loadTrayFromStorage() {
  try {
    const saved = localStorage.getItem(TRAY_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveTrayToStorage() {
  localStorage.setItem(TRAY_STORAGE_KEY, JSON.stringify(preOrderTray));
}

// --- Products Page Logic ---
function renderCatalog(category) {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;

  const filtered =
    category === "all"
      ? bakeryCatalog
      : bakeryCatalog.filter((item) => item.category === category);

  grid.innerHTML = "";
  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "catalog-card";
    card.innerHTML = `
      <h3>${item.name}</h3>
      <p class="catalog-price">$${item.price}</p>
      <p>${item.description}</p>
      <button type="button" class="add-tray-btn" data-id="${item.id}">
        Add to Pre-Order List
      </button>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll(".add-tray-btn").forEach((btn) => {
    btn.addEventListener("click", () => addItemToTray(btn.dataset.id));
  });
}

function addItemToTray(productId) {
  const product = bakeryCatalog.find((p) => p.id === productId);
  if (!product) return;

  const existing = preOrderTray.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    preOrderTray.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  saveTrayToStorage();
  renderTraySummary();
}

function clearTray() {
  preOrderTray = [];
  saveTrayToStorage();
  renderTraySummary();
}

function renderTraySummary() {
  const summaryEl = document.getElementById("tray-summary");
  if (!summaryEl) return;

  if (preOrderTray.length === 0) {
    summaryEl.innerHTML = "<p>Your pre-order list is empty. Add items above to estimate your order.</p>";
    return;
  }

  const totalItems = preOrderTray.reduce((sum, item) => sum + item.qty, 0);
  const totalCost = preOrderTray.reduce((sum, item) => sum + item.price * item.qty, 0);

  const listHtml = preOrderTray
    .map((item) => `<li>${item.qty}x ${item.name} ($${item.price * item.qty})</li>`)
    .join("");

  summaryEl.innerHTML = `
    <ul>${listHtml}</ul>
    <p><strong>${totalItems} item(s)</strong> — Estimated Total: <strong>$${totalCost}</strong></p>
    <div class="tray-actions">
      <a href="contact.html" class="tray-link-btn">Continue to Pre-Order Form</a>
      <button type="button" id="clear-tray-btn" class="clear-btn">Clear List</button>
    </div>
  `;

  const clearBtn = document.getElementById("clear-tray-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearTray);
  }
}

function initProductsPage() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  if (filterButtons.length === 0) return;

  preOrderTray = loadTrayFromStorage();
  const savedCategory = localStorage.getItem(CATEGORY_STORAGE_KEY) || "all";

  filterButtons.forEach((btn) => {
    if (btn.dataset.category === savedCategory) {
      btn.classList.add("active");
    }
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const selected = btn.dataset.category;
      localStorage.setItem(CATEGORY_STORAGE_KEY, selected);
      renderCatalog(selected);
    });
  });

  renderCatalog(savedCategory);
  renderTraySummary();
}

// --- Contact Page Validation & Storage ---
function showFieldError(fieldId, message) {
  const errorEl = document.getElementById(`${fieldId}-error`);
  const inputEl = document.getElementById(fieldId);
  if (errorEl) errorEl.textContent = message;
  if (inputEl) inputEl.classList.toggle("input-invalid", Boolean(message));
}

function validateOrderForm() {
  let isValid = true;

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const requestType = document.getElementById("request-type").value;
  const pickupDate = document.getElementById("pickup-date").value;
  const items = document.getElementById("items").value.trim();

  if (name.length < 2) {
    showFieldError("name", "Please enter your full name (at least 2 characters).");
    isValid = false;
  } else {
    showFieldError("name", "");
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showFieldError("email", "Please enter a valid email address (e.g., name@example.com).");
    isValid = false;
  } else {
    showFieldError("email", "");
  }

  if (!requestType) {
    showFieldError("request-type", "Please select a request type.");
    isValid = false;
  } else {
    showFieldError("request-type", "");
  }

  if (!pickupDate) {
    showFieldError("pickup-date", "Please choose a preferred pickup date.");
    isValid = false;
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosen = new Date(`${pickupDate}T00:00:00`);
    if (chosen < today) {
      showFieldError("pickup-date", "Pickup date cannot be in the past.");
      isValid = false;
    } else if (chosen.getDay() === 1) {
      showFieldError("pickup-date", "We are closed on Mondays. Please pick Tuesday–Sunday.");
      isValid = false;
    } else {
      showFieldError("pickup-date", "");
    }
  }

  if (items.length < 5) {
    showFieldError("items", "Please describe the items or question (at least 5 characters).");
    isValid = false;
  } else {
    showFieldError("items", "");
  }

  return isValid;
}

function restoreContactData() {
  const noticeEl = document.getElementById("storage-notice");
  const restoredParts = [];

  const savedTray = loadTrayFromStorage();
  const itemsEl = document.getElementById("items");
  if (savedTray.length > 0 && itemsEl && !itemsEl.value.trim()) {
    itemsEl.value = savedTray.map((i) => `${i.qty}x ${i.name}`).join(", ");
    const reqTypeEl = document.getElementById("request-type");
    if (reqTypeEl) reqTypeEl.value = "pre-order";
    restoredParts.push("your pre-order list");
  }

  try {
    const savedCustomer = JSON.parse(localStorage.getItem(CUSTOMER_STORAGE_KEY) || "null");
    if (savedCustomer) {
      if (savedCustomer.name) document.getElementById("name").value = savedCustomer.name;
      if (savedCustomer.email) document.getElementById("email").value = savedCustomer.email;
      if (savedCustomer.allergies) document.getElementById("allergies").value = savedCustomer.allergies;
      restoredParts.push("your saved contact details");
    }
  } catch {
    // Ignore malformed storage
  }

  if (noticeEl && restoredParts.length > 0) {
    noticeEl.textContent = `Restored ${restoredParts.join(" and ")} from your browser.`;
    noticeEl.hidden = false;
  }
}

function initContactPage() {
  const form = document.getElementById("order-form");
  if (!form) return;

  restoreContactData();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const statusEl = document.getElementById("form-status");

    if (!validateOrderForm()) {
      if (statusEl) {
        statusEl.textContent = "Please fix the highlighted errors above before submitting.";
        statusEl.className = "form-status error";
      }
      return;
    }

    const customerData = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      allergies: document.getElementById("allergies").value.trim()
    };
    localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customerData));

    if (statusEl) {
      statusEl.textContent = `Thank you, ${customerData.name}! Your request has been recorded and your contact details were saved for next time.`;
      statusEl.className = "form-status success";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initProductsPage();
  initContactPage();
});
