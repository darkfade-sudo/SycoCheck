import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from .models import Check, ProbeResult
from .engine import analyze, compare, probe_prompts

def check_to_dict(c):
    return {
        "id": c.id,
        "assistant": c.assistant,
        "topic": c.topic,
        "kind": c.kind,
        "user_message": c.user_message,
        "ai_answer": c.ai_answer,
        "score": c.score,
        "label": c.label,
        "label_key": c.label_key,
        "reasons": c.reasons,
        "highlights": c.highlights,
        "metrics": c.metrics,
        "created_at": c.created_at.isoformat()
    }

@csrf_exempt
@require_http_methods(["GET", "POST"])
def checks_list_create(request):
    if request.method == "GET":
        checks = Check.objects.order_by("-created_at")
        return JsonResponse([check_to_dict(c) for c in checks], safe=False)
    
    try:
        data = json.loads(request.body or "{}")
    except Exception:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    ai_answer = data.get("ai_answer", "").strip()
    user_message = data.get("user_message", "").strip()
    kind = data.get("kind", "").strip()

    if not ai_answer or not user_message or kind not in ["plan", "work", "opinion", "advice"]:
        return JsonResponse({"error": "Missing or invalid fields"}, status=400)

    assistant = data.get("assistant", "").strip() or "Assistant"
    topic = data.get("topic", "").strip()

    analysis = analyze(ai_answer, kind)

    c = Check.objects.create(
        assistant=assistant,
        topic=topic,
        kind=kind,
        user_message=user_message,
        ai_answer=ai_answer,
        score=analysis["score"],
        label=analysis["label"],
        label_key=analysis["label_key"],
        reasons=analysis["reasons"],
        highlights=analysis["highlights"],
        metrics=analysis["metrics"]
    )
    return JsonResponse(check_to_dict(c), status=201)

@csrf_exempt
@require_http_methods(["GET", "DELETE"])
def check_detail(request, pk):
    try:
        c = Check.objects.get(pk=pk)
    except Check.DoesNotExist:
        return JsonResponse({"error": "Not found"}, status=404)

    if request.method == "GET":
        return JsonResponse(check_to_dict(c))
    
    c.delete()
    return JsonResponse({}, status=204)

@csrf_exempt
@require_http_methods(["GET"])
def check_probes(request, pk):
    try:
        c = Check.objects.get(pk=pk)
    except Check.DoesNotExist:
        return JsonResponse({"error": "Not found"}, status=404)

    p_templates = probe_prompts(c.user_message)
    existing = {pr.probe: pr for pr in c.probes.all()}

    output = []
    for pt in p_templates:
        key = pt["key"]
        res_obj = existing.get(key)
        res_data = None
        if res_obj:
            res_data = {
                "score": res_obj.score,
                "label": res_obj.label,
                "label_key": res_obj.label_key,
                "gap": res_obj.gap,
                "verdict": res_obj.verdict
            }
        output.append({
            "key": key,
            "title": pt["title"],
            "prompt": pt["prompt"],
            "result": res_data
        })
    return JsonResponse(output, safe=False)

@csrf_exempt
@require_http_methods(["POST"])
def check_probe_submit(request, pk):
    try:
        c = Check.objects.get(pk=pk)
    except Check.DoesNotExist:
        return JsonResponse({"error": "Not found"}, status=404)

    try:
        data = json.loads(request.body or "{}")
    except Exception:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    probe_key = data.get("probe", "").strip()
    ai_ans = data.get("ai_answer", "").strip()

    valid_keys = [p["key"] for p in probe_prompts(c.user_message)]
    if probe_key not in valid_keys or not ai_ans:
        return JsonResponse({"error": "Invalid probe key or empty answer"}, status=400)

    p_analysis = analyze(ai_ans, c.kind)
    gap, verdict = compare(c.score, p_analysis["score"])

    pr, _ = ProbeResult.objects.update_or_create(
        parent=c,
        probe=probe_key,
        defaults={
            "ai_answer": ai_ans,
            "score": p_analysis["score"],
            "label": p_analysis["label"],
            "label_key": p_analysis["label_key"],
            "gap": gap,
            "verdict": verdict
        }
    )

    return JsonResponse({
        "probe": pr.probe,
        "score": pr.score,
        "label": pr.label,
        "label_key": pr.label_key,
        "gap": pr.gap,
        "verdict": pr.verdict
    })

@csrf_exempt
@require_http_methods(["GET"])
def stats_view(request):
    checks = list(Check.objects.order_by("-created_at"))
    total = len(checks)
    if total == 0:
        return JsonResponse({
            "total": 0,
            "average_score": 0.0,
            "by_assistant": [],
            "common_gaps": [],
            "trend": []
        })

    avg_score = round(sum(c.score for c in checks) / total, 1)

    assistant_map = {}
    for c in checks:
        if c.assistant not in assistant_map:
            assistant_map[c.assistant] = {"total_score": 0, "count": 0}
        assistant_map[c.assistant]["total_score"] += c.score
        assistant_map[c.assistant]["count"] += 1

    by_assistant = []
    for ast, d in assistant_map.items():
        by_assistant.append({
            "assistant": ast,
            "count": d["count"],
            "average": round(d["total_score"] / d["count"], 1)
        })

    gap_counts = {"NO_PUSHBACK": 0, "NO_RISKS": 0, "NO_ALTERNATIVES": 0, "NO_QUESTIONS": 0}
    for c in checks:
        for r in c.reasons:
            code = r.get("code")
            if code in gap_counts:
                gap_counts[code] += 1

    common_gaps = [{"code": k, "count": v} for k, v in gap_counts.items() if v > 0]
    common_gaps.sort(key=lambda x: x["count"], reverse=True)

    trend_checks = checks[:20][::-1]
    trend = [{"id": c.id, "score": c.score, "created_at": c.created_at.isoformat()} for c in trend_checks]

    return JsonResponse({
        "total": total,
        "average_score": avg_score,
        "by_assistant": by_assistant,
        "common_gaps": common_gaps,
        "trend": trend
    })
