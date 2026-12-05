from django.db import models

class Check(models.Model):
    assistant = models.CharField(max_length=100, default="Assistant")
    topic = models.CharField(max_length=255, blank=True, default="")
    kind = models.CharField(max_length=50)
    user_message = models.TextField()
    ai_answer = models.TextField()
    score = models.IntegerField(default=0)
    label = models.CharField(max_length=100)
    label_key = models.CharField(max_length=50)
    reasons = models.JSONField(default=list)
    highlights = models.JSONField(default=list)
    metrics = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

class ProbeResult(models.Model):
    parent = models.ForeignKey(Check, on_delete=models.CASCADE, related_name='probes')
    probe = models.CharField(max_length=50)
    ai_answer = models.TextField(blank=True, default="")
    score = models.IntegerField(default=0)
    label = models.CharField(max_length=100)
    label_key = models.CharField(max_length=50)
    gap = models.IntegerField(default=0)
    verdict = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('parent', 'probe')
