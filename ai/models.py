from django.db import models

MAX_TOPIC_LENGTH = 32
MAX_VERSION_LENGTH = 32
MAX_ID_LENGTH = 64


class ChatAssistant(models.Model):

  topic = models.CharField(
      blank=False,
      db_index=True,
      max_length=MAX_TOPIC_LENGTH,
      null=False,
  )

  version = models.CharField(
      blank=False,
      db_index=True,
      max_length=MAX_VERSION_LENGTH,
      null=False,
  )

  assistant_id = models.CharField(
      blank=False,
      max_length=MAX_ID_LENGTH,
      null=False,
  )

  deleted = models.BooleanField(
      blank=False,
      db_index=True,
      default=False,
      null=False,
  )


class ChatConversation(models.Model):

  topic = models.CharField(
      blank=False,
      db_index=True,
      max_length=MAX_TOPIC_LENGTH,
      null=False,
  )

  user_id = models.CharField(
      blank=False,
      max_length=MAX_ID_LENGTH,
      null=False,
  )

  thread_id = models.CharField(
      blank=False,
      max_length=MAX_ID_LENGTH,
      null=False,
  )

  deleted = models.BooleanField(
      blank=False,
      db_index=True,
      default=False,
      null=False,
  )
