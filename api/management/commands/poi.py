import json
from django.core.management.base import BaseCommand, CommandError
from geom import GeoPoint
from wikipedia.connectors import WikipediaApiConnector

# Sterling
# latitude = 42.435413649691405
# longitude = -71.75959581362851

# Ravenna
# latitude = 44.4171
# longitude = 12.2003

# Podunk NY
# latitude = 42.524167
# longitude = -76.662778

# Luxembourg City
# latitude = 49.611667
# longitude = 6.131944


class Command(BaseCommand):
  help = "Look up points of interest given a location."

  def add_arguments(self, parser):
    parser.add_argument("-n",
                        "--number",
                        type=int,
                        dest="number",
                        default=10,
                        help="Limit on the number of listings")
    parser.add_argument("-r",
                        "--radius",
                        type=int,
                        dest="radius",
                        default=5000,
                        help="Search radius in meters")
    parser.add_argument("-lat",
                        "--latitude",
                        type=float,
                        dest="latitude",
                        default=29.538056,
                        help="Location (latitude)")
    parser.add_argument("-lng",
                        "--longitude",
                        type=float,
                        dest="longitude",
                        default=-81.223333,
                        help="Location (longitude)")

  def handle(self, *args, **options):
    number = options["number"]
    radius = options["radius"]
    latitude = options["latitude"]
    longitude = options["longitude"]

    listings = WikipediaApiConnector.get_points_of_interest(GeoPoint(latitude, longitude), radius)

    # Sort listing by distance and take top 5.
    listings.sort(key=lambda x: x["dist"])
    listings = listings[:number]

    # Print points of interest ranked by distance
    for listing in listings:
      print(json.dumps(listing, indent=2))
