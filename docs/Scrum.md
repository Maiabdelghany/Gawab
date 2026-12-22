Gawab – Scrum Meeting Notes
This document records the team's Scrum meetings, discussions, decisions, and assigned tasks throughout the development of Gawab.
________________________________________
Meeting 1 – Project Planning
Date: [13/11/2026]
Attendees:
•	Kareem Mohamed Gamal
•	Mai Abdelghany Sabry
•	Mennaallah Mahmoud Sobhy
•	Salma Mohamed Wagdy
•	Tasneem Mohammed Mahmoud

Meeting Objective:
Discuss the project requirements and organize the team's responsibilities.
Discussion Points:
•	Discussed the main idea and objectives of Gawab.
•	Identified the main users: donors and charities.
•	Discussed the main website sections.
•	Reviewed the project requirements and deadlines.

Decisions Made:
•	Divide the development team into two groups: Frontend and Backend.
•	Tasneem, Salma and Menna will be responsible for Frontend development.
•	Kareem and Mai will be responsible for Backend development.
•	Use GitHub for collaboration and version control.

Action Items:
Team Members	Assigned Responsibilities
Members 1, 2, and 3	Develop the Frontend of the Gawab website, including its pages and user interface.
Members 4 and 5	Develop the Backend of the Gawab website and handle server-side functionality.
________________________________________
Meeting 2 – Development Progress
Date: [9/12/2026]
Attendees:
•	Kareem Mohamed Gamal
•	Mai Abdelghany Sabry
•	Mennaallah Mahmoud Sobhy
•	Salma Mohamed Wagdy
•	Tasneem Mohammed Mahmoud

Meeting Objective:
Review the development progress and discuss any difficulties.
Discussion Points:
•	Review the progress of each assigned section.
•	Discuss implementation problems.
•	Check whether the website pages follow the planned design.

Decisions Made:
•	Continue developing the assigned sections.
•	Report any problems to the team.
•	Prepare the sections for integration.

Action Items:
•	Each member continues working on their assigned section.
•	Review and test completed pages.
•	Prepare for the next team meeting.

Tasks Finished:
•	Tasneem: Built the Home page and the account flow, where users choose donor or charity and then log in or sign up.
•	Salma: Designed and developed the charity pages, where charities can browse and claim donations.
•	Menna: Designed and developed the donor pages, where donors can post items for donation.
•	Kareem: Built main app, Connected endpoints
•	Mai: Created Database schema, Database connection to backend

Problems and Solutions:
Tasneem: Home page, Login and Sign-up pages
•	Problem: Donors and charities need different sign-up details, so one form didn't suit both.
•	Solution: We added an account type choice, followed by a separate form for each.
Salma: Charity pages
•	Problem: Charities had difficulty finding the donations they needed.
•	Solution: We organized donations into categories.
Menna: Donations pages
•	Problem: Different items were mixed together and hard to browse.
•	Solution: We added categories like clothes, food, medicine and electronics.
Kareem: Main App
•	Problem: App test requests/connection to server didn’t work.
•	Solution: Rebuilt a test app from scratch until the issue was found
Mai: Database connection 
•	Problem: The database didn’t connect, the app didn’t run.
•	Solution: Checked the .env file to see that connection port was incorrect.

New Task Division:
•	Tasneem: Write SRS document.
•	Salma: Test Admin page
•	Menna: Create the UML diagrams
•	Kareem: Connect admin endpoints
•	Mai: Admin Database table , Finalize ci/cd automation 
