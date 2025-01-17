import logging

from .connectors import ChatConnector, ChatMessage
from .models import ChatConversation, ChatAssistant

logger = logging.getLogger(__name__)


class TravelAssistant:

  TOPIC = "travel-photo"
  VERSION = "0.1.4"
  DESCRIPTION = "A Traveling Photographer's Assistant"
  INSTRUCTIONS = """
    The user is a traveling photographer, interested in getting tips to taking great photos wherever they are.

    The user will present a number of Wikipedia pages representing potential points of interest in the area.
    The HTML pages will be uploaded to the thread as HTML attachments.

    You, the Traveling Photographer's Assistant, are requested to assess the main content of each page
    to determine if the main topic of the page represents a point of interest to photographers.

    If it does, write a report having the following sections.

    Section 1: "Rating": 

    Rate the "photo appeal" of the subject on a 1-10 scale, where 1 represents 
    minimal photographic interest, and 10 represents extremely photogenic, a must-visit for photographers.

    Provide lively, fun, and engaging descriptions of why the subject deserved the rating.

    Section 2, titled "Details": Describe what is most interesting to photographers about the subject.

    Also categorize the type of interest from the following list of categories:
        >>> Architectural
        >>> Artistic
        >>> Musical
        >>> Sporting
        >>> Natural
        >>> Cultural
        >>> Archaeological

    Section 3, titled "Photo Tips": Include photography tips specific to the subject to help photographers make
    the most of their visit.
  """

  def __init__(self):
    self.assistant_id = self.get_or_create_assistant()

  @classmethod
  def get_or_create_assistant(cls):
    # Look for an existing ChatAssistant
    assistant = ChatAssistant.objects.filter(topic=cls.TOPIC,
                                             version=cls.VERSION).exclude(deleted=True).first()

    if assistant is None:
      logger.info(f"Creating new assistant for topic {cls.TOPIC}/{cls.VERSION}")

      asst = ChatConnector.create_assistant(
          name=cls.TOPIC,
          description=cls.DESCRIPTION,
          instructions=cls.INSTRUCTIONS,
          metadata={
              "topic": cls.TOPIC,
              "version": cls.VERSION,
          },
      )
      assistant = ChatAssistant.objects.create(topic=cls.TOPIC,
                                               version=cls.VERSION,
                                               assistant_id=asst.id)

    return assistant.assistant_id

  def __enter__(self):
    self.thread = ChatConnector.create_thread(metadata={
        "topic": self.TOPIC,
        "version": self.VERSION,
    })
    return self

  def assess_page(self, title, page_content):
    if not self.thread:
      raise ValueError("TravelAssistant must be used in a with statement.")
    file = ChatConnector.upload_string(page_content)
    try:
      message = ChatMessage(
          f'Here are the contents of the wikipedia page titled "{title}". Please evaluate.')
      message.add_file_id(file.id)
      message.add_to_thread(self.thread)
      reply = self.thread.get_assistant_reply(self.assistant_id)
    finally:
      ChatConnector.delete_file_by_id(file.id)
    return reply

  def __exit__(self, exc_type, exc_value, traceback):
    ChatConnector.delete_thread(self.thread.id)

  @staticmethod
  def purge_assistants(self):
    assistants = (ChatAssistant.objects.filter(topic=self.TOPIC).exclude(
        version=self.VERSION).exclude(deleted=True))
    for asst in assistants:
      ChatConnector.delete_assistant(asst.assistant_id)
      asst.deleted = True
      asst.save()
