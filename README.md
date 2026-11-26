# Cricketers Meet-Up & Jersey Store Web Application

A web application developed for cricket fans to register for a cricket meet-up event and purchase cricket jerseys. Users can create an account, log in, register for the event, and select jerseys with their preferred size.

## Features

* User registration and login
* Cricket meet-up event registration
* Maximum 100 event participants
* Jersey browsing and ordering
* Jersey size selection
* Form validation
* MySQL database storage
* Responsive user interface

## Technologies Used

* **Frontend:** React, HTML, CSS, JavaScript
* **Backend:** Python, FastAPI
* **Database:** MySQL
* **Tools:** Vite, Uvicorn, PyMySQL

## How It Works

Users create an account and log in to register for the cricket meet-up. They can also browse jerseys, select their preferred size, and place an order. The backend validates the submitted information and stores the registration and order details in the MySQL database.

## Project Setup

1. Install Python, Node.js, and MySQL.

2. Create the database using `schema.sql`.

3. Install Python dependencies:

   `pip install -r requirements.txt`

4. Install frontend dependencies:

   `npm install`

5. Build the React application:

   `npm run build`

6. Run the backend:

   `python -m uvicorn app:app --reload`

7. Open `http://127.0.0.1:8000` in your browser.

## Project Structure

* `src/main.jsx` – React components and frontend functionality
* `app.py` – Backend APIs and database operations
* `schema.sql` – Database and table creation
* `tests/` – Application tests
* CSS files – Website styling

---

**Developed using React, Python, FastAPI, REST APIs, and MySQL.**
