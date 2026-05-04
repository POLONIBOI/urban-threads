import { auth } from "./firebase-config.js";
import { onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getCart, removeFromCart, updateQty, clearCart } from "./cart-store.js";
import { refreshCartBadge, escapeHtml } from "./main.js";

const SHIPPING_THRESHOLD = 500;
const SHIPPING_FEE = 75;

const authGate     = document.getElementById("authGate");
const container    = document.getElementById("cartContainer");
const itemsEl      = document.getElementById("cartItems");
const sumItems     = document.getElementById("sumItems");
const sumSubtotal  = document.getElementById("sumSubtotal");
const sumShipping  = document.getElementById("sumShipping");
const sumTotal     = document.getElementById("sumTotal");
const checkoutBtn  = document.getElementById("checkoutBtn");
const clearBtn     = document.getElementById("clearCartBtn");
const checkoutMsg  = document.getElementById("checkoutMsg");

function money(n) { return "R" + Number(n).toFixed(2); }

function render(items) {
  if (items.length === 0) {
    itemsEl.innerHTML = `
      <div class="empty">
        <p>Your cart is empty.</p>
        <a class="btn btn-primary" href="shop.html">Start shopping</a>
      </div>`;
  } else {
    itemsEl.innerHTML = items.map(it => {
      const fallback = `https://picsum.photos/seed/${encodeURIComponent(it.id)}/200/200`;
      return `
      <div class="cart-item" data-id="${it.id}">
        <div class="img-wrap">
          <img src="${escapeHtml(it.imageURL || fallback)}"
               alt="${escapeHtml(it.name)}"
               onerror="this.onerror=null;this.src='${fallback}';" />
        </div>
        <div class="info">
          <div class="cat">${escapeHtml(it.category || "")}</div>
          <h4>${escapeHtml(it.name)}</h4>
          <div class="price">${money(it.price)}</div>
        </div>
        <div class="controls">
          <div class="qty-control">
            <button class="dec" aria-label="Decrease">−</button>
            <span>${it.qty}</span>
            <button class="inc" aria-label="Increase">+</button>
          </div>
          <button class="remove">Remove</button>
        </div>
      </div>
    `;}).join("");

    itemsEl.querySelectorAll(".cart-item").forEach(row => {
      const id = row.dataset.id;
      row.querySelector(".inc").addEventListener("click", () => change(id, +1));
      row.querySelector(".dec").addEventListener("click", () => change(id, -1));
      row.querySelector(".remove").addEventListener("click", () => remove(id));
    });
  }

  const totalQty = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const shipping = subtotal === 0 ? 0 : (subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE);
  sumItems.textContent    = totalQty;
  sumSubtotal.textContent = money(subtotal);
  sumShipping.textContent = shipping === 0 ? "Free" : money(shipping);
  sumTotal.textContent    = money(subtotal + shipping);

  checkoutBtn.disabled = items.length === 0;
  clearBtn.disabled    = items.length === 0;
}

async function change(id, delta) {
  const items = await getCart(auth.currentUser);
  const it = items.find(i => i.id === id);
  if (!it) return;
  const next = it.qty + delta;
  if (next <= 0) {
    await remove(id);
    return;
  }
  const updated = await updateQty(auth.currentUser, id, next);
  render(updated);
  refreshCartBadge();
}

async function remove(id) {
  const updated = await removeFromCart(auth.currentUser, id);
  render(updated);
  refreshCartBadge();
}

clearBtn.addEventListener("click", async () => {
  if (!confirm("Clear all items from your cart?")) return;
  const updated = await clearCart(auth.currentUser);
  render(updated);
  refreshCartBadge();
});

checkoutBtn.addEventListener("click", async () => {
  checkoutMsg.className = "msg success";
  checkoutMsg.textContent = "Order placed! Thanks for shopping Urban Threads. (Demo checkout)";
  const updated = await clearCart(auth.currentUser);
  render(updated);
  refreshCartBadge();
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    authGate.classList.remove("hidden");
    container.classList.add("hidden");
    return;
  }
  authGate.classList.add("hidden");
  container.classList.remove("hidden");
  const items = await getCart(user);
  render(items);
});
