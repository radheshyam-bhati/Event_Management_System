(function () {
  "use strict";

  const { fetchData } = window.AppData;

  function setupPasswordToggle(btnId, inputId) {
    const btn = document.getElementById(btnId);
    const input = document.getElementById(inputId);
    if (!btn || !input) return;

    btn.addEventListener("click", function () {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.innerHTML = `<iconify-icon icon="${show ? "lucide:eye-off" : "lucide:eye"}" aria-hidden="true"></iconify-icon>`;
    });
  }

  setupPasswordToggle("toggle-new-password", "new-password");
  setupPasswordToggle("toggle-confirm-password", "confirm-password");

  const form = document.getElementById("register-form");
  const alertBox = document.getElementById("register-alert");
  const alertTitle = document.getElementById("register-alert-title");
  const alertMsg = document.getElementById("register-alert-msg");

  function showAlert(title, message) {
    if (!alertBox) return;
    if (alertTitle) alertTitle.textContent = title;
    if (alertMsg) alertMsg.textContent = message;
    alertBox.classList.remove("hidden");
  }

  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (alertBox) alertBox.classList.add("hidden");

      const fullName = (document.getElementById("full-name").value || "").trim();
      const studentId = (document.getElementById("student-id").value || "").trim();
      const email = (document.getElementById("college-email").value || "").trim();
      const phone = (document.getElementById("phone").value || "").trim();
      const department = (document.getElementById("department").value || "").trim();
      const year = (document.getElementById("year").value || "").trim();
      const division = (document.getElementById("division").value || "").trim();
      const pwd = (document.getElementById("new-password").value || "").trim();
      const confirmPwd = (document.getElementById("confirm-password").value || "").trim();

      if (pwd.length < 6) {
        showAlert("Password too short", "Please enter a password with at least 6 characters.");
        return;
      }

      if (pwd !== confirmPwd) {
        showAlert("Passwords do not match", "Please make sure your passwords match before submitting.");
        return;
      }

      const firstName = fullName.split(/\s+/)[0] || "Student";
      let baseUser = {};
      try {
        const users = await fetchData("users");
        if (Array.isArray(users) && users.length) {
          baseUser = users[0];
        }
      } catch (err) {
        // Offline / fallback
      }

      const newUser = Object.assign({}, baseUser, {
        firstName,
        fullName: fullName || baseUser.fullName || "Student",
        collegeId: studentId || baseUser.collegeId || "OL-20481",
        email: email || baseUser.email || "",
        phone: phone || baseUser.phone || "",
        department: department || baseUser.department || "",
        year: year || baseUser.year || "",
        division: division || baseUser.division || "",
        role: "Student"
      });

      sessionStorage.setItem("ems_user", JSON.stringify(newUser));
      window.location.href = "student/dashboard.html";
    });
  }
})();
