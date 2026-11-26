import json
import logging
import os
import re
import secrets
from pathlib import Path

import pymysql
from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware
from starlette.responses import FileResponse, JSONResponse


app = FastAPI(title="Cricketers Meet Up API")
app.add_middleware(
    SessionMiddleware,
    secret_key=(
        os.getenv("SESSION_SECRET_KEY")
        or os.getenv("FLASK_SECRET_KEY")
        or secrets.token_hex(32)
    ),
    same_site="lax",
    https_only=False,
)
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

PROJECT_FOLDER = Path(__file__).parent.resolve()
REGISTRATION_LIMIT = 100
EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@"
    r"(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+"
    r"[A-Za-z]{2,}"
)
logger = logging.getLogger(__name__)


async def get_json_object(request: Request):
    content_type = request.headers.get("content-type", "").split(";", 1)[0].strip()
    if content_type != "application/json":
        return None

    try:
        data = await request.json()
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None
    return data if isinstance(data, dict) else None


def is_valid_email(email):
    if len(email) > 254 or ".." in email:
        return False

    local_part, separator, domain = email.partition("@")
    if not separator or len(local_part) > 64 or domain.startswith("."):
        return False

    return EMAIL_PATTERN.fullmatch(email) is not None


def is_valid_name(name):
    name = name.strip()
    allowed_punctuation = " -'’."
    return (
        3 <= len(name) <= 120
        and any(character.isalpha() for character in name)
        and all(
            character.isalpha() or character in allowed_punctuation
            for character in name
        )
    )


def get_db_connection():
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", "root"),
        database=os.getenv("DB_NAME", "event"),
    )


def acquire_capacity_lock(cursor, lock_name):
    cursor.execute("SELECT GET_LOCK(%s, 10)", (lock_name,))
    result = cursor.fetchone()
    return result is not None and result[0] == 1


def json_error(message, status_code):
    return JSONResponse({"error": message}, status_code=status_code)


@app.get("/")
def home():
    react_index = PROJECT_FOLDER / "dist" / "index.html"
    if react_index.is_file():
        return FileResponse(react_index)
    return FileResponse(PROJECT_FOLDER / "home.html")


@app.get("/api/session")
def current_session(request: Request):
    account_email = request.session.get("account_email")
    account_name = request.session.get("account_name")
    if not account_email or not account_name:
        return json_error("Log in before registering for the event.", 401)
    return JSONResponse({"email": account_email, "name": account_name})


@app.post("/api/logout")
def logout(request: Request):
    request.session.clear()
    return JSONResponse({"message": "You have logged out."})


@app.get("/api/registration-count")
def registration_count():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT COUNT(*) FROM `register`", ())
        count = cursor.fetchone()[0]
        return JSONResponse(
            {
                "registered": count,
                "capacity": REGISTRATION_LIMIT,
                "remaining": max(REGISTRATION_LIMIT - count, 0),
                "full": count >= REGISTRATION_LIMIT,
            }
        )
    except pymysql.MySQLError as error:
        logger.error("Could not read registration count: %s", error)
        return json_error("Could not read the registration count.", 503)
    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.post("/api/accounts")
def create_account(request: Request, data=Depends(get_json_object)):
    if data is None:
        return json_error("Send the form as JSON.", 400)

    name = data.get("full_name")
    email = data.get("email")
    password = data.get("password")

    if not isinstance(name, str) or not is_valid_name(name):
        return json_error("Enter a valid name with at least 3 characters.", 400)
    if not isinstance(email, str) or not is_valid_email(email.strip()):
        return json_error("Enter a valid email address.", 400)
    if not isinstance(password, str) or len(password) < 8:
        return json_error("Password must be at least 8 characters.", 400)
    if data.get("agree") is not True:
        return json_error("Accept the terms to create an account.", 400)

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        account_email = email.strip().lower()
        cursor.execute(
            "SELECT id, password FROM `login` WHERE email = %s",
            (account_email,),
        )
        existing_account = cursor.fetchone()

        if existing_account:
            if existing_account[1]:
                return json_error("An account with this email already exists.", 409)

            cursor.execute(
                "UPDATE `login` SET full_name = %s, password = %s WHERE id = %s",
                (name.strip(), password, existing_account[0]),
            )
            message = "Your password was reset. You can now log in."
        else:
            cursor.execute(
                """
                INSERT INTO `login` (full_name, email, password)
                VALUES (%s, %s, %s)
                """,
                (name.strip(), account_email, password),
            )
            message = "Account created. Please log in."

        connection.commit()
        return JSONResponse({"message": message}, status_code=201)
    except pymysql.MySQLError as error:
        if connection:
            connection.rollback()
        if error.errno == 1062:
            return json_error("An account with this email already exists.", 409)
        logger.error("Could not create account: %s", error)
        return json_error(
            "Could not create account. Check the MySQL connection.", 503
        )
    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.post("/api/login")
