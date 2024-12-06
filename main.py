from geom import GeoPoint
from wikipedia import WikipediaConnector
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

points = WikipediaConnector.get_points_of_interest(center, radius)

# Calculate distance and add it to each point
# for point in points:
# point["distance"] = center.distance_to(GeoPoint(point["lat"], point["lon"]))

# Sort points by distance
points.sort(key=lambda x: x["dist"])

# Print points of interest ranked by distance
for point in points:
  pp(point)
