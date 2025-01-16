from celery import shared_task
import time


@shared_task
def add(x, y):
  return x + y


@shared_task
def fetch_points_of_interest(location_name):
  """
    Simulates fetching points of interest based on the given location name.
    """
  # Simulate a list of points of interest (replace with actual database/API query)
  points_of_interest = [
      {
          "name": "Museum of Art",
          "category": "Culture",
          "distance": "1.2 miles"
      },
      {
          "name": "Central Park",
          "category": "Nature",
          "distance": "0.8 miles"
      },
      {
          "name": "Coffee House",
          "category": "Food",
          "distance": "0.5 miles"
      },
  ]

  # Simulate sending points one by one with a delay
  for poi in points_of_interest:
    # Send the point of interest to the WebSocket group (replace group name logic if needed)
    from asgiref.sync import async_to_sync
    from channels.layers import get_channel_layer

    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"poi_{location_name}",
        {
            "type": "send.poi",
            "poi": poi,
        },
    )
    time.sleep(1)  # Simulate delay between points

  # Notify the WebSocket that the stream has ended
  async_to_sync(channel_layer.group_send)(
      f"poi_{location_name}",
      {
          "type": "end.stream",
          "message": "All points of interest have been sent.",
      },
  )
