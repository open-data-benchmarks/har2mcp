import unittest
from har2mcp.core import parse_har_json

class TestHar2Mcp(unittest.TestCase):
    def test_redact(self):
        r = parse_har_json({"log": {"entries": [{"request": {"method": "GET", "url": "https://a.test/api/x", "headers": [{"name": "Authorization", "value": "Bearer 123"}]}, "response": {"status": 200, "content": {"mimeType": "application/json"}}}]}})
        self.assertEqual(r["endpoints"][0]["safe_headers"]["Authorization"], "<REDACTED>")

if __name__ == "__main__":
    unittest.main()
