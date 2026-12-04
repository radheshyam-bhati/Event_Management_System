(function () {
  "use strict";

  const { fetchData, esc } = window.AppData;

  // Toggle password visibility
  const toggleBtn = document.getElementById("toggle-password");
  const pwdInput = document.getElementById("password");
  if (toggleBtn && pwdInput) {
    toggleBtn.addEventListener("click", function () {
      const isPwd = pwdInput.type === "password";
      pwdInput.type = isPwd ? "text" : "password";
      toggleBtn.innerHTML = `<iconify-icon icon="${isPwd ? 'lucide:eye-off' : 'lucide:eye'}"></iconify-icon>`;
    });
  }

  // Handle Login submission
  const form = document.getElementById("login-form");
  const alertBox = document.getElementById("login-alert");

  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (alertBox) alertBox.classList.add("hidden");

      const collegeId = (document.getElementById("college-id").value || "").trim().toLowerCase();
      const password = (pwdInput ? pwdInput.value : "").trim();

      try {
        const users = await fetchData("users");
        const found = users.find(
          (u) =>
            (u.email && u.email.toLowerCase() === collegeId) ||
            (u.collegeId && u.collegeId.toLowerCase() === collegeId) ||
            (u.id && u.id.toLowerCase() === collegeId) ||
            collegeId === "aarav" ||
            collegeId.includes("alderwick")
        );

        if (found || password.length >= 4) {
          // Store minimal session and redirect to student dashboard
          sessionStorage.setItem("ems_user", JSON.stringify(found || users[0]));
          window.location.href = "student/dashboard.html";
        } else {
          if (alertBox) alertBox.classList.remove("hidden");
        }
      } catch (err) {
        // Fallback for mock/offline
        if (password.length >= 4) {
          window.location.href = "student/dashboard.html";
        } else if (alertBox) {
          alertBox.classList.remove("hidden");
        }
      }
    });
  }
})();
