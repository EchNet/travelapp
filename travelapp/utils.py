from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import NotFound, APIException
from django.http import Http404
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
  # Use DRF's default handler first
  response = exception_handler(exc, context)

  if response is not None:
    # Inject the exception message if not already included
    if isinstance(exc, APIException) and not response.data.get('detail'):
      response.data['error'] = str(exc)
    return response

  # Handle 404s (both Django and DRF)
  if isinstance(exc, (Http404, NotFound)):
    return Response({'error': 'Not Found', 'message': str(exc)}, status=status.HTTP_404_NOT_FOUND)

  # Fallback for all other uncaught exceptions
  logger.exception("Unhandled exception in API view")
  return Response({
      'error': 'Internal Server Error',
      'message': str(exc)
  },
                  status=status.HTTP_500_INTERNAL_SERVER_ERROR)
