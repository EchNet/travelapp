from celery import shared_task
import logging

from kvs.models import Bucket
from wikipedia.connectors import WikipediaApiConnector, WikipediaContentConnector
from wikipedia.models import WikipediaResourceState
from ai.assistants import TravelAssistant

ASYNC = False

logger = logging.getLogger(__name__)


@shared_task
def process_wikipedia_page_listing(wikipedia_page_listing):

  key = f"wikipedia:{wikipedia_page_listing['pageid']}"
  bucket, _created = Bucket.objects.get_or_create(key=key,
                                                  defaults={"values": wikipedia_page_listing})
  process_wikipedia_resource(bucket)


@shared_task
def process_wikipedia_resource_by_bucket(bucket_id):
  logger.info(f"process wikipedia resource by bucket {bucket_id}")
  bucket = Bucket.objects.get(id=bucket_id)
  process_wikipedia_resource(bucket)


def process_wikipedia_resource(bucket):
  logger.info("process wikipedia resource")
  state = WikipediaResourceState(bucket)
  if state.process is None:
    try:
      if not state.has_page_content:
        load_page_content(state)
      elif not state.has_categories:
        load_categories(state)
      elif not state.has_evaluation:
        load_evaluation(state)
    except Exception as e:
      logger.exception("An error occurred in %s: %s", state.process, e)
      if not ASYNC:
        return
    update_process_state(state, None)
    if state.is_terminal:
      signal_resource_ready(state)
    else:
      continue_processing(state)


def load_page_content(state):
  logger.info(f"load page content {state.title}")
  update_process_state(state, "load page content")
  state.page_content = WikipediaContentConnector.get_page_content(state.title)


def load_categories(state):
  logger.info(f"load categories {state.pageid}")
  update_process_state(state, "load categories")
  state.categories = WikipediaApiConnector.get_page_categories(state.pageid)


def load_evaluation(state):
  logger.info(f"load evaluation")
  update_process_state(state, "load evaluation")
  state.evaluation = TravelAssistant("user_12345").evaluate_page_content(
      state.title, state.page_content)


def update_process_state(state, process):
  state.process = process
  state.save()


def signal_resource_ready(state):
  logger.info(f"RESOURCE READY {state.title}")
  print(state.bucket.values["evaluation"])


def continue_processing(state):
  if ASYNC:
    process_wikipedia_resource_by_bucket.delay(state.bucket_id)
  else:
    process_wikipedia_resource_by_bucket(state.bucket_id)
