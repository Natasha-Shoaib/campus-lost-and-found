Lost and Found Platform
A campus lost and found web app built with the MERN stack (MongoDB, Express.js, React, Node.js). Students report lost and found items, get match suggestions with a score, message each other, claim items by proving ownership, and admins keep the platform clean. Built for the Full Stack Development course (3rd semester).
Credits
This project is based on campus-lost-and-found by Aman-Jaiman, which provided the starting point: registration and login, reporting lost and found items, an item list, basic search and a resolve action. Every other feature below was added by the two of us:
• Maham Ashraf (MahamAshrafGill)
• Natasha Shoaib (Natasha-Shoaib)
The Git history shows who wrote what. Each feature was built on its own branch and merged into main with a pull request.
Who built what
Feature	Built by	Pull request
Messaging between users, with poster email and college ID hidden (6.5)	Maham	#3
Admin panel: statistics, block users, delete posts (6.7)	Maham	#5
In-app notifications with a bell icon (6.8)	Maham	#7
Claims and ownership verification (6.9)	Maham	#11
University email restriction at registration (6.1)	Maham	#12
Local photo storage when ImageKit is not set up	Maham	branch fix-local-photos
Manual test checklist covering every feature	Maham	not in the repo
User roles, blocked flag and admin check	Natasha	#2
ImageKit made optional so the backend starts without keys	Natasha	#1
Item status: open, matched, returned (6.6)	Natasha	#4
Edit and delete own posts	Natasha	#6
Item details page	Natasha	#9
Campus location dropdown, location and date filters (6.10, 6.3)	Natasha	#10
Matching with a score, categories and the Matches page (6.4)	Natasha	#13
Email when a match is found (6.11)	Natasha	branch feature-match-email
Category filter on the item lists (6.3)	Natasha	merged into main
Features
• User accounts: register and log in with a college ID, passwords stored as bcrypt hashes, sessions with JSON Web Tokens. Registration can be limited to university emails.
• Report items: post a lost or found item with a category, campus location, date, description and optional photo. New posts are Open.
• Browse, search and filter: keyword search, plus filters for location, date range and category. Newest posts first.
• Match suggestions: a lost item is compared with found items and each pair gets a score out of 100 (same category 30, same location 30, date closeness 20, keyword similarity 20). Pairs scoring 60 or more are saved and shown on the Matches page.
• Messaging: users contact a poster through the platform. Posters’ emails and college IDs are never shown, only name and department.
• Item status: Open, Matched and Returned. Returned items leave the public listing.
• Claims and ownership verification: someone claiming a found item describes proof of ownership, and the poster (or an admin) approves or rejects it. Approving marks the item as returned.
• Notifications: a bell icon with an unread count, for messages, matches and claim decisions.
• Email on a match: both users get an email when a possible match is found.
• Admin panel: statistics, a list of users with block and unblock, and a list of posts with delete.
Tech stack
React (Vite) and Axios on the frontend. Node.js and Express on the backend, with MongoDB (Mongoose), JSON Web Tokens, bcryptjs, Multer for photo uploads and Nodemailer for emails.
Project structure
• Backend/src: controllers, models, routes, middlewares, services and utils.
• Frontend/src: pages, components, layout, services and utils.
Getting started
You need Node.js and a free MongoDB Atlas cluster.
1.  Clone the repository:
git clone https://github.com/Natasha-Shoaib/campus-lost-and-found.git
2.  Set up the backend. Copy Backend/.env.example to Backend/.env and fill in your own values (see the table below). Then:
cd Backend
npm install --ignore-scripts
node server.js
The backend runs on port 5000. Wait for the line saying MongoDB connected.
3.  Set up the frontend in a second terminal:
cd Frontend
npm install --ignore-scripts
npm run dev
Open http://localhost:5173. Vite forwards /api and /uploads to the backend on port 5000.
Environment variables (Backend/.env)
Variable	What it does
MONGO_URI	Your MongoDB Atlas connection string, ending with the database name
JWT_SECRET	A long random text used to sign login tokens
JWT_EXPIRES_IN	Token lifetime in days
PORT	Backend port (5000)
NODE_ENV	development
CLIENT_URLS	Allowed frontend addresses, separated by commas
ALLOWED_EMAIL_DOMAIN	Only emails from this domain can register (for example lgu.edu.pk). Leave it blank to allow any email while testing.
EMAIL_SERVICE, EMAIL_USER, EMAIL_PASSWORD	Optional. The Gmail account and app password used to send match emails. If they are missing, emails are skipped and everything else still works.
Never commit your .env file. It holds your database password and is already listed in .gitignore.
Creating an admin
New accounts are students. To make an admin, open your database in Atlas (Browse Collections, users), edit the user and change role from student to admin. Then log out and log in again.
Photos
Photos are saved in Backend/uploads on the computer that runs the backend, and served at /uploads. If ImageKit keys are set in .env, photos go to ImageKit instead.
Testing
Every feature was tested by hand with two or more accounts, using the browser and PowerShell requests: accounts and the email restriction, posting with photos, search and filters, matching and its notifications, messaging, status changes, the admin panel, claims and their edge cases, and the match email. All checks passed.
Known limitations
• Photos exist only on the computer that uploaded them, so post demo items on the computer that runs the demo.
• Match emails can land in the spam folder, because they are sent from a new free Gmail address.
• A few moderate and high warnings from npm audit remain in development dependencies. They were left alone because the only fix would upgrade major versions and could break the project.
