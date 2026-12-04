(function (global) {
  "use strict";

  const path = (global.location && global.location.pathname) || "";
  let mockPath = "../../data";
  if (path.includes("/pages/student/") || path.includes("/pages/shared/") || path.includes("/pages/president/") || path.includes("/pages/admin/")) {
    mockPath = "../../data";
  } else if (path.includes("/pages/")) {
    mockPath = "../data";
  } else {
    mockPath = "./data";
  }

  global.EMS_CONFIG = {
    USE_MOCK: true,
    API_BASE_URL: "/api/v1",
    MOCK_BASE_PATH: mockPath,
    ENDPOINTS: {
      users: "/users",
      events: "/events",
      registrations: "/student/registrations",
      waitlist: "/student/waitlist",
      attendance: "/student/attendance",
      certificates: "/student/certificates",
      gallery: "/gallery",
      notifications: "/notifications",
      budgets: "/president/budgets",
      presidentEvents: "/president/events"
    },
    MOCK_FILES: {
      users: "users.json",
      events: "events.json",
      registrations: "registrations.json",
      waitlist: "waitlist.json",
      attendance: "attendance.json",
      certificates: "certificates.json",
      gallery: "gallery.json",
      notifications: "notifications.json",
      budgets: "budgets.json",
      presidentEvents: "president-events.json"
    }
  };
})(window);
