const navbarNav = document.querySelector(".navbar-nav");
const hamburger = document.querySelector("#hamburger-menu");
const cartDialog = document.querySelector(".cart-dialog");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector(".cart-total strong");
const cartEmpty = document.querySelector(".cart-empty");
const cartFooter = document.querySelector(".cart-footer");
const toast = document.querySelector(".toast");
const menuSearch = document.querySelector("#menu-search-input");

const menu = {
  original: { name: "Mie Chick Original", price: 18000 },
  pedas: { name: "Mie Chick Pedas", price: 20000 },
  pangsit: { name: "Mie Chick Pangsit", price: 22000 },
};

let cart = {};
try {
  const savedCart = JSON.parse(localStorage.getItem("mie-chick-cart") || "{}");
  if (savedCart && typeof savedCart === "object" && !Array.isArray(savedCart)) {
    cart = Object.fromEntries(
      Object.entries(savedCart).filter(
        ([id, quantity]) =>
          Object.prototype.hasOwnProperty.call(menu, id) &&
          Number.isInteger(quantity) &&
          quantity > 0,
      ),
    );
  }
} catch (error) {
  console.warn("Keranjang tersimpan tidak dapat dibaca.", error);
}

function formatPrice(price) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function saveCart() {
  try {
    localStorage.setItem("mie-chick-cart", JSON.stringify(cart));
  } catch (error) {
    console.warn("Keranjang tidak dapat disimpan di perangkat ini.", error);
  }
}

function renderCart() {
  const entries = Object.entries(cart);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce(
    (sum, [id, quantity]) => sum + menu[id].price * quantity,
    0,
  );

  cartCount.textContent = itemCount;
  cartCount.hidden = itemCount === 0;
  cartTotal.textContent = formatPrice(total);
  cartEmpty.hidden = itemCount > 0;
  cartFooter.hidden = itemCount === 0;
  cartItems.replaceChildren();

  entries.forEach(([id, quantity]) => {
    const item = menu[id];
    const row = document.createElement("div");
    row.className = "cart-item";

    const details = document.createElement("div");
    details.className = "cart-item-details";
    const name = document.createElement("strong");
    name.textContent = item.name;
    const price = document.createElement("span");
    price.textContent = formatPrice(item.price * quantity);
    details.append(name, price);

    const controls = document.createElement("div");
    controls.className = "quantity-controls";
    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.dataset.cartAction = "decrease";
    decrease.dataset.id = id;
    decrease.setAttribute("aria-label", `Kurangi ${item.name}`);
    decrease.textContent = "−";
    const amount = document.createElement("span");
    amount.textContent = quantity;
    const increase = document.createElement("button");
    increase.type = "button";
    increase.dataset.cartAction = "increase";
    increase.dataset.id = id;
    increase.setAttribute("aria-label", `Tambah ${item.name}`);
    increase.textContent = "+";
    controls.append(decrease, amount, increase);

    row.append(details, controls);
    cartItems.append(row);
  });
}

function closeNavigation() {
  navbarNav.classList.remove("active");
  hamburger.setAttribute("aria-expanded", "false");
}

hamburger.addEventListener("click", () => {
  const isOpen = navbarNav.classList.toggle("active");
  hamburger.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("click", (event) => {
  if (!hamburger.contains(event.target) && !navbarNav.contains(event.target)) {
    closeNavigation();
  }
});

navbarNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeNavigation);
});

document.querySelector("#search").addEventListener("click", () => {
  const searchSection = document.querySelector("#menu-search");
  searchSection.classList.add("visible");
  document.querySelector("#menu").scrollIntoView({ behavior: "smooth" });
  window.setTimeout(() => menuSearch.focus(), 350);
});

menuSearch.addEventListener("input", () => {
  const query = menuSearch.value.trim().toLocaleLowerCase("id");
  let visibleCount = 0;

  document.querySelectorAll(".menu-card").forEach((card) => {
    const isMatch = card.dataset.name.includes(query);
    card.hidden = !isMatch;
    if (isMatch) visibleCount += 1;
  });

  document.querySelector(".no-results").hidden = visibleCount > 0;
});

document.querySelector(".clear-search").addEventListener("click", () => {
  menuSearch.value = "";
  menuSearch.dispatchEvent(new Event("input"));
  menuSearch.focus();
});

let toastTimeout;
document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    renderCart();
    toast.textContent = `${menu[id].name} ditambahkan ke keranjang.`;
    toast.classList.add("visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2600);
  });
});

document.querySelector("#shopping-cart").addEventListener("click", () => {
  cartDialog.showModal();
});

document.querySelectorAll(".close-cart, .close-cart-link").forEach((button) => {
  button.addEventListener("click", () => cartDialog.close());
});

cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;

  const { id, cartAction } = button.dataset;
  if (cartAction === "increase") {
    cart[id] = (cart[id] || 0) + 1;
  } else if (cartAction === "decrease") {
    cart[id] -= 1;
    if (cart[id] <= 0) delete cart[id];
  }

  saveCart();
  renderCart();
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderCart();
