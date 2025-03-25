from django.core.management.base import BaseCommand, CommandError
from geom import GeoPoint
from google.connectors import PlacesByGeoConnector


class Command(BaseCommand):
  help = "Test drive the Google Places API's nearbysearch endpoint"

  def add_arguments(self, parser):
    pass

  def handle(self, *args, **options):
    self.stdout.write(f"Contacting Places API...")

    geo_point = GeoPoint(25.7617, -80.1918)

    results = PlacesByGeoConnector.get_places_by_geo(geo_point)

    self.stdout.write(f"Got {len(results)} result(s)")

    for r in results:
      self.stdout.write(f'{r["name"]} - {r["vicinity"]}')
