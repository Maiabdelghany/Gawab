// Person 1: users, volunteering, announcements
(window.AdminModules ||= []).push({
  sections: {
    users: ["Users", "/admin/users", ["id", "name", "email", "role", "is_verified", "created_at"]],
    opportunities: ["Volunteering", "/opportunities", ["id", "title", "charity_id", "needed", "when_text", "location"]],
    announcements: ["Announcements", "/announcements", ["id", "title", "charity_id", "event_date", "location"]],
  },
});
