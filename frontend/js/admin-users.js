// Person 1: users, volunteering, announcements
(window.AdminModules ||= []).push({
  sections: {
    users: ["Users", "/admin/users", ["id", "name", "email", "role", "is_verified", "created_at"]],
    opportunities: ["Volunteering", "/opportunities", ["id", "title", "charity_id", "needed", "when_text", "location"]],
    announcements: ["Announcements", "/announcements", ["id", "title", "charity_id", "event_date", "location"]],
  },
  sample: {
    users: [[1, "admin", "Administrator", true], [2, "donor", "Amira Hassan", false], [3, "charity", "Nourish Together", true], [4, "charity", "Hope House", false]]
      .map(([id, role, name, is_verified]) => ({ id, role, name, email: `user${id}@example.com`, phone: "01000000000", is_verified, created_at: "2026-12-01" })),
    opportunities: [{ id: 1, charity_id: 3, title: "Food packing", needed: 8, when_text: "Fridays", location: "Damanhour" }],
    announcements: [{ id: 1, charity_id: 3, title: "Blanket drive", event_date: "2027-01-05", location: "Damanhour" }],
  },
  // Deleting needs a backend endpoint, so it only works on sample data
  buttons: (key, r, b, demo) => (key === "users" && r.role !== "admin" ? b("delete", "Delete", "bad", !demo) : ""),
  run: ({ action, key, row, data }) => {
    if (key === "users" && action === "delete") data.users = data.users.filter((r) => r !== row);
  },
});
