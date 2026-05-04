import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, setDoc, getDoc }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { mergeLocalIntoUser } from "./cart-store.js";
import { refreshCartBadge, escapeHtml } from "./main.js";

const tabLogin   = document.getElementById("tabLogin");
const tabSignup  = document.getElementById("tabSignup");
const loginForm  = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const googleBtn  = document.getElementById("googleBtn");

tabLogin.addEventListener("click", () => switchTab("login"));
tabSignup.addEventListener("click", () => switchTab("signup"));

function switchTab(which) {
  const isLogin = which === "login";
  tabLogin.classList.toggle("active", isLogin);
  tabSignup.classList.toggle("active", !isLogin);
  loginForm.classList.toggle("hidden", !isLogin);
  signupForm.classList.toggle("hidden", isLogin);
}

function showMsg(el, text, type) {
  el.textContent = text;
  el.className = "msg " + (type || "");
}

async function ensureUserDoc(user, extra = {}) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      email: user.email,
      name: user.displayName || extra.name || "",
      cart: [],
      createdAt: Date.now()
    });
  }
}

async function handleSignedIn(user) {
  await ensureUserDoc(user);
  await mergeLocalIntoUser(user);
  await refreshCartBadge();
  window.location.href = "shop.html";
}

// Sign up
signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("signupMsg");
  showMsg(msg, "Creating account...");
  const name     = document.getElementById("signupName").value.trim();
  const email    = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) await updateProfile(cred.user, { displayName: name });
    await ensureUserDoc(cred.user, { name });
    showMsg(msg, "Account created! Redirecting...", "success");
    await handleSignedIn(cred.user);
  } catch (err) {
    showMsg(msg, prettyError(err), "error");
  }
});

// Log in
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("loginMsg");
  showMsg(msg, "Logging in...");
  const email    = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    showMsg(msg, "Welcome back! Redirecting...", "success");
    await handleSignedIn(cred.user);
  } catch (err) {
    showMsg(msg, prettyError(err), "error");
  }
});

// Google sign-in
googleBtn.addEventListener("click", async () => {
  const msg = document.getElementById("loginMsg");
  showMsg(msg, "Opening Google sign-in...");
  try {
    const cred = await signInWithPopup(auth, new GoogleAuthProvider());
    await handleSignedIn(cred.user);
  } catch (err) {
    showMsg(msg, prettyError(err), "error");
  }
});

function prettyError(err) {
  const map = {
    "auth/email-already-in-use": "That email is already registered. Try logging in.",
    "auth/invalid-email":        "That email looks invalid.",
    "auth/weak-password":        "Password must be at least 6 characters.",
    "auth/user-not-found":       "No account with that email.",
    "auth/wrong-password":       "Wrong password.",
    "auth/invalid-credential":   "Invalid email or password.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled."
  };
  return map[err.code] || err.message || "Something went wrong.";
}

// Navbar auth state for the login page
onAuthStateChanged(auth, (user) => {
  const userInfo = document.getElementById("userInfo");
  const navAuth  = document.getElementById("navAuthLink");
  if (user) {
    const label = user.displayName || user.email;
    userInfo.innerHTML = `<span>Hi, ${escapeHtml(label)}</span><button id="logoutBtn">Log out</button>`;
    navAuth.textContent = "Account";
    navAuth.href = "#";
    document.getElementById("logoutBtn").addEventListener("click", async () => {
      await signOut(auth);
      window.location.reload();
    });
  } else {
    userInfo.innerHTML = "";
    navAuth.textContent = "Login";
    navAuth.href = "login.html";
  }
  refreshCartBadge();
});
