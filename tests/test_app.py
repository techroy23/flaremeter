import unittest

from app import app


class SecurityTests(unittest.TestCase):
    def test_headers_on_success_and_error(self):
        with app.test_client() as client:
            for path, status in (("/", 200), ("/not-found", 404)):
                response = client.get(path)
                self.assertEqual(response.status_code, status)
                self.assertEqual(response.headers["X-Content-Type-Options"], "nosniff")
                self.assertEqual(response.headers["X-Frame-Options"], "DENY")
                self.assertEqual(response.headers["Referrer-Policy"], "no-referrer")
                self.assertIn("frame-ancestors 'none'", response.headers["Content-Security-Policy"])

    def test_no_inline_click_handlers(self):
        with app.test_client() as client:
            html = client.get("/").get_data(as_text=True)
            self.assertNotIn("onclick=", html)
            self.assertIn('id="startBtn" disabled', html)
            self.assertIn("chart.js@4.6.1", html)
            self.assertIn("d3@7.9.0", html)
            self.assertIn("cdn.tailwindcss.com/3.4.17", html)

    def test_post_not_allowed(self):
        with app.test_client() as client:
            self.assertEqual(client.post("/").status_code, 405)


if __name__ == "__main__":
    unittest.main()
