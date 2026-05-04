// Cart storage: Firestore for logged-in users, localStorage for guests.
import { db } from "./firebase-config.js";
import { doc, getDoc, setDoc }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const LS_KEY = "urban_threads_cart";

function readLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; }
  catch { return []; }
}
function writeLocal(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export async function getCart(user) {
  if (!user) return readLocal();
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data().cart || []) : [];
}

export async function saveCart(user, items) {
  if (!user) { writeLocal(items); return; }
  const ref = doc(db, "users", user.uid);
  await setDoc(ref, {
    email: user.email,
    name: user.displayName || "",
    cart: items,
    updatedAt: Date.now()
  }, { merge: true });
}

export async function addToCart(user, product) {
  const items = await getCart(user);
  const existing = items.find(i => i.id === product.id);
  if (existing) existing.qty += 1;
  else items.push({
    id: product.id,
    name: product.name,
    price: product.price,
    category: product.category,
    imageURL: product.imageURL,
    qty: 1
  });
  await saveCart(user, items);
  return items;
}

export async function removeFromCart(user, productId) {
  const items = (await getCart(user)).filter(i => i.id !== productId);
  await saveCart(user, items);
  return items;
}

export async function updateQty(user, productId, qty) {
  const items = await getCart(user);
  const item = items.find(i => i.id === productId);
  if (!item) return items;
  item.qty = Math.max(1, qty);
  await saveCart(user, items);
  return items;
}

export async function clearCart(user) {
  await saveCart(user, []);
  return [];
}

// When a guest signs in, copy their local cart into their Firestore doc.
export async function mergeLocalIntoUser(user) {
  const local = readLocal();
  if (local.length === 0) return;
  const remote = await getCart(user);
  for (const li of local) {
    const ex = remote.find(r => r.id === li.id);
    if (ex) ex.qty += li.qty;
    else remote.push(li);
  }
  await saveCart(user, remote);
  localStorage.removeItem(LS_KEY);
}
