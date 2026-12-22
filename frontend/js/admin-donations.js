// Person 2: item donations and money donations
(window.AdminModules ||= []).push({
  sections: {
    posts: ["Item donations", "/admin/donation-posts", ["id", "title", "category", "donor_id", "location", "status"]],
    money: ["Money donations", "/admin/money-donations", ["id", "donor_id", "campaign_id", "amount", "created_at"]],
  },
  sample: {
    posts: [{ id: 1, donor_id: 2, title: "Children’s coats", category: "Clothes", location: "Damanhour", status: "Available" }],
    money: [{ id: 1, donor_id: 2, campaign_id: 1, amount: 500, created_at: "2026-12-10" }],
  },
  cards: (data) => [["money", (data.money || []).reduce((s, d) => s + Number(d.amount), 0).toLocaleString(), "Total money donated"]],
  buttons: (key, r, b, demo) => (key === "posts" ? b("delete", "Delete", "bad", !demo) : ""),
  run: ({ action, key, row, data }) => {
    if (key === "posts" && action === "delete") data.posts = data.posts.filter((r) => r !== row);
  },
});
