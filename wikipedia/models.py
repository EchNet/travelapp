import time
from django.conf import settings

SECONDS_PER_DAY = 1 if settings.DEBUG else (60 * 60 * 24)


class WikipediaResourceState:

  # See kvs.Bucket
  def __init__(self, bucket):
    self.bucket = bucket
    self.process = None
    self.validate_caches()

  def validate_caches(self):
    now = time.time()

    def delete_property(propkey):
      self.bucket.values.pop(propkey, None)
      self.bucket.values.pop(f"{propkey}_ts", None)

    def validate_cached_property(propkey, days_to_keep, dependents):
      ts = self.bucket.values.get(f"{propkey}_ts", None)
      if (ts is None) or (now - ts > days_to_keep * SECONDS_PER_DAY):
        delete_property(propkey)
        for dep in dependents:
          delete_property(dep)

    validate_cached_property("page_content", 30, ["evaluation"])
    validate_cached_property("categories", 60, ["evaluation"])
    validate_cached_property("evaluation", 15, [])

  @property
  def bucket_id(self):
    return self.bucket.id

  @property
  def pageid(self):
    return self.bucket.values.get("pageid", None)

  @property
  def title(self):
    return self.bucket.values.get("title", None)

  @property
  def process(self):
    return self.bucket.values.get("process", None)

  @process.setter
  def process(self, value):
    self.bucket.values["process"] = value

  @property
  def has_page_content(self):
    return bool(self.page_content)

  @property
  def page_content(self):
    return self.bucket.values.get("page_content", None)

  @page_content.setter
  def page_content(self, value):
    self.bucket.values["page_content"] = value
    self.bucket.values["page_content_ts"] = time.time()

  @property
  def has_categories(self):
    return bool(self.categories)

  @property
  def categories(self):
    return self.bucket.values.get("categories", None)

  @categories.setter
  def categories(self, value):
    self.bucket.values["categories"] = value
    self.bucket.values["categories_ts"] = time.time()

  @property
  def has_evaluation(self):
    return bool(self.evaluation)

  @property
  def evaluation(self):
    return self.bucket.values.get("evaluation", None)

  @evaluation.setter
  def evaluation(self, value):
    self.bucket.values["evaluation"] = value
    self.bucket.values["evaluation_ts"] = time.time()
    return value

  @property
  def is_terminal(self):
    return (self.process is None and self.has_page_content and self.has_categories
            and self.has_evaluation)

  def save(self):
    self.bucket.save()
