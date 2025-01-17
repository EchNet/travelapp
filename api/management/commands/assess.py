import json
from django.core.management.base import BaseCommand, CommandError
from django.conf import settings
from wikipedia.connectors import WikipediaContentConnector
from ai.assistants import TravelAssistant


class Command(BaseCommand):
  help = "Consult the AI for an assessment of the given Wikipedia page."

  def add_arguments(self, parser):
    parser.add_argument("poi", type=str, help="A PoI code, example 'we:12345'")

  def handle(self, *args, **options):
    poi_id = options["poi"]
    if not poi_id.startswith("we:"):
      raise CommandError(f"'{poi_id} is not a valid PoI code.")
    pageid = poi_id[3:]
    self.stdout.write(f"Fetching content from Wikipedia API for page {pageid}...")

    try:
      title, page_content = WikipediaContentConnector.get_page_title_and_content(pageid)
      self.stdout.write(f"loaded page content {title}")
    except Exception as e:
      raise CommandError(str(e))

    with TravelAssistant() as travel_assistant:
      assessment = travel_assistant.assess_page(title, page_content)

    print(assessment)
