// ===== TAB SWITCHING =====
function switchTab(name) {
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));

  document
    .querySelectorAll(".tab-page")
    .forEach((pg) => pg.classList.remove("active"));

  document.getElementById("tab-" + name).classList.add("active");
  document.getElementById("page-" + name).classList.add("active");
}

// ===== PASSWORD SAVE =====
function savePassword() {
  const old = document.getElementById("oldPass").value.trim();
  const nw = document.getElementById("newPass").value.trim();
  const confirm = document.getElementById("confirmPass").value.trim();
  const msg = document.getElementById("passMsg");

  if (!old || !nw || !confirm) {
    msg.className = "form-msg error";
    msg.textContent = "❌ Barcha maydonlarni to'ldiring!";
    return;
  }

  if (nw !== confirm) {
    msg.className = "form-msg error";
    msg.textContent = "❌ Yangi parollar mos kelmadi!";
    return;
  }

  if (nw.length < 6) {
    msg.className = "form-msg error";
    msg.textContent = "❌ Parol kamida 6 ta belgidan iborat bo'lsin!";
    return;
  }

  msg.className = "form-msg success";
  msg.textContent = "✅ Parol muvaffaqiyatli o'zgartirildi!";

  document.getElementById("oldPass").value = "";
  document.getElementById("newPass").value = "";
  document.getElementById("confirmPass").value = "";

  setTimeout(() => {
    msg.textContent = "";
  }, 3000);
}

// ===== PAYMENT =====
function readPayments() {
  try {
    return JSON.parse(localStorage.getItem("payments") || "[]");
  } catch (e) {
    return [];
  }
}

function writePayments(payments) {
  localStorage.setItem("payments", JSON.stringify(payments));
}

function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat("uz-UZ").format(value) + " so'm";
}

function makePayment() {
  const amountEl = document.getElementById("payAmount");
  const msg = document.getElementById("payMsg");
  const amount = Number(amountEl.value.trim());
  const card = readAdminCard();

  if (!amount || amount < 100) {
    msg.className = "form-msg error";
    msg.textContent = "❌ To'lov summasi kamida 100 so'm bo'lishi kerak.";
    return;
  }

  if (!card) {
    msg.className = "form-msg error";
    msg.textContent = "❌ Admin karta raqami kiritilmagan.";
    return;
  }

  const payments = readPayments();
  payments.push({
    id: Date.now(),
    amount,
    card,
    date: new Date().toLocaleString("uz-UZ"),
  });
  writePayments(payments);

  msg.className = "form-msg success";
  msg.textContent =
    "✅ To'lov muvaffaqiyatli saqlandi. Adminga xabar yuborildi.";

  amountEl.value = "";
  renderPayments();

  setTimeout(() => {
    msg.textContent = "";
  }, 4000);
}

function renderPayments() {
  const payments = readPayments();
  const history = document.getElementById("paymentHistory");
  const emptyCard = document.getElementById("paymentEmpty");
  if (!history || !emptyCard) return;

  if (!payments.length) {
    emptyCard.style.display = "block";
    history.innerHTML = "";
    return;
  }

  emptyCard.style.display = "none";
  history.innerHTML = payments
    .slice()
    .reverse()
    .map(
      (p) => `
      <div class="result-card" style="flex-direction:column;align-items:flex-start;gap:12px;">
        <div style="display:flex;justify-content:space-between;width:100%;gap:12px;flex-wrap:wrap;">
          <div>
            <div class="rc-title">${formatCurrency(p.amount)}</div>
            <div class="rc-date">${p.date}</div>
          </div>
          <div class="result-score">${p.card}</div>
        </div>
        <div style="font-size:13px;color:#666;">To'lov admin kartaga jo'natildi</div>
      </div>
    `,
    )
    .join("");
}

function readAdminCard() {
  try {
    return localStorage.getItem("adminCard") || "";
  } catch (e) {
    return "";
  }
}

function displayAdminCard() {
  const adminCard = readAdminCard();
  const cardDisplay = document.getElementById("adminCardDisplay");
  if (cardDisplay) {
    cardDisplay.textContent = adminCard || "Karta raqami kiritilmagan";
  }
}

// ===== LOAD RESULTS =====
function loadResults() {
  const saved = localStorage.getItem("testResults");
  const results = saved ? JSON.parse(saved) : [];

  const empty = document.getElementById("emptyState");
  const list = document.getElementById("resultsList");

  if (results.length === 0) {
    empty.style.display = "block";
    list.style.display = "none";
    return;
  }

  empty.style.display = "none";
  list.style.display = "block";

  list.innerHTML = results
    .map(
      (r) => `
    <div class="result-card">
      <div>
        <div class="rc-title">${r.testName}</div>
        <div class="rc-date">
          ${r.date} &nbsp;·&nbsp; ${r.correct}/${r.total} to'g'ri
        </div>
      </div>
      <div class="result-score">${r.percent}%</div>
    </div>
  `,
    )
    .join("");
}

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  loadResults();
  renderPayments();
  displayAdminCard();
  // Update admin card display when it changes
  const observer = setInterval(() => {
    displayAdminCard();
  }, 1000);
});
