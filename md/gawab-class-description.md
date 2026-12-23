# Gawab – Class Diagram Description

<img
src="media/gawab-class-description_115768faf1b77cd01bb62c0c2926a2ad53eff63c.png"
style="width:6.25in;height:6.34375in" />

## Class descriptions

| **Class**                | **Description**                                                             | **Associations**                                      |
|--------------------------|-----------------------------------------------------------------------------|-------------------------------------------------------|
| **User**                 | Any account in the system: donor, charity or admin, set by role             | Linked to all other classes, directly or through them |
| **DonationPost**         | An item offered by a donor. Status: Draft, Available, Claimed or Accepted   | Belongs to one donor; has claims                      |
| **Claim**                | A charity’s request for a donation. Status: Claimed, Accepted or Rejected   | Belongs to one post and one charity                   |
| **Campaign**             | A fundraising campaign with a goal and deadline; needs admin approval       | Belongs to one charity                                |
| **MoneyDonation**        | A record of money given to a campaign (online payment is not connected yet) | Belongs to one donor and one campaign                 |
| **VolunteerOpportunity** | A volunteering opportunity published by a charity                           | Belongs to one charity; has applications              |
| **VolunteerApplication** | A request to volunteer. Status: Pending, Accepted or Rejected               | Belongs to one volunteer; the opportunity is optional |
| **Announcement**         | News or a need published by a charity                                       | Belongs to one charity; may refer to a campaign       |
| **Notification**         | A message to a user, marked read or unread                                  | Belongs to one user                                   |
