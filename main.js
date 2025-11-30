// ================== FIREBASE CONFIGURATION FOR ROYTOPUP ==================
// Service: RoyTopUp - Free Fire Diamond Top-Up Platform
// Database: Firestore (Real-time)
// Auth: Google Firebase Authentication
const firebaseConfig = {
  apiKey: "AIzaSyCSC-6WM5sUi5mMrw4DlO4-9_aFa7fX0Z8",
  authDomain: "bilai-top-up.firebaseapp.com",
  projectId: "bilai-top-up",
  storageBucket: "bilai-top-up.firebasestorage.app",
  messagingSenderId: "576723443646",
  appId: "1:576723443646:web:cb0aea65da0a79a21163ef",
  measurementId: "G-D226N8W6NV"
};

// Initialize Firebase with error handling
if (!firebase.apps.length) {
  try {
    firebase.initializeApp(firebaseConfig);
    console.log("✅ Firebase initialized successfully for RoyTopUp");
  } catch (error) {
    console.error("❌ Firebase error:", error.message);
  }
}

const auth = firebase.auth();
const db = firebase.firestore();

// -------------------- AUTH --------------------
document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      const provider = new firebase.auth.GoogleAuthProvider();
      auth.signInWithPopup(provider)
        .then(async (result) => {
          const user = result.user;
          console.log("✅ Logged in:", user.email);

          // Ensure user document exists
          await db.collection("users").doc(user.uid).set({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || "",
            photoURL: user.photoURL || "",
            balance: 0,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true });

          window.location.href = "index.html";
        })
        .catch(err => alert("❌ লগইন ব্যর্থ: " + err.message));
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      auth.signOut()
        .then(() => window.location.href = "login.html")
        .catch(err => console.error("Logout error:", err));
    });
  }
});

// -------------------- AUTH STATE --------------------
auth.onAuthStateChanged(user => {
  if (user) {
    console.log("🔐 Logged in as:", user.email);
    document.body.classList.add("logged-in");

    // Load user-related data if present
    if (document.getElementById("packages")) loadPackages();
    if (document.getElementById("walletBalance")) loadWallet(user.uid);
    if (document.getElementById("orderHistory")) loadOrders(user.uid);
    if (document.getElementById("depositHistory")) loadDeposits(user.uid);
  } else {
    console.log("🚪 Not logged in");
    document.body.classList.remove("logged-in");

    // Force redirect if not login page
    if (!window.location.pathname.endsWith("login.html")) {
      window.location.href = "login.html";
    }
  }
});

// -------------------- PACKAGES --------------------
// Diamond packages and subscription options for RoyTopUp
const packages = [
  { name: "25 Diamond", price: 24 }, { name: "50 Diamond", price: 38 },
  { name: "115 Diamond", price: 82 }, { name: "240 Diamond", price: 158 },
  { name: "355 Diamond", price: 235 }, { name: "480 Diamond", price: 312 },
  { name: "610 Diamond", price: 395 }, { name: "505 Diamond", price: 347 },
  { name: "850 Diamond", price: 550 }, { name: "1090 Diamond", price: 738 },
  { name: "1240 Diamond", price: 787 }, { name: "2530 Diamond", price: 1590 },
  { name: "5060 Diamond", price: 3177 }, { name: "10120 Diamond", price: 6297 },
  { name: "12650 Diamond", price: 7870 }, { name: "Weekly", price: 160 },
  { name: "Monthly", price: 779 }, { name: "Weekly 2x", price: 315 },
  { name: "Weekly 3x", price: 471 }, { name: "Weekly Lite", price: 45 },
  { name: "5x Weekly Lite", price: 212 }
];

function loadPackages() {
  const div = document.getElementById("packages");
  if (!div) return;
  div.innerHTML = "";

  packages.forEach(p => {
    const box = document.createElement("div");
    box.className = "package-card";
    box.innerHTML = `
      <h3>${p.name}</h3>
      <p><strong>${p.price} TK</strong></p>
      <button class="orderBtn" data-name="${p.name}" data-price="${p.price}">Order</button>
    `;
    div.appendChild(box);
  });

  document.querySelectorAll(".orderBtn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const user = auth.currentUser;
      if (!user) {
        alert("⚠️ প্রথমে লগইন করুন!");
        return window.location.href = "login.html";
      }
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);
      await createOrder(user.uid, name, price);
    });
  });
}

