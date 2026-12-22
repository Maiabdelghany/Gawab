// Person 3: charities, campaigns, approvals
(() => {
  const pending = (data) => [
    ...(data.charities || []).filter((c) => !c.is_verified).map((r) => ["charities", r]),
    ...(data.campaigns || []).filter((c) => c.status === "Pending approval").map((r) => ["campaigns", r]),
  ];
  (window.AdminModules ||= []).push({
    pending,
    sections: {
      charities: ["Charities", "/admin/charities", ["id", "name", "email", "phone", "is_verified"]],
      campaigns: ["Campaigns", "/admin/campaigns", ["id", "title", "charity_id", "goal", "raised", "status"]],
    },
    sample: {
      charities: [[3, "Nourish Together", true], [4, "Hope House", false]]
        .map(([id, name, is_verified]) => ({ id, role: "charity", name, email: `user${id}@example.com`, phone: "01000000000", is_verified })),
      campaigns: [
        { id: 1, charity_id: 3, title: "Winter blankets", goal: 20000, raised: 7500, status: "Active" },
        { id: 2, charity_id: 3, title: "School bags", goal: 9000, raised: 0, status: "Pending approval" },
      ],
    },
    cards: (data) => [["approvals", pending(data).length, "Pending approvals"]],
    buttons: (key, r, b) => {
      if (key === "charities") return r.is_verified ? b("unverify", "Unverify", "bad") : b("verify", "Verify", "ok");
      if (key === "campaigns" && r.status === "Pending approval") return b("approve", "Approve", "ok") + b("reject", "Reject", "bad");
      return "";
    },
    run: async ({ action, key, id, row, data, demo, api }) => {
      if (key === "charities") {
        const is_verified = action === "verify";
        if (!demo) await api.patch(`/admin/charities/${id}/verification`, { is_verified });
        [...data.charities, ...(data.users || [])].filter((r) => r.id === id).forEach((r) => (r.is_verified = is_verified));
      } else if (key === "campaigns") {
        const status = action === "approve" ? "Active" : "Rejected";
        if (!demo) await api.patch(`/admin/campaigns/${id}/review`, { status });
        row.status = status;
      }
    },
  });
})();
