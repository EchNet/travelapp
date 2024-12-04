from django.test import TestCase

from . import GeoPoint


class GeoPointTestCase(TestCase):

  def test_distance_between(self):
    d = GeoPoint.distance_between(10, 100, 10, -100)
    self.assertAlmostEqual(d, 16878045.682423, 6)

  def test_distance_to(self):
    d = GeoPoint(60, 90).distance_to(GeoPoint(61, 91))
    self.assertAlmostEqual(d, 123941.820518, 6)

  def test_validate_init_args(self):
    with self.assertRaises(Exception):
      GeoPoint(None, None)

  def test_validate_latitude(self):
    with self.assertRaises(Exception):
      GeoPoint(-91, 0)

  def test_validate_longitude(self):
    with self.assertRaises(Exception):
      GeoPoint(0, -181)
