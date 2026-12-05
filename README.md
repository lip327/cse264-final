
# CSE264 Final Project: Lost and Found
## By Yandel Santos, Grey Gibson, Liam Patten
## yas226@lehigh.edu, gcg323@lehigh.edu, lip327@lehigh.edu

## Goal

Our project is a web app for a Campus Lost & Found, where students can post items they lost or found on campus. Right now lost items get posted in random group chats or left at the front desk of various buildings across campus, so they are hard to track down. Our app puts everything in one searchable place. 

## Tech stack

1. Backend - prisma
 * We have a schema.prisma file which holds our schema for the db. It has tables for users and for items. The server runs on express which uses the prisma routes to communicate with the db. 
2. Frontend - React
 * The frontend is built with React. The web app homepage is where users can add their items. They also have a profile page which displays all the items theyve reported lost. An admin page lets any user with an admin role change users' role.
3. Database - sqlite
 * Data gets held in sqlite. That way the database is accessed locally and kept close to the other parts of the code.
4. Cookies - user information
 * Cookies help us retain user information while they use the site. It lets the web app differentiate between accounts who have the user role or the admin role. 

## Setup

1. Starting backend server
 * To start the backend server which is the way the web app communciates with the database, open a terminal and go the folder where you cloned the repo. Run:
 ```bash
cd cse264-final/backend/final_backend
npm install
npx prisma generate
npx prisma migrate dev
node src/server.js
```
 * This will put you into the folder for the next js project that runs the frontend part of the web app. npm install will get all the required dependencies for running the pages. `npx prisma generate` will get the necessary prisma files. `npx prisma migrate dev` will create a sqlite db file and apply the schema (you will need sqlite installed and in your path variable). Once all that is done then do `node src/server.js`. server.js is the file with the express app which starts the server.

2. Starting the web app
To boot up the frontend open another terminal and go to the folder where you cloned the repo and do:
```bash
cd cse264-final/frontend/thing
npm install
npm run dev
```
 * This will put you into the folder for the next js project that runs the frontend part of the web app. npm install will get all the required dependencies for running the pages. Once it finishes installing then do `npm run dev`. The web app will start and you can go into your browser and type http://localhost:3000, which takes you to the login page. 
3. Creating an account
 * To create an account, click the link that takes you to the sign up page. Or you can do http://localhost:3000/signup. Either way, when you login or signup youll be directed to the homepage. If you arent logged in or dont have an account you can browse the page, but not add or edit posts.

![Login page](/images/login.png "Login page")

4. Homepage links 
 * If you are in your account and at the homepage, there is a hotbar at the top with a few buttons. One will be labeled with your username which is for your profile page. It will have a summary of the items youve posted. There is also a sign out button. If you are an admin you will have a button to go to the admin page too. 
5. Using homepage
 * Below the hotbar is a filter where you can filter item by whether they were found, not found, or neither if you want to see all items. There is also a search bar where you can look for items. 
 * To add a post, you can click 'Add item' and it will open a form to add a new item. You can type the name of what you lost and give a description. Any user can edit their posts if they would like. You can change the status of your item to 'Found' or 'Not Found', or change the name and description of the item. You also may delete your item if youd like. Admins may edit or delete all items.

![Homepage](/images/homepage.png "Homepage")

6. Admin / profile page
 * The profile page is very similair to the homepage, the main difference is that it just shows the items youve reported. 
 * The admin page shows all users and their roles. You can filter users by their roles or search for a particular user. You can also change a user to admin or from a user to admin. It is only accessible by admins.

## API Guide

### Routes used by users on the homepage or profile page:

SAMPLE: Get all items
GET /items

Returns all items that have been reported.

Example response (200):
{ {"item_id": 1, "name": "bike", "description": "a black bike", "returned": false, "username": "test", "created": "2026-12-02T05:05:15.053+00:00"}, { "item_id": 2, "name": "book", "description": "a black book", "returned": true, "username": "test2", "created": "2026-14-02T05:05:15.053+00:00" } }

SAMPLE: Get item
GET /item/:id

Return one item by item id

Example response (200):

{"item_id": 1, "name": "bike", "description": "a black bike", "returned": false, "username": "test", "created": "2026-12-02T05:05:15.053+00:00"}

SAMPLE: Get items for a user
GET /items/:username

Return all items for a user by username.

Example response (200):

{ {"item_id": 1, "name": "bike", "description": "a black bike", "returned": false, "username": "test", "created": "2026-12-02T05:05:15.053+00:00"}, { "item_id": 2, "name": "book", "description": "a black book", "returned": true, "username": "test", "created": "2026-14-02T05:05:15.053+00:00" } }

SAMPLE: Add item
POST /add-item

Adds an item that was lost

Example response (201):

{"item_id": 1, "name": "bike", "description": "a black bike", "returned": false, "username": "test", "created": "2026-12-02T05:05:15.053+00:00"}

Example Response (409):

{error: "Must be logged in"}

SAMPLE: Edit item 
PUT /item/:id

Edits an item by item id. Can be used for return status, description or name.

Example response (200):

{"item_id": 1, "name": "bike", "description": "a black bike", "returned": false, "username": "test", "created": "2026-12-02T05:05:15.053+00:00"}

Example response (404):

{error: "Item with item_id ${id} does not exist in the database"}

SAMPLE: Delete item
DELETE /delete/item/:id

Deletes item that was reported by item id

Example response (200):

{"item_id": 1, "name": "bike", "description": "a black bike", "returned": false, "username": "test", "created": "2026-12-02T05:05:15.053+00:00"} 

Example response (404):

{error: "Item with item_id ${id} does not exist in the database"}

### Routes used on admin page.

SAMPLE: Get all accounts
GET /users

Returns all registered admins or users.

Example response (200):

{ {"user_id": 1, "role": "admin", "username": "test"}, { "user_id": 2, "role": "user", "username": "test2" } }

SAMPLE: Change role
PUT /change-role/:id

For changing the role of an account on the admin page. Does it by user id

Example response (200):

{"user_id": 1, "role": "admin", "username": "test"}

Example response (404):

{error: "Cannot change own users role"}

### Accounts

SAMPLE: Creating account
POST /signup

For adding an account on the signup page

Example response (201):

{"user_id": 1, "role": "admin", "username": "test"}

