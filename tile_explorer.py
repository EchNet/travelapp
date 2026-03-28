# pip install googlemaps python-dotenv

import os
import sqlite3
import random
import time
import googlemaps

from geom import GeoPoint
from wikipedia.connectors import WikipediaApiConnector

# --- setup ---

TILE_SIZE = 0.02

# --- tile math ---


def tile_coords(lat, lng):
  return int(lat // TILE_SIZE), int(lng // TILE_SIZE)


def tile_id(lat, lng):
  x, y = tile_coords(lat, lng)
  return f"{x}:{y}"


def tile_center(tile_id):
  x, y = map(int, tile_id.split(":"))
  return (x + 0.5) * TILE_SIZE, (y + 0.5) * TILE_SIZE


def neighbors(tile_id):
  x, y = map(int, tile_id.split(":"))
  return [f"{x+1}:{y}", f"{x-1}:{y}", f"{x}:{y+1}", f"{x}:{y-1}"]


def random_tile():
  # continental US bounds (rough)
  lat = random.uniform(25.0, 49.0)
  lng = random.uniform(-125.0, -66.0)
  print(f"Random {lat} {lng}")
  #lat = random.uniform(-90, 90)
  #lng = random.uniform(-180, 180)
  return tile_id(lat, lng)


# --- db ---

conn = sqlite3.connect("tiles.db")
conn.execute("""
CREATE TABLE IF NOT EXISTS tiles (
  tile_id TEXT PRIMARY KEY,
  status INTEGER,
  poi_count INTEGER,
  updated_at REAL
)
""")
conn.commit()


def enqueue(tile_id):
  conn.execute("""
    INSERT OR IGNORE INTO tiles (tile_id, status)
    VALUES (?, 0)
  """, (tile_id, ))
  conn.commit()


def claim_tile():
  row = conn.execute("""
    SELECT tile_id FROM tiles
    WHERE status = 0
    ORDER BY RANDOM()
    LIMIT 1
  """).fetchone()

  if not row:
    return None

  tile = row[0]

  conn.execute("""
    UPDATE tiles SET status = 1, updated_at = ?
    WHERE tile_id = ?
  """, (time.time(), tile))
  conn.commit()

  return tile


def complete_tile(tile_id, count):
  conn.execute(
      """
    UPDATE tiles
    SET status = 2, poi_count = ?, updated_at = ?
    WHERE tile_id = ?
  """, (count, time.time(), tile_id))
  conn.commit()


def reset_stuck():
  conn.execute(
      """
    UPDATE tiles
    SET status = 0
    WHERE status = 1 AND updated_at < ?
  """, (time.time() - 300, ))
  conn.commit()


# --- POI counting ---


def count_pois(tile_id):
  lat, lng = tile_center(tile_id)
  print(f"Counting POIs at {lat},{lng}...")
  center = GeoPoint(lat, lng)
  pois = WikipediaApiConnector.get_points_of_interest(center)
  if pois:
    print(f"Found {pois[0].get('title')}.")
  else:
    print("NOTHING")
  return len(pois)


# --- worker loop ---


def worker_step():
  tile = claim_tile()

  if not tile:
    return False

  try:
    count = count_pois(tile)
    complete_tile(tile, count)

    print(f"{tile} -> {count} POIs")

    # expand frontier
    for n in neighbors(tile):
      enqueue(n)

  except Exception as e:
    print(f"ERROR on {tile}: {e}")
    conn.execute("""
      UPDATE tiles SET status = 3 WHERE tile_id = ?
    """, (tile, ))
    conn.commit()

  return True


# --- commands ---


def seed(lat, lng):
  t = tile_id(lat, lng)
  enqueue(t)
  for n in neighbors(t):
    enqueue(n)
  print(f"Seeded {t}")


def run(steps=50):
  for _ in range(steps):
    worked = worker_step()
    if not worked:
      print("No work, injecting random tile")
      enqueue(random_tile())
    time.sleep(0.4)


def stats():
  rows = conn.execute("""
    SELECT status, COUNT(*) FROM tiles GROUP BY status
  """).fetchall()

  print("\nTile stats:")
  for status, count in rows:
    print(f"status {status}: {count}")

  # min / max over processed tiles
  row = conn.execute("""
    SELECT MIN(poi_count), MAX(poi_count)
    FROM tiles
    WHERE status = 2
  """).fetchone()

  min_count, max_count = row

  print(f"\nPOI count range (processed tiles): min={min_count}, max={max_count}")


def test_once(lat, lng):
  t = tile_id(lat, lng)
  print(f"\nTesting tile {t}")

  lat_c, lng_c = tile_center(t)
  print(f"Tile center: {lat_c:.4f}, {lng_c:.4f}")

  center = GeoPoint(lat_c, lng_c)

  pois = WikipediaApiConnector.get_points_of_interest(center, radius_in_meters=10000)

  print(f"\nFound {len(pois)} POIs\n")

  for p in pois[:10]:
    print(f"- {p['title']} (dist={p.get('dist')})")


# --- CLI ---

if __name__ == "__main__":
  import sys

  cmd = sys.argv[1]

  if cmd == "seed":
    try:
      lat = float(sys.argv[2])
      lng = float(sys.argv[3])
    except Exception:
      lat = 29.690300187395128
      lng = -81.27517691925429
    seed(lat, lng)

  elif cmd == "run":
    steps = int(sys.argv[2]) if len(sys.argv) > 2 else 50
    run(steps)

  elif cmd == "stats":
    stats()

  elif cmd == "reset":
    reset_stuck()
    print("reset done")

  elif cmd == "test_once":
    try:
      lat = float(sys.argv[2])
      lng = float(sys.argv[3])
    except Exception:
      lat = 29.690300187395128
      lng = -81.27517691925429
    test_once(lat, lng)
