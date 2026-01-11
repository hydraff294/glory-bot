/* ===============================
   CONFIG
================================ */
const API_BASE = "http://192.168.31.236:5000"; // apna server IP/domain
const ADMIN_KEY = "PHANTOM30";
/* ===============================
   STATE
================================ */
let SELECTED_PACKAGE = "";
let SELECTED_AMOUNT = 0;

/* ===============================
   MODAL CONTROL
================================ */
function openModal(pkg, amt) {
  SELECTED_PACKAGE = pkg;
  SELECTED_AMOUNT = amt;

  document.getElementById("modal-pkg").innerText = pkg;
  document.getElementById("modal-amt").innerText = "Amount: ₹" + amt;

  // reset fields
  document.getElementById("guild_uid").value = "";
  document.getElementById("region").value = "";
  document.getElementById("utr").value = "";

  document.getElementById("payment-modal").style.display = "flex";
}

function closeModal() {
  document.getElementById("payment-modal").style.display = "none";
}

/* ===============================
   STRICT INPUT RULES
================================ */

// Guild UID: numbers only (real-time)
document.addEventListener("input", function (e) {
  if (e.target && e.target.id === "guild_uid") {
    e.target.value = e.target.value.replace(/[^0-9]/g, "");
  }
});

/* ===============================
   SUBMIT ORDER (STRICT VALIDATION)
================================ */
async function submitOrder() {
  const guildUIDEl = document.getElementById("guild_uid");
  const regionEl   = document.getElementById("region");
  const utrEl      = document.getElementById("utr");

  const guildUID = guildUIDEl.value.trim();
  const region   = regionEl.value;
  const utr      = utrEl.value.trim();

  // RULE 1: Guild UID required
  if (!guildUID) {
    alert("Please enter Guild UID");
    guildUIDEl.focus();
    return;
  }

  // RULE 2: Guild UID numbers only
  if (!/^[0-9]+$/.test(guildUID)) {
    alert("Guild UID must contain numbers only");
    guildUIDEl.focus();
    return;
  }

  // RULE 3: Region must be selected
  if (!region) {
    alert("Please select your Region");
    regionEl.focus();
    return;
  }

  // RULE 4: UTR required
  if (!utr) {
    alert("Please enter Transaction / UTR ID");
    utrEl.focus();
    return;
  }

  const payload = {
    package: SELECTED_PACKAGE,
    amount: SELECTED_AMOUNT,
    guild_uid: guildUID,
    region: region,
    utr: utr
  };

  try {
    const res = await fetch(`${API_BASE}/new-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      alert("Order failed. Please try again.");
      return;
    }

    // SUCCESS UX
    document.getElementById("payment-modal").style.display = "none";
    document.getElementById("waiting-screen").style.display = "flex";

  } catch (err) {
    console.error(err);
    alert("Server error. Please try again later.");
  }
}

/* ===============================
   COPY UPI
================================ */
function copyUPI(upi) {
  navigator.clipboard.writeText(upi);
  alert("UPI ID copied");
}

/* ===============================
   AUTO CLOSE ON ESC
================================ */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

/* ===============================
   PREVENT ACCIDENTAL REFRESH
================================ */
window.addEventListener("beforeunload", function (e) {
  const waiting = document.getElementById("waiting-screen");
  if (waiting && waiting.style.display === "flex") {
    e.preventDefault();
    e.returnValue = "";
  }
});