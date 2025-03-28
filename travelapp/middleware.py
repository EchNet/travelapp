# middleware.py
from django.http import JsonResponse
from django.urls.exceptions import Resolver404
from django.urls import resolve


class Json404Middleware:

  def __init__(self, get_response):
    self.get_response = get_response

  def __call__(self, request):
    try:
      resolve(request.path)
    except Resolver404:
      if request.path.startswith('/api/'):
        return JsonResponse(
            {
                'error': 'Not Found',
                'message': f"No route found for {request.path}"
            }, status=404)
    return self.get_response(request)
