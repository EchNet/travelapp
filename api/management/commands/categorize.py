import json
from django.core.management.base import BaseCommand, CommandError
from django.conf import settings
from kvs.models import Bucket
from wikipedia.connectors import WikipediaApiConnector


class Command(BaseCommand):
  help = "Categorize the given point of interest."

  def add_arguments(self, parser):
    parser.add_argument("poi", type=str, help="A PoI code, example 'we:12345'")
    parser.add_argument("-f",
                        "--force",
                        dest="force",
                        action="store_true",
                        help="Force reload (bypass cache)")

  def handle(self, *args, **options):
    poi_id = options["poi"]
    force = options["force"]
    if not poi_id.startswith("we:"):
      raise CommandError(f"'{poi_id} is not a valid PoI code.")
    poi = Bucket.objects.filter(key=poi_id).first()
    if force or not poi or "categories" not in poi.values:
      # TODO: support PoI sources other than Wikipedia.
      pageid = poi_id[3:]
      self.stdout.write(f"Fetching categories from Wikipedia API for page {pageid}...")
      try:
        categories = WikipediaApiConnector.get_page_categories(pageid)
      except Exception as e:
        raise CommandError(str(e))
      if not categories:
        raise CommandError(f"No categories found for page {pageid}")
      if not poi:
        self.stdout.write(f"Creating new bucket for PoI {poi_id}...")
        poi = Bucket.objects.create(key=poi_id,
                                    values={
                                        "pageid": pageid,
                                        "categories": categories
                                    })
      else:
        poi.values["categories"] = categories
        poi.save()
    print(json.dumps(poi.values["categories"], indent=2))
