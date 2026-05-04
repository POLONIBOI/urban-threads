import { auth } from "./firebase-config.js";
import { onAuthStateChanged, signOut }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getCart } from "./cart-store.js";

function renderNavbar(user) {
  const userInfo = document.getElementById("userInfo");
  const navAuth  = document.getElementById("navAuthLink");
  if (!userInfo || !navAuth) return;

  if (user) {
    const label = user.displayName || user.email;
    userInfo.innerHTML = `
      <span>Hi, ${escapeHtml(label)}</span>
      <button id="logoutBtn">Log out</button>
    `;
    navAuth.textContent = "Account";
    navAuth.href = "#";
    document.getElementById("logoutBtn").addEventListener("click", async () => {
      await signOut(auth);
      window.location.href = "index.html";
    });
  } else {
    userInfo.innerHTML = "";
    navAuth.textContent = "Login";
    navAuth.href = "login.html";
  }
}

export async function refreshCartBadge() {
  const el = document.getElementById("cartCount");
  if (!el) return;
  const cart = await getCart(auth.currentUser);
  const total = cart.reduce((sum, i) => sum + i.qty, 0);
  el.textContent = total;
}

export function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

onAuthStateChanged(auth, (user) => {
  renderNavbar(user);
  refreshCartBadge();
});
