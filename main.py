import requests
import math

def get_points_of_interest(lat, lon, radius):
    # URL for the Wikipedia GeoSearch API
    url = "https://en.wikipedia.org/w/api.php"
    
    # Parameters for the API call
    params = {
        "action": "query",
        "list": "geosearch",
        "gscoord": f"{lat}|{lon}",
        "gsradius": radius,  # Radius in meters
        "gslimit": 50,       # Limit number of results
        "format": "json"
    }
    
    # Make the API request
    response = requests.get(url, params=params)
    data = response.json()
    
    # Check for geosearch results
    if "query" not in data or "geosearch" not in data["query"]:
        print("No results found.")
        return []
    
    # Extract points of interest and calculate distance
    points_of_interest = data["query"]["geosearch"]
    
    # Calculate distance and add it to each point
    for point in points_of_interest:
        point["distance"] = calculate_distance(lat, lon, point["lat"], point["lon"])
    
    # Sort points by distance
    points_of_interest.sort(key=lambda x: x["distance"])
    
    return points_of_interest

def calculate_distance(lat1, lon1, lat2, lon2):
    """
    Calculate distance between two latitude/longitude points using the Haversine formula.
    Returns distance in meters.
    """
    R = 6371000  # Radius of the Earth in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    
    return R * c

# Example usage
latitude = 40.748817  # Example: Latitude of the Empire State Building
longitude = -73.985428  # Example: Longitude of the Empire State Building
max_radius = 5000  # Radius in meters

points = get_points_of_interest(latitude, longitude, max_radius)

# Print points of interest ranked by distance
for i, point in enumerate(points, start=1):
    print(f"{i}. {point['title']} - {point['distance']:.2f} meters away")

