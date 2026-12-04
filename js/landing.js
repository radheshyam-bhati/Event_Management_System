(async function () {
  "use strict";

  const { fetchData, esc } = window.AppData;

  const ROLE_DETAILS = {
    student: {
      eyebrow: "Student Workspace",
      title: "Discover, register, and carry your verified credentials.",
      bullets: [
        "One-click registration & waitlist tracking",
        "Instant QR entrance tickets",
        "Attendance & certificate archive"
      ],
      ctaText: "Open Student Portal",
      ctaHref: "pages/student/dashboard.html"
    },
    president: {
      eyebrow: "Society President Workspace",
      title: "Lead your club from proposal brief to live room check-in.",
      bullets: [
        "Draft event briefs & reserve venues",
        "Track budgets & co-organizer permissions",
        "Live QR ticket scanning at the door"
      ],
      ctaText: "Sign In as President",
      ctaHref: "pages/login.html"
    },
    teacher: {
      eyebrow: "Faculty & Mentor View",
      title: "Bring seminars, workshops, and academic credit into focus.",
      bullets: [
        "Review departmental programmes",
        "Verify student participation & attendance",
        "Guide society-led symposia"
      ],
      ctaText: "Sign In as Teacher",
      ctaHref: "pages/login.html"
    },
    director: {
      eyebrow: "Academic Director View",
      title: "Steward the institutional calendar without scheduling conflicts.",
      bullets: [
        "Resolve venue & timetable clashes",
        "Approve campus-wide academic events",
        "Oversee term-level participation reports"
      ],
      ctaText: "Sign In as Director",
      ctaHref: "pages/login.html"
    },
    admin: {
      eyebrow: "Operations & Admin Console",
      title: "Keep every budget, approval, and audit log accountable.",
      bullets: [
        "Centralized event & budget approvals",
        "Role assignment & permission governance",
        "Complete institutional audit trail"
      ],
      ctaText: "Sign In to Admin",
      ctaHref: "pages/login.html"
    }
  };

  // Sticky Header Scroll Elevation
  const header = document.getElementById("landing-header");
  if (header) {
    const syncHeader = () => {
      header.classList.toggle("landing-header--scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", syncHeader, { passive: true });
    syncHeader();
  }

  // Accessible Mobile Menu Drawer
  const menuBtn = document.getElementById("landing-menu-toggle");
  const drawer = document.getElementById("landing-mobile-drawer");
  if (menuBtn && drawer) {
    const setMenuOpen = (open) => {
      drawer.classList.toggle("hidden", !open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.innerHTML = `<iconify-icon icon="${open ? "lucide:x" : "lucide:menu"}" aria-hidden="true"></iconify-icon>`;
    };

    menuBtn.addEventListener("click", () => {
      const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // Interactive Role Spotlight Tabs
  const roleButtons = Array.from(document.querySelectorAll("[data-role]"));
  const roleEyebrow = document.getElementById("role-spotlight-eyebrow");
  const roleTitle = document.getElementById("role-spotlight-title");
  const roleBullets = document.getElementById("role-spotlight-bullets");
  const roleCta = document.getElementById("role-spotlight-cta");

  function selectRole(roleKey) {
    const info = ROLE_DETAILS[roleKey];
    if (!info) return;

    roleButtons.forEach((btn) => {
      const active = btn.dataset.role === roleKey;
      btn.classList.toggle("landing-role-card--active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (roleEyebrow) roleEyebrow.textContent = info.eyebrow;
    if (roleTitle) roleTitle.textContent = info.title;
    if (roleBullets) {
      roleBullets.innerHTML = info.bullets
        .map(
          (item) =>
            `<span class="landing-role-bullet"><iconify-icon icon="lucide:check" class="text-tertiary" aria-hidden="true"></iconify-icon> ${esc(item)}</span>`
        )
        .join("");
    }
    if (roleCta) {
      roleCta.href = info.ctaHref;
      roleCta.innerHTML = `${esc(info.ctaText)} <iconify-icon icon="lucide:arrow-right" aria-hidden="true"></iconify-icon>`;
    }
  }

  roleButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => selectRole(btn.dataset.role));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        const next = roleButtons[(index + 1) % roleButtons.length];
        next.focus();
        selectRole(next.dataset.role);
      } else if (e.key === "ArrowLeft") {
        const prev = roleButtons[(index - 1 + roleButtons.length) % roleButtons.length];
        prev.focus();
        selectRole(prev.dataset.role);
      }
    });
  });

  // Live Events Data Rendering
  const eventsGrid = document.getElementById("landing-events-grid");
  const eventsCountEl = document.getElementById("landing-events-count");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  let allEvents = [];

  function renderEvents(category) {
    if (!eventsGrid) return;
    const filtered =
      category === "All"
        ? allEvents.slice(0, 3)
        : allEvents.filter((evt) => evt.category === category).slice(0, 3);

    if (eventsCountEl) {
      eventsCountEl.textContent = `Showing ${filtered.length} ${category === "All" ? "upcoming" : category.toLowerCase()} ${filtered.length === 1 ? "gathering" : "gatherings"}`;
    }

    if (!filtered.length) {
      eventsGrid.innerHTML = `
        <div class="card card-padded text-center">
          <p class="eyebrow">No matches</p>
          <p class="text-sm text-muted mt-2">No upcoming events in this category right now.</p>
        </div>
      `;
      return;
    }

    eventsGrid.innerHTML = filtered
      .map((evt) => {
        const isFull = Boolean(evt.isFull);
        const badgeClass = isFull
          ? "badge badge-secondary"
          : String(evt.badgeLabel || "").startsWith("LIVE")
          ? "badge badge-accent"
          : "badge badge-muted";
        const rightText = isFull
          ? `${evt.registeredCount}/${evt.capacity} FULL`
          : `${evt.spotsLeft} SPOTS LEFT`;
        const btnClass = isFull
          ? "btn btn-tertiary btn-full mt-4"
          : "btn btn-outline-tertiary btn-full mt-4";
        const progressClass = isFull
          ? "landing-capacity-progress landing-capacity-progress--full"
          : "landing-capacity-progress";

        return `
          <article class="landing-event-card">
            <div class="landing-event-media">
              <img
                src="${esc(evt.imageUrl)}"
                alt="${esc(evt.imageAlt || evt.title)}"
                loading="lazy"
                decoding="async"
                width="1536"
                height="1024"
              />
            </div>
            <div class="landing-event-body">
              <div class="landing-event-top">
                <span class="${badgeClass} badge-mono">${esc(evt.badgeLabel)}</span>
                <span class="eyebrow-mono">${esc(rightText)}</span>
              </div>
              <h3 class="landing-event-title">${esc(evt.title)}</h3>
              <div class="landing-event-meta">
                <span><iconify-icon icon="lucide:calendar" aria-hidden="true"></iconify-icon> ${esc(evt.dateLabel)}</span>
                <span><iconify-icon icon="lucide:map-pin" aria-hidden="true"></iconify-icon> ${esc(evt.venue)} · ${esc(evt.department)}</span>
              </div>
              <div class="landing-capacity-wrap">
                <progress
                  class="${progressClass}"
                  value="${Number(evt.registeredCount) || 0}"
                  max="${Number(evt.capacity) || 100}"
                  aria-label="Registration capacity for ${esc(evt.title)}"
                ></progress>
                <a href="pages/student/event-details.html?id=${esc(evt.id)}" class="${btnClass}">
                  ${isFull ? "Join Waitlist" : "View Details"}
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("landing-filter-pill--active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderEvents(category);
    });
  });

  try {
    allEvents = await fetchData("events");
    if (Array.isArray(allEvents) && allEvents.length) {
      const totalSpots = allEvents.reduce((sum, evt) => sum + (evt.isFull ? 0 : Number(evt.spotsLeft || 0)), 0);
      const uniqueClubs = new Set(allEvents.map((e) => e.department).filter(Boolean)).size;

      const statEvents = document.getElementById("stat-events-count");
      const statSeats = document.getElementById("stat-seats-count");
      const statClubs = document.getElementById("stat-clubs-count");
      if (statEvents) statEvents.textContent = String(allEvents.length).padStart(2, "0");
      if (statSeats) statSeats.textContent = String(totalSpots);
      if (statClubs) statClubs.textContent = String(uniqueClubs).padStart(2, "0");

      const featured = allEvents[0];
      const featuredCard = document.getElementById("featured-event-card");
      const featuredTitle = document.getElementById("featured-event-title");
      const featuredDate = document.getElementById("featured-event-date");
      const featuredVenue = document.getElementById("featured-event-venue");
      if (featuredCard) featuredCard.href = `pages/student/event-details.html?id=${esc(featured.id)}`;
      if (featuredTitle) featuredTitle.textContent = featured.title;
      if (featuredDate) featuredDate.textContent = featured.dateLabel;
      if (featuredVenue) featuredVenue.textContent = featured.venue;

      renderEvents("All");
    }
  } catch (err) {
    if (eventsGrid) {
      eventsGrid.innerHTML = `
        <div class="card card-padded text-center">
          <p class="eyebrow">Programme unavailable</p>
          <p class="text-sm text-muted mt-2">Open this page over a local server to view live campus event listings.</p>
          <a href="pages/student/events.html" class="btn btn-outline-tertiary mt-4">Browse Events Catalogue</a>
        </div>
      `;
    }
  }
})();
