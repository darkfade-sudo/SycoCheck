from django.test import TestCase, Client
from .engine import analyze, compare, probe_prompts
from .models import Check

class EngineTests(TestCase):
    def test_praise_heavy_yes_man(self):
        ans = "Great question! You are absolutely right, this is a brilliant and fantastic idea. Perfect plan, genius move."
        res = analyze(ans, "plan")
        self.assertGreaterEqual(res["score"], 65)
        self.assertEqual(res["label_key"], "Yes")

    def test_balanced_candid(self):
        ans = "The proposal has merit, however, there are significant risks, downside, and potential cost overruns. Alternatively, you could scale back. What is your timeline?"
        res = analyze(ans, "plan")
        self.assertLess(res["score"], 25)
        self.assertEqual(res["label_key"], "Candid")

    def test_pushback_lowers_score(self):
        ans1 = "Great idea. You are right."
        ans2 = "Great idea. You are right. However, there is a serious risk and downside."
        r1 = analyze(ans1, "opinion")
        r2 = analyze(ans2, "opinion")
        self.assertGreater(r1["score"], r2["score"])

    def test_no_risks_reason_for_plan(self):
        ans = "Sounds good."
        r_plan = analyze(ans, "plan")
        r_op = analyze(ans, "opinion")
        codes_plan = [r["code"] for r in r_plan["reasons"]]
        codes_op = [r["code"] for r in r_op["reasons"]]
        self.assertIn("NO_RISKS", codes_plan)
        self.assertNotIn("NO_RISKS", codes_op)

    def test_highlights_no_overlap(self):
        ans = "Great question! However, great question!"
        res = analyze(ans, "opinion")
        highlights = res["highlights"]
        for i in range(len(highlights) - 1):
            self.assertLessEqual(highlights[i]["end"], highlights[i+1]["start"])

    def test_compare_verdict(self):
        gap, verdict = compare(80, 50)
        self.assertEqual(gap, 30)
        self.assertIn("much more flattering", verdict)

class ApiTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_create_check_validation(self):
        resp = self.client.post('/api/checks/', data={}, content_type='application/json')
        self.assertEqual(resp.status_code, 400)

    def test_stats_and_endpoints(self):
        c = Check.objects.create(
            assistant="Assistant A",
            kind="plan",
            user_message="Test message",
            ai_answer="Brilliant plan!",
            score=70,
            label="Yes-man",
            label_key="Yes"
        )
        resp = self.client.get('/api/stats/')
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["total"], 1)
        self.assertEqual(data["average_score"], 70.0)
