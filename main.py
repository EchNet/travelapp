from geom import GeoPoint
from wikipedia.connectors import WikipediaApiConnector
from pprint import pp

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
latitude = 49.611667
longitude = 6.131944

center = GeoPoint(latitude, longitude)
radius = 8000  # Radius in meters

points = WikipediaApiConnector.get_points_of_interest(center, radius)

# Sort points by distance and take top 5.
points.sort(key=lambda x: x["dist"])
points = points[:5]

# Print points of interest ranked by distance
for point in points:
  point["categories"] = WikipediaApiConnector.get_page_categories(point["pageid"])
  pp(point)
