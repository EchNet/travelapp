from django.db import models


class Bucket(models.Model):
  MAX_KEY_LENGTH = 48

  key = models.CharField(
      blank=False,
      max_length=MAX_KEY_LENGTH,
      null=False,
      unique=True,
  )

  values = models.JSONField(
      blank=False,
      default=dict,
      null=False,
  )