def login(request: Request, data=Depends(get_json_object)):
    if data is None:
        return json_error("Send the form as JSON.", 400)

    email = data.get("email")
    password = data.get("password")
    if not isinstance(email, str) or not is_valid_email(email.strip()):
        return json_error("Enter a valid email address.", 400)
    if not isinstance(password, str) or not password:
        return json_error("Enter your email and password.", 400)

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        account_email = email.strip().lower()
        cursor.execute(
            "SELECT full_name, password FROM `login` WHERE email = %s",
            (account_email,),
        )
        account = cursor.fetchone()
        if not account or account[1] != password:
            return json_error("Email or password is incorrect.", 401)

        request.session.clear()
        request.session["account_email"] = account_email
        request.session["account_name"] = account[0]
        return JSONResponse(
            {"name": account[0], "message": f"Welcome, {account[0]}!"}
        )
    except pymysql.MySQLError as error:
        logger.error("Could not check login: %s", error)
        return json_error("Could not log in. Check the MySQL connection.", 503)
    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.post("/api/registrations")
def register(request: Request, data=Depends(get_json_object)):
    account_email = request.session.get("account_email")
    if not account_email:
        return json_error("Log in before registering for the event.", 401)

    if data is None:
        return json_error("Send the form as JSON.", 400)

    name = data.get("full_name")
    email = data.get("email")
    phone = data.get("phone")
    aadhaar = data.get("aadhaar")
    city = data.get("city")

    if not all(isinstance(value, str) for value in (name, email, phone, aadhaar, city)):
        return json_error("Complete all text fields.", 400)

    name = name.strip()
    email = email.strip().lower()
    phone = phone.strip()
    aadhaar = re.sub(r"\s", "", aadhaar)
    city = city.strip()
    age = data.get("age")
    gender = data.get("gender")
    pass_type = data.get("pass_type")

    if not is_valid_name(name):
        return json_error("Enter a valid name with at least 3 characters.", 400)
    if not is_valid_email(email):
        return json_error("Enter a valid email address.", 400)
    if email != account_email:
        return json_error(
            "Register using the email address for your logged-in account.", 403
        )
    if not re.fullmatch(r"[6-9][0-9]{9}", phone):
        return json_error("Enter a valid 10-digit mobile number.", 400)
    if not re.fullmatch(r"[0-9]{12}", aadhaar):
        return json_error("Enter a valid 12-digit Aadhaar number.", 400)
    if isinstance(age, bool) or not isinstance(age, int) or not 5 <= age <= 100:
        return json_error("Age must be between 5 and 100.", 400)
    if not isinstance(gender, str) or gender not in {"Male", "Female", "Other"}:
        return json_error("Choose a valid gender.", 400)
    if not isinstance(pass_type, str) or pass_type not in {
        "Student Entry", "Normal Entry", "VIP Pass"
    }:
        return json_error("Choose a valid pass.", 400)
    if len(city) < 2 or len(city) > 100:
        return json_error("Enter your city.", 400)
    if data.get("terms_accepted") is not True:
        return json_error("Accept the terms to register.", 400)

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        if not acquire_capacity_lock(cursor, "event-registration-capacity"):
            return json_error(
                "Registration limit check is busy. Please try again.", 503
            )

        cursor.execute("SELECT COUNT(*) FROM `register`", ())
        registration_count = cursor.fetchone()[0]
        if registration_count >= REGISTRATION_LIMIT:
            return json_error("All 100 event seats have been registered.", 409)

        cursor.execute(
            """
            SELECT id FROM `register`
            WHERE aadhaar = %s
            """,
            (aadhaar,),
        )
        if cursor.fetchone():
            return json_error("This Aadhaar number is already registered.", 409)

        cursor.execute(
            """
            INSERT INTO `register`
                (full_name, email, phone, age, gender, pass_type, city, aadhaar)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (name, email, phone, age, gender, pass_type, city, aadhaar),
        )
        connection.commit()
        return JSONResponse(
            {"message": "Registration completed successfully."}, status_code=201
        )
    except pymysql.MySQLError as error:
        if connection:
            connection.rollback()
        if error.errno == 1062:
            return json_error("This Aadhaar number is already registered.", 409)
        logger.error("Could not save registration (MySQL error %s)", error.errno)
        return json_error(
            "Could not save registration. Check the MySQL connection.", 503
        )
    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.post("/api/orders")
def order_jersey(request: Request, data=Depends(get_json_object)):
    if data is None:
        return json_error("Send the order as JSON.", 400)

    name = data.get("full_name")
    phone = data.get("phone")
    aadhaar = data.get("aadhaar")
    jersey = data.get("jersey_code")
    size = data.get("size")

    if not all(isinstance(value, str) for value in (name, phone, aadhaar)):
        return json_error(
            "Enter your name, mobile number, and Aadhaar number.", 400
        )

    name = name.strip()
    phone = phone.strip()
    aadhaar = re.sub(r"\s", "", aadhaar)

    if not is_valid_name(name):
        return json_error("Enter a valid name with at least 3 characters.", 400)
    if not re.fullmatch(r"[6-9][0-9]{9}", phone):
        return json_error("Enter a valid 10-digit mobile number.", 400)
    if not re.fullmatch(r"[0-9]{12}", aadhaar):
        return json_error("Enter a valid 12-digit Aadhaar number.", 400)
    if not isinstance(jersey, str) or jersey not in {
        "rcb-red", "csk-yellow", "mumbai-blue", "team-white", "ipl-purple",
        "gujarat-blue", "punjab-red", "lsg-blue", "hyderabad-orange",
        "delhi-blue", "rajasthan-pink", "rcb-black", "cricket-blue", "all-teams",
    }:
        return json_error("Choose a valid jersey.", 400)
    if not isinstance(size, str) or size not in {"S", "M", "L", "XL", "XXL"}:
        return json_error("Choose a valid size.", 400)

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute(
            "SELECT id FROM `register` WHERE aadhaar = %s",
            (aadhaar,),
        )
        if not cursor.fetchone():
            return json_error(
                "Register for the event with this Aadhaar number before ordering a jersey.",
                403,
            )

        cursor.execute(
            """
            SELECT id FROM `jersey`
            WHERE aadhaar = %s OR phone = %s
            """,
            (aadhaar, phone),
        )
        if cursor.fetchone():
            return json_error("You already bought a jersey.", 409)

        cursor.execute(
            """
            INSERT INTO `jersey` (full_name, phone, aadhaar, jersey_code, size)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (name, phone, aadhaar, jersey, size),
        )
        connection.commit()
        return JSONResponse(
            {"message": "Jersey order placed successfully."}, status_code=201
        )
    except pymysql.MySQLError as error:
        if connection:
            connection.rollback()
        if error.errno == 1062:
            return json_error("You already bought a jersey.", 409)
        logger.error("Could not save jersey order (MySQL error %s)", error.errno)
        return json_error("Could not save the order. Check the MySQL connection.", 503)
    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.get("/assets/{filename:path}")
def react_asset(filename: str):
    asset_folder = (PROJECT_FOLDER / "dist" / "assets").resolve()
    asset_path = (asset_folder / filename).resolve()
    if asset_folder not in asset_path.parents or not asset_path.is_file():
        return json_error("File not found.", 404)
    return FileResponse(asset_path)


@app.get("/{filename:path}")
def website_file(filename: str):
    if filename in {"index.html", "home.html", "form.html", "jersey.html", "auth.html"}:
        react_index = PROJECT_FOLDER / "dist" / "index.html"
        if react_index.is_file():
            return FileResponse(react_index)

    allowed_extensions = {".html", ".css", ".js", ".jpg", ".jpeg", ".png", ".webp", ".avif"}
    if Path(filename).suffix.lower() not in allowed_extensions:
        return json_error("File not found.", 404)

    requested_file = (PROJECT_FOLDER / filename).resolve()
    if PROJECT_FOLDER not in requested_file.parents or not requested_file.is_file():
        return json_error("File not found.", 404)
    return FileResponse(requested_file)
