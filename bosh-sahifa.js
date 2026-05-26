/* Home page script: list public_tests and start test */
(function () {
  "use strict";

  function readPublic() {
    try {
      return JSON.parse(localStorage.getItem("public_tests") || "[]");
    } catch (e) {
      return [];
    }
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("current_user") || "null");
    } catch (e) {
      return null;
    }
  }

  function escape(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  async function render() {
    const grid = document.getElementById("testsGrid");
    const tests =
      window.api && window.api.getTests
        ? await window.api.getTests()
        : readPublic();
    if (!tests.length) {
      grid.innerHTML = '<div class="card">Hozircha testlar mavjud emas</div>';
      return;
    }
    grid.innerHTML = tests
      .map((t) => {
        return `
        <div class="card">
          <h3>${escape(t.name)}</h3>
          <div class="meta">Savollar: ${(t.questions || []).length} — Vaqt: ${t.time || 0} min — Turi: ${escape(t.type || "")}</div>
          <div style="margin-top:10px"><button class="btn" data-id="${t.id}">Testni boshlash</button></div>
        </div>`;
      })
      .join("");

    grid.querySelectorAll("button[data-id]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.dataset.id;
        localStorage.setItem("active_test_id", String(id));
        window.location.href = "test.html";
      }),
    );
  }

  document.addEventListener("DOMContentLoaded", () => {
    const user = getCurrentUser();
    if (!user) {
      const indexPath = window.location.pathname.includes("/html/")
        ? "../index.html"
        : "index.html";
      window.location.href = indexPath;
      return;
    }

    const userCodeBtn = document.getElementById("userCodeBtn");
    if (userCodeBtn) {
      userCodeBtn.innerHTML = `${escape(user.login || user.fullname || "Foydalanuvchi")} <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>`;
    }

    render();
  });
})();