// -------------------- ORDER SUBMIT --------------------
// Submit order to Firestore with validation
async function createOrder(uid, packageName, price) {
  const tid = prompt("Enter Transaction ID:");
  if (!tid || tid.trim() === "") return alert("Transaction ID is required!");

  try {
    if (!/^[a-zA-Z0-9]+$/.test(tid.trim())) {
      return alert("Transaction ID can only contain letters and numbers!");
    }

    const orderRef = await db.collection("orders").add({
      uid,
      packageName,
      price: Number(price),
      transactionId: tid.trim(),
      status: "Pending",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    console.log("Order created:", orderRef.id);
    alert("Order submitted successfully! Status: Pending");
    loadOrders(uid);
  } catch (err) {
    console.error("Order error:", err);
    alert("Failed to submit order: " + err.message);
  }
}

// -------------------- DEPOSIT SUBMIT --------------------
// Submit deposit to Firestore with validation
async function submitDeposit(uid, amount, transactionId) {
  if (!amount || !transactionId) return alert("Both amount and Transaction ID are required!");
  if (amount <= 0) return alert("Amount must be greater than 0!");
  if (!/^[a-zA-Z0-9]+$/.test(transactionId.trim())) {
    return alert("Transaction ID can only contain letters and numbers!");
  }

  try {
    const depositRef = await db.collection("deposits").add({
      uid,
      amount: Number(amount),
      transactionId: transactionId.trim(),
      status: "Pending",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    console.log("Deposit created:", depositRef.id);
    alert("Deposit submitted successfully! Status: Pending");
    loadDeposits(uid);
  } catch (err) {
    console.error("Deposit error:", err);
    alert("Failed to submit deposit: " + err.message);
  }
}

// -------------------- WALLET --------------------
// Load user wallet balance from Firestore
async function loadWallet(uid) {
  const walletSpan = document.getElementById("walletBalance");
  if (!walletSpan) return;

  try {
    const res = await db.collection("users").doc(uid).get();
    const balance = res.exists ? (res.data().balance || 0) : 0;
    walletSpan.innerText = balance + " TK";
    console.log("Wallet loaded for user:", uid);
  } catch (err) {
    console.error("Wallet error:", err);
    walletSpan.innerText = "Error";
  }
}

// -------------------- ORDERS --------------------
// Load all orders for current user from Firestore
async function loadOrders(uid) {
  const table = document.getElementById("orderHistory");
  if (!table) return;

  table.innerHTML = '<tr><th>Package</th><th>Price</th><th>Transaction ID</th><th>Status</th></tr>';

  try {
    const snapshot = await db.collection("orders")
      .where("uid", "==", uid)
      .orderBy("createdAt", "desc")
      .get();

    if (snapshot.empty) {
      const row = table.insertRow();
      row.innerHTML = '<td colspan="4" style="text-align:center;">No orders found</td>';
      return;
    }

    snapshot.forEach(doc => {
      const d = doc.data();
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${d.packageName || "-"}</td>
        <td>${d.price || "-"} TK</td>
        <td>${d.transactionId}</td>
        <td><span class="status ${d.status.toLowerCase()}">${d.status}</span></td>
      `;
      table.appendChild(tr);
    });
    console.log("Orders loaded:", snapshot.size);
  } catch (err) {
    console.error("Orders load error:", err);
  }
}

// -------------------- DEPOSITS --------------------
// Load all deposits for current user from Firestore
async function loadDeposits(uid) {
  const table = document.getElementById("depositHistory");
  if (!table) return;

  table.innerHTML = '<tr><th>Amount</th><th>Transaction ID</th><th>Status</th></tr>';

  try {
    const snapshot = await db.collection("deposits")
      .where("uid", "==", uid)
      .orderBy("createdAt", "desc")
      .get();

    if (snapshot.empty) {
      const row = table.insertRow();
      row.innerHTML = '<td colspan="3" style="text-align:center;">No deposits found</td>';
      return;
    }

    snapshot.forEach(doc => {
      const d = doc.data();
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${d.amount || "-"} TK</td>
        <td>${d.transactionId}</td>
        <td><span class="status ${d.status.toLowerCase()}">${d.status}</span></td>
      `;
      table.appendChild(tr);
    });
    console.log("Deposits loaded:", snapshot.size);
  } catch (err) {
    console.error("Deposits load error:", err);
  }
}

// -------------------- LOGOUT --------------------
function logout() {
  if (confirm("আপনি সত্যিই লগআউট করতে চান?")) {
    auth.signOut()
      .then(() => window.location.href = "login.html")
      .catch(err => console.error("Logout error:", err));
  }
}
