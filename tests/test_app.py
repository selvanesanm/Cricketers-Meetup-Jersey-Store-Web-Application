import re
import os
import unittest
from unittest.mock import patch

import app
from fastapi.testclient import TestClient


class FakeDatabase:
    def __init__(self):
        self.accounts = []
        self.registrations = []
        self.orders = []

    def connect(self):
        return FakeConnection(self)


class FakeConnection:
    def __init__(self, database):
        self.database = database

    def cursor(self):
        return FakeCursor(self.database)

    def commit(self):
        pass

    def rollback(self):
        pass

    def close(self):
        pass


class FakeCursor:
    def __init__(self, database):
        self.database = database
        self.result = None
        self.lastrowid = None

    def execute(self, query, values):
        if "SELECT GET_LOCK(%s, 10)" in query:
            self.result = (1,)
        elif "SELECT COUNT(*) FROM `register`" in query:
            self.result = (len(self.database.registrations),)
        elif "SELECT id, password FROM `login`" in query:
            self.result = next(
                (
                    (index + 1, account[2])
                    for index, account in enumerate(self.database.accounts)
                    if account[1] == values[0]
                ),
                None,
            )
        elif "UPDATE `login` SET full_name = %s, password = %s WHERE id = %s" in query:
            row_id = values[2] - 1
            old_account = self.database.accounts[row_id]
            self.database.accounts[row_id] = (values[0], old_account[1], values[1])
        elif "INSERT INTO `login`" in query:
            self.database.accounts.append(values)
        elif "SELECT full_name, password FROM `login`" in query:
            self.result = next(
                (
                    (account[0], account[2])
                    for account in self.database.accounts
                    if account[1] == values[0]
                ),
                None,
            )
        elif "SELECT id FROM `register`" in query:
            self.result = next(
                (
                    row for row in self.database.registrations
                    if row[-1] == values[0]
                ),
                None,
            )
        elif "INSERT INTO `register`" in query:
            self.database.registrations.append(values)
            self.lastrowid = len(self.database.registrations)
        elif "SELECT id FROM `jersey`" in query:
            self.result = next(
                (
                    row for row in self.database.orders
                    if row[2] == values[0] or row[1] == values[1]
                ),
                None,
            )
        elif "INSERT INTO `jersey`" in query:
            self.database.orders.append(values)
            self.lastrowid = len(self.database.orders)
        else:
            raise AssertionError(f"Unexpected SQL: {query}")

    def fetchone(self):
        return self.result

    def close(self):
        pass


