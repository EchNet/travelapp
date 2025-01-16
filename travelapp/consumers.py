import json
from channels.generic.websocket import AsyncWebsocketConsumer
from asgiref.sync import async_to_sync
from myapp.tasks import fetch_points_of_interest


class PointsOfInterestConsumer(AsyncWebsocketConsumer):

  async def connect(self):
    # Extract location from query string
    self.location_name = self.scope['query_string'].decode('utf-8').split('=')[1]
    self.group_name = f"poi_{self.location_name}"

    # Add the WebSocket connection to the group
    await self.channel_layer.group_add(self.group_name, self.channel_name)
    await self.accept()

    # Trigger the Celery task
    fetch_points_of_interest.delay(self.location_name)

  async def disconnect(self, close_code):
    # Remove the WebSocket connection from the group
    await self.channel_layer.group_discard(self.group_name, self.channel_name)

  async def send_poi(self, event):
    # Send point of interest data to the WebSocket
    await self.send(json.dumps({
        "type": "poi",
        "data": event["poi"],
    }))

  async def end_stream(self, event):
    # Notify the client that the stream has ended
    await self.send(json.dumps({
        "type": "end_stream",
        "message": event["message"],
    }))
    await self.close()
