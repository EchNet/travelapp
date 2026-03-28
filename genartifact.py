# pip install requests openai python-dotenv

import os
import json
import requests
from dotenv import load_dotenv
from openai import OpenAI
from time import sleep

from wikipedia.connectors import WikipediaApiConnector
from geom import GeoPoint

# load env
load_dotenv()

client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])


def find_points_of_interest(lat, lng):
  center = GeoPoint(lat, lng)
  pois = WikipediaApiConnector.get_points_of_interest(center)
  return pois


def invent_artifact_for_place(place_title, place_description):
  prompt = f"""
Given a real-world place and its description, invent a SMALL, PORTABLE, IMAGINARY physical artifact tied to its history.  The name and description should be suggestive of the place (its imaginary origin).   The artifact should be believable and of a familiar type, though fictitious.  It must have a memorable name (alliteration is a plus though optional).  

Place: {place_title}

Description:
{place_description}

Instructions:
- Identify 2–3 specific, concrete details 
- Base the artifact on one or more of those details

Prefer everyday objects like:
 - Clothing
 - Jewelry and accessories
 - Tools, implements, devices
 - Flags, emblems, coats of arms, ...
 - "Treasure chest" items: coins, gems, jewels
 - Works of art: sculptures, paintings
 - Media: books, DVDs
 - Musical instruments

Return ONLY valid JSON:

{{
  "artifact_name": "...",
  "artifact_description": "...",
  "place": "...",
  "signature_details": ["...", "..."],
}}

Example:
{{
  "artifact_name": "Matanzas Mariner’s Matchsafe",
  "artifact_description": "A small, palm-sized brass matchsafe engraved with a stylized watchtower and crossed muskets. Inside, a ring of sulfur matches is sealed against moisture, designed for Spanish sentries guarding the narrow inlet. The lid bears faint scoring marks—said to represent ships intercepted at the treacherous crossing—giving the piece a quiet, ominous history tied to vigilance and ambush.",
  "place": "Fort Matanzas National Monument",
  "signature_details": [
    "Spanish coquina watchtower guarding a narrow tidal inlet",
    "Strategic ambush point for intercepting enemy ships"
  ]
}}
"""

  resp = client.responses.create(
      model="gpt-5-mini",
      input=prompt,
  )

  text = resp.output_text.strip()
  start = text.find("{")
  end = text.rfind("}") + 1

  return json.loads(text[start:end])


def generate_artifacts(lat, lng):
  points_of_interest = find_points_of_interest(lat, lng)
  if not points_of_interest:
    print("No points of interest found.")
    return
  print(f"Found {len(points_of_interest)} point(s) of interest:")
  for poi in points_of_interest:
    print(f" * {poi.get('title')}")

  points_of_interest = points_of_interest[:4]

  for poi in points_of_interest:
    pageid = poi.get("pageid")
    if not pageid:
      raise ValueError("Expected pageid")
    print(f"{poi.get('title')} : Categories...")
    categories = WikipediaApiConnector.get_page_categories(pageid)
    print(json.dumps(categories))
    sleep(1)


if __name__ == "__main__":
  lat = 29.690300187395128
  lng = -81.27517691925429
  print(generate_artifacts(lat, lng))
