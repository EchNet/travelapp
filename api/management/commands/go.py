from django.core.management.base import BaseCommand, CommandError
from django.conf import settings

from geom import GeoPoint
from ai.assistants import TravelAssistant
from wikipedia.connectors import WikipediaApiConnector
from wikipedia.tasks import process_wikipedia_page_listing

# Sterling
# latitude = 42.435413649691405
# longitude = -71.75959581362851

# Ravenna
latitude = 44.4171
longitude = 12.2003

# Podunk NY
# latitude = 42.524167
# longitude = -76.662778

# Luxembourg City
# latitude = 49.611667
# longitude = 6.131944


class Command(BaseCommand):
  help = "Test. Go."

  def handle(self, *args, **options):
    center = GeoPoint(latitude, longitude)
    radius = 5000  # Radius in meters

    ta = TravelAssistant("user_123")
    ta.purge_old_threads()
    ta.purge_old_assistants()

    listings = WikipediaApiConnector.get_points_of_interest(center, radius)

    # Sort listing by distance and take top 5.
    listings.sort(key=lambda x: x["dist"])
    listings = listings[:1]

    # Print points of interest ranked by distance
    for listing in listings:
      process_wikipedia_page_listing(listing)
