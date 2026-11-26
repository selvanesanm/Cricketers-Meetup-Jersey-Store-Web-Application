# Cricketers Meet Up

The website uses a FastAPI backend and MySQL database to save event
registrations and jersey orders. The MySQL database is named `event`; it has
three tables: `login`, `register`, and `jersey`. FastAPI connects to MySQL with
the PyMySQL package. Uvicorn runs the backend, and React is served by
the backend after a production build.

## Run it on Windows

1. Install MySQL Server.
2. For a new setup, run `schema.sql`. For the existing database, back it up
   and run `migrate_remove_aadhaar_hash.sql` once to remove old Aadhaar hashes.
3. In PowerShell, open the project folder and install the Python and JavaScript
   packages:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   npm.cmd install
   ```

4. Set your MySQL login details:

   ```powershell
   $env:DB_HOST = "localhost"
   $env:DB_USER = "root"
   $env:DB_PASSWORD = "root"
   $env:DB_NAME = "event"
   $env:SESSION_SECRET_KEY = "replace-this-with-a-long-random-value"
   ```

   The app defaults to the MySQL username `root` and password `root`. Your
   MySQL server must already have this password configured for its `root`
   account. This simple password is for local practice only; use a stronger
   password for a real or publicly accessible server.

   The login demo stores passwords as plain text at the user's request. This is
   unsafe: use password hashing before putting the app online or using real
   accounts. For an existing database, back it up and run
   `migrate_plaintext_login_passwords.sql` once. Existing passwords cannot be
   recovered from their hashes, so the migration clears them; users can set a new
   password from the Create account form using the same email.

5. Build the React website:

   ```powershell
   npm.cmd run build
   ```

6. Start the FastAPI backend and website:

   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
   ```

   Open <http://127.0.0.1:8000>. For frontend development with hot reload, run
   `npm.cmd run dev` in another PowerShell window and open
   <http://127.0.0.1:5173>; Vite proxies API requests to FastAPI on port 8000.
   If you open the static pages with VS Code Live Server, leave FastAPI running
   too; the pages send their form data to the FastAPI backend.

The API checks the submitted forms and saves them to MySQL. Each Aadhaar number
can register once and order one jersey. A mobile number can also place only one
jersey order. Aadhaar numbers are stored directly in the database. Because
Aadhaar is sensitive information, keep the database private and do not deploy
this plaintext-storage setup to a public server.
Accounts created on `auth.html` are stored in MySQL in the `password` column.
Event registration requires a valid login session. Keep FastAPI running between
login and registration; set `SESSION_SECRET_KEY` to a private random value so
sessions remain valid when the server restarts. `FLASK_SECRET_KEY` is also
accepted as a backward-compatible environment variable.
The event accepts at most 100 registrations. The registration page shows the
current count from MySQL, and the API checks the limit before saving. There is
no separate member-account limit. A jersey can only be ordered with an Aadhaar
number already used for event registration, and each registered Aadhaar number
can order at most one jersey.
The server checks required fields, email format, and names (3 to 120 characters
using letters and common punctuation) before saving account, registration, or
jersey-order forms.
## API routes

- `POST /api/registrations` saves an event registration.
- `GET /api/registration-count` returns the current registration total,
  capacity, and remaining seats.
- `POST /api/orders` saves a jersey selection and size, checking both Aadhaar
  and mobile number for an earlier order.
- `POST /api/accounts` creates an account.
- `POST /api/login` checks the account email and password.

Run the tests with `py -m unittest discover -s tests`.

## Where to find the main code

- `src/main.jsx` contains the React pages and form submit functions.
- `app.py` contains the FastAPI routes that validate the forms and talk to MySQL.
- `schema.sql` creates the `event` database and its three tables.
- `home.css`, `form.css`, `jersey.css`, and `auth.css` style each page.
- `tests/test_app.py` checks form validation, login, and duplicate limits.

For example, a registration form sends its values to `/api/registrations`.
FastAPI validates the values, saves them in the `register` table, and sends a
success or error message back to React.

The visible website pages are React components in `src/main.jsx`. The root,
`home.html`, `form.html`, `jersey.html`, and `auth.html` URLs are served by
FastAPI and React chooses which page to display. The older page-specific
JavaScript files are kept for compatibility; React uses the submit handlers
in `src/main.jsx`.

One older jersey order in the existing database has no recoverable Aadhaar
number. After its old Aadhaar hash is removed, the saved mobile number still
prevents another order from that number, but the missing Aadhaar cannot be used
to check a different mobile number.
