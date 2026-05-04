import { auth, db } from "./firebase-config.js";
import { collection, getDocs, query, where, addDoc, getCountFromServer }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { addToCart } from "./cart-store.js";
import { refreshCartBadge, escapeHtml } from "./main.js";
import { SAMPLE_PRODUCTS } from "./seed-data.js";

const grid     = document.getElementById("productGrid");
const title    = document.getElementById("shopTitle");
const filters  = document.querySelectorAll("#categoryFilters button");
const seedBtn  = document.getElementById("seedBtn");

const params   = new URLSearchParams(window.location.search);
let currentCat = params.get("category") || "All";

filters.forEach(btn => {
  btn.classList.toggle("active", btn.dataset.cat === currentCat);
  btn.addEventListener("click", () => {
    currentCat = btn.dataset.cat;
    filters.forEach(b => b.classList.toggle("active", b === btn));
    loadProducts();
  });
});

async function loadProducts() {
  grid.innerHTML = `<p class="loading">Loading products...</p>`;
  title.textContent = currentCat === "All" ? "All Products" : currentCat;
  try {
    const col = collection(db, "products");
    const q = currentCat === "All" ? col : query(col, where("category", "==", currentCat));
    const snap = await getDocs(q);
    if (snap.empty) {
      grid.innerHTML = `<p class="empty">No products yet. Click <b>Seed sample products</b> in the sidebar to add demo data.</p>`;
      return;
    }
    const products = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    renderProducts(products);
  } catch (err) {
    grid.innerHTML = `<p class="empty">Could not load products: ${escapeHtml(err.message)}</p>`;
    console.error(err);
  }
}

function renderProducts(products) {
  grid.innerHTML = products.map(p => {
    const fallback = `https://picsum.photos/seed/${encodeURIComponent(p.id)}/600/600`;
    return `
    <article class="product-card" data-id="${p.id}">
      <div class="img-wrap">
        <img src="${escapeHtml(p.imageURL || fallback)}"
             alt="${escapeHtml(p.name || "")}"
             onerror="this.onerror=null;this.src='${fallback}';" />
      </div>
      <div class="body">
        <div class="cat">${escapeHtml(p.category || "")}</div>
        <div class="name">${escapeHtml(p.name || "")}</div>
        <div class="desc">${escapeHtml(p.description || "")}</div>
        <div class="price-row">
          <span class="price">R${Number(p.price || 0).toFixed(2)}</span>
          <button class="add-btn">Add to Cart</button>
        </div>
      </div>
    </article>
  `;}).join("");

  grid.querySelectorAll(".product-card").forEach(card => {
    card.querySelector(".add-btn").addEventListener("click", async () => {
      const id = card.dataset.id;
      const product = products.find(p => p.id === id);
      const btn = card.querySelector(".add-btn");
      btn.disabled = true;
      btn.textContent = "Adding...";
      try {
        await addToCart(auth.currentUser, product);
        await refreshCartBadge();
        btn.textContent = "Added!";
        setTimeout(() => { btn.textContent = "Add to Cart"; btn.disabled = false; }, 900);
      } catch (err) {
        btn.textContent = "Try again";
        btn.disabled = false;
        console.error(err);
      }
    });
  });
}

// Seed button: only writes if the products collection is currently empty.
seedBtn.addEventListener("click", async () => {
  seedBtn.disabled = true;
  seedBtn.textContent = "Seeding...";
  try {
    const col   = collection(db, "products");
    const count = (await getCountFromServer(col)).data().count;
    if (count > 0) {
      seedBtn.textContent = `Already seeded (${count} products)`;
      return;
    }
    for (const p of SAMPLE_PRODUCTS) await addDoc(col, p);
    seedBtn.textContent = `Seeded ${SAMPLE_PRODUCTS.length} products!`;
    await loadProducts();
  } catch (err) {
    seedBtn.textContent = "Seeding failed";
    console.error(err);
    alert("Seeding failed: " + err.message + "\n\nMake sure Firestore rules allow writes to /products.");
  } finally {
    setTimeout(() => { seedBtn.disabled = false; seedBtn.textContent = "Seed sample products"; }, 4000);
  }
});

loadProducts();