class MySqlConfigTests(unittest.TestCase):
    def test_mysql_connection_defaults_to_root_user_and_password(self):
        with patch.dict(os.environ, {}, clear=True):
            with patch("app.pymysql.connect") as connect:
                app.get_db_connection()

        connect.assert_called_once_with(
            host="localhost",
            user="root",
            password="root",
            database="event",
        )


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.database = FakeDatabase()
        self.connection_patch = patch.object(
            app, "get_db_connection", self.database.connect
        )
        self.connection_patch.start()
        self.client = TestClient(app.app)

    def tearDown(self):
        self.client.close()
        self.connection_patch.stop()

    def registration(self):
        return {
            "full_name": "Example Fan",
            "email": "fan@example.com",
            "phone": "9876543210",
            "aadhaar": "123456789012",
            "age": 25,
            "gender": "Other",
            "pass_type": "Normal Entry",
            "city": "Chennai",
            "terms_accepted": True,
        }

    def authenticate(self):
        self.database.accounts.append(
            ("Example Fan", "fan@example.com", "safe-password")
        )
        response = self.client.post(
            "/api/login",
            json={"email": "fan@example.com", "password": "safe-password"},
        )
        self.assertEqual(response.status_code, 200)

    def add_registered_person(self, aadhaar="123456789012"):
        self.database.registrations.append(
            ("Example Fan", "fan@example.com", "9876543210", 25, "Other",
             "Normal Entry", "Chennai", aadhaar)
        )

    def test_registration_requires_a_login_session(self):
        response = self.client.post("/api/registrations", json=self.registration())

        self.assertEqual(response.status_code, 401)
        self.assertEqual(len(self.database.registrations), 0)

    def test_registration_saves_aadhaar_directly(self):
        self.authenticate()
        response = self.client.post("/api/registrations", json=self.registration())

        self.assertEqual(response.status_code, 201)
        saved_row = self.database.registrations[0]
        self.assertEqual(saved_row[-1], "123456789012")

    def test_aadhaar_can_only_register_once(self):
        self.authenticate()
        self.client.post("/api/registrations", json=self.registration())

        response = self.client.post("/api/registrations", json=self.registration())

        self.assertEqual(response.status_code, 409)
        self.assertEqual(len(self.database.registrations), 1)

    def test_registration_limit_is_100(self):
        self.authenticate()
        self.database.registrations = [
            ("Registered Fan", f"fan{index}@example.com", "", 25, "Other",
             "Normal Entry", "Chennai", f"{index:012d}")
            for index in range(100)
        ]

        response = self.client.post("/api/registrations", json=self.registration())

        self.assertEqual(response.status_code, 409)
        self.assertEqual(len(self.database.registrations), 100)
        self.assertEqual(response.json()["error"], "All 100 event seats have been registered.")

    def test_last_registration_fills_the_100_seat_capacity(self):
        self.authenticate()
        self.database.registrations = [
            ("Registered Fan", f"fan{index}@example.com", "", 25, "Other",
             "Normal Entry", "Chennai", f"{index:012d}")
            for index in range(99)
        ]

        response = self.client.post("/api/registrations", json=self.registration())
        count_response = self.client.get("/api/registration-count")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(count_response.json()["registered"], 100)
        self.assertEqual(count_response.json()["remaining"], 0)
        self.assertTrue(count_response.json()["full"])

    def test_registration_count_comes_from_database(self):
        self.database.registrations = [("Fan",) for _ in range(17)]

        response = self.client.get("/api/registration-count")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"registered": 17, "capacity": 100, "remaining": 83, "full": False},
        )

    def test_invalid_registration_is_rejected(self):
        self.authenticate()
        data = self.registration()
        data["gender"] = []

        response = self.client.post("/api/registrations", json=data)

        self.assertEqual(response.status_code, 400)

    def test_registration_rejects_name_shorter_than_three_characters(self):
        self.authenticate()
        data = self.registration()
        data["full_name"] = "Al"

        response = self.client.post("/api/registrations", json=data)

        self.assertEqual(response.status_code, 400)

    def test_registration_accepts_three_character_name(self):
        self.authenticate()
        data = self.registration()
        data["full_name"] = "Amy"

        response = self.client.post("/api/registrations", json=data)

        self.assertEqual(response.status_code, 201)

    def test_registration_rejects_invalid_email(self):
        self.authenticate()
        data = self.registration()
        data["email"] = "fan@invalid"

        response = self.client.post("/api/registrations", json=data)

        self.assertEqual(response.status_code, 400)

    def test_registration_email_must_match_logged_in_account(self):
        self.authenticate()
        data = self.registration()
        data["email"] = "someone-else@example.com"

        response = self.client.post("/api/registrations", json=data)

        self.assertEqual(response.status_code, 403)
        self.assertEqual(len(self.database.registrations), 0)

    def test_mobile_number_can_order_only_one_jersey(self):
        self.add_registered_person()
        order = {
            "full_name": "Example Fan",
            "phone": "9876543210",
            "aadhaar": "123456789012",
            "jersey_code": "rcb-red",
            "size": "M",
        }
        first = self.client.post("/api/orders", json=order)
        second = self.client.post("/api/orders", json=order)

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 409)
        self.assertEqual(len(self.database.orders), 1)

    def test_aadhaar_can_order_only_one_jersey_with_different_phone(self):
        self.add_registered_person()
        first_order = {
            "full_name": "Example Fan",
            "phone": "9876543210",
            "aadhaar": "123456789012",
            "jersey_code": "rcb-red",
            "size": "M",
        }
        repeated_aadhaar = {
            **first_order,
            "phone": "9876543211",
            "jersey_code": "csk-yellow",
        }
        self.client.post("/api/orders", json=first_order)

        response = self.client.post("/api/orders", json=repeated_aadhaar)

        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()["error"], "You already bought a jersey.")
        self.assertEqual(len(self.database.orders), 1)
        self.assertEqual(self.database.orders[0][2], "123456789012")

    def test_jersey_order_requires_aadhaar_used_for_event_registration(self):
        order = {
            "full_name": "Example Fan",
            "phone": "9876543210",
            "aadhaar": "123456789012",
            "jersey_code": "rcb-red",
            "size": "M",
        }

        response = self.client.post("/api/orders", json=order)

        self.assertEqual(response.status_code, 403)
        self.assertEqual(len(self.database.orders), 0)

    def test_event_registrant_can_order_jersey_with_same_aadhaar(self):
        self.add_registered_person()
        order = {
            "full_name": "Example Fan",
            "phone": "9876543210",
            "aadhaar": "123456789012",
            "jersey_code": "rcb-red",
            "size": "M",
        }

        response = self.client.post("/api/orders", json=order)

        self.assertEqual(response.status_code, 201)
        self.assertEqual(self.database.orders[0][2], "123456789012")

    def test_order_rejects_name_shorter_than_three_characters(self):
        order = {
            "full_name": "Al",
            "phone": "9876543210",
            "aadhaar": "123456789012",
            "jersey_code": "rcb-red",
            "size": "M",
        }

        response = self.client.post("/api/orders", json=order)

        self.assertEqual(response.status_code, 400)

    def test_website_pages_are_available(self):
        for path in (
            "/",
            "/form.html",
            "/form.js",
            "/jersey.html",
            "/jersey.js",
            "/auth.html",
            "/auth.js",
            "/api/registration-count",
        ):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                response.close()

    def test_live_server_preflight_allows_localhost_page(self):
        response = self.client.options(
            "/api/orders",
            headers={
                "Origin": "http://127.0.0.1:5500",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["Access-Control-Allow-Origin"],
            "http://127.0.0.1:5500",
        )
        self.assertIn("POST", response.headers["Access-Control-Allow-Methods"])
        self.assertEqual(response.headers["Access-Control-Allow-Credentials"], "true")

    def test_cors_does_not_allow_non_local_origins(self):
        response = self.client.options(
            "/api/orders",
            headers={"Origin": "https://example.com"},
        )

        self.assertNotIn("Access-Control-Allow-Origin", response.headers)

    def test_react_app_and_built_script_are_served(self):
        response = self.client.get("/")
        index_html = response.text
        self.assertIn("/assets/index-", index_html)
        response.close()

        bundle_name = re.search(
            r'src="(/assets/index-[^"]+\.js)"',
            index_html,
        ).group(1)
        bundle_response = self.client.get(bundle_name)
        self.assertEqual(bundle_response.status_code, 200)
        bundle_response.close()

    def test_account_registration_stores_password_directly(self):
        response = self.client.post(
            "/api/accounts",
            json={
                "full_name": "Example Fan",
                "email": " FAN@example.com ",
                "password": "safe-password",
                "agree": True,
            },
        )

        self.assertEqual(response.status_code, 201)
        name, email, saved_password = self.database.accounts[0]
        self.assertEqual((name, email), ("Example Fan", "fan@example.com"))
        self.assertEqual(saved_password, "safe-password")

    def test_account_creation_rejects_short_name_and_invalid_email(self):
        short_name = self.client.post(
            "/api/accounts",
            json={
                "full_name": "Al",
                "email": "fan@example.com",
                "password": "safe-password",
                "agree": True,
            },
        )
        invalid_email = self.client.post(
            "/api/accounts",
            json={
                "full_name": "Example Fan",
                "email": "fan@invalid",
                "password": "safe-password",
                "agree": True,
            },
        )

        self.assertEqual(short_name.status_code, 400)
        self.assertEqual(invalid_email.status_code, 400)
        self.assertEqual(self.database.accounts, [])

    def test_existing_reset_account_can_set_a_new_password(self):
        self.database.accounts.append(("Example Fan", "fan@example.com", ""))

        response = self.client.post(
            "/api/accounts",
            json={
                "full_name": "Example Fan",
                "email": "fan@example.com",
                "password": "new-password",
                "agree": True,
            },
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(self.database.accounts[0][2], "new-password")

    def test_account_creation_has_no_separate_member_limit(self):
        self.database.accounts = [
            (f"Member {index}", f"member{index}@example.com", "password")
            for index in range(1000)
        ]

        response = self.client.post(
            "/api/accounts",
            json={
                "full_name": "New Member",
                "email": "new@example.com",
                "password": "safe-password",
                "agree": True,
            },
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(self.database.accounts), 1001)

    def test_login_only_accepts_a_registered_email_and_matching_password(self):
        self.client.post(
            "/api/accounts",
            json={
                "full_name": "Example Fan",
                "email": "fan@example.com",
                "password": "safe-password",
                "agree": True,
            },
        )

        valid_login = self.client.post(
            "/api/login",
            json={"email": "FAN@example.com", "password": "safe-password"},
        )
        wrong_password = self.client.post(
            "/api/login",
            json={"email": "fan@example.com", "password": "wrong-password"},
        )
        unknown_email = self.client.post(
            "/api/login",
            json={"email": "new@example.com", "password": "safe-password"},
        )

        self.assertEqual(valid_login.status_code, 200)
        self.assertEqual(valid_login.json()["name"], "Example Fan")
        session_response = self.client.get("/api/session")
        self.assertEqual(session_response.status_code, 200)
        self.assertEqual(session_response.json()["email"], "fan@example.com")
        self.assertEqual(wrong_password.status_code, 401)
        self.assertEqual(unknown_email.status_code, 401)

    def test_logout_clears_login_session(self):
        self.authenticate()

        response = self.client.post("/api/logout")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get("/api/session").status_code, 401)

    def test_login_rejects_invalid_email_and_empty_password(self):
        invalid_email = self.client.post(
            "/api/login",
            json={"email": "not-an-email", "password": "safe-password"},
        )
        empty_password = self.client.post(
            "/api/login",
            json={"email": "fan@example.com", "password": ""},
        )

        self.assertEqual(invalid_email.status_code, 400)
        self.assertEqual(empty_password.status_code, 400)


if __name__ == "__main__":
    unittest.main()
