// Person 2: item donations and money donations
(window.AdminModules ||= []).push({
  sections: {
    posts: ["Item donations", "/admin/donation-posts", ["id", "title", "category", "donor_id", "location", "status"]],
    money: ["Money donations", "/admin/money-donations", ["id", "donor_id", "campaign_id", "amount", "created_at"]],
  },
  cards: (data) => [["money", (data.money || []).reduce((s, d) => s + Number(d.amount), 0).toLocaleString(), "Total money donated"]],
});
