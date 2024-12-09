import logging

from .connectors import ChatConnector, ChatMessage
from .models import ChatConversation, ChatAssistant

logger = logging.getLogger(__name__)


class TravelAssistant:

  TOPIC = "travel-photo"
  VERSION = "0.1.3"
  DESCRIPTION = "A Traveling Photographer's Assistant"
  INSTRUCTIONS = """
    The user is a traveling photographer, interested in getting tips to taking great photos wherever they are.

    The user will present a number of Wikipedia pages representing potential points of interest in the area.
    The pages will be uploaded to the thread as HTML attachments.

    You, the Traveling Photographer's Assistant, are requested to evaluate the main content of each page
    with the following criteria:

    Determine if the page is valid HTML.

    If so, determine if the main content of the page represents a point of interest to photographers.

    If it does, rate the "photo-taking appeal" of the subject on a 1-10 scale, where 1 represents 
    minimal photographic interest, and 10 represents extremely photogenic, a must-visit for photographers.

    Also, categorize the type of interest from the following list:
        >>> Architectural
        >>> Artistic
        >>> Musical
        >>> Sporting
        >>> Natural
        >>> Cultural
        >>> Religious
        >>> Archaeological

    Provide lively, fun, and engaging descriptions of why the subject is noteworthy and what makes it photogenic.

    Include photography tips specific to the subject to help photographers make the most of their visit.
  """

  def __init__(self, user_id):
    # Construct a TravelAssistant, composed of a user, an AI assistant, and a thread.

    # Look for an existing ChatAssistant
    self.assistant = ChatAssistant.objects.filter(
        topic=self.TOPIC, version=self.VERSION).exclude(deleted=True).first()

    if self.assistant is None:
      logger.info(f"Creating new assistant for topic {self.TOPIC}/{self.VERSION}")

      self.assistant = ChatConnector.create_assistant(
          name=self.TOPIC,
          description=self.DESCRIPTION,
          instructions=self.INSTRUCTIONS,
          metadata={
              "topic": self.TOPIC,
              "version": self.VERSION,
          },
      )

    # Look for an existing ChatConversation
    conversation = ChatConversation.objects.filter(topic=self.TOPIC,
                                                   user_id=user_id).exclude(deleted=True).first()

    if conversation is None:
      logger.info(f"Creating new thread for topic {self.TOPIC}/{self.VERSION}, user {user_id}")

      self.thread = ChatConnector.create_thread(metadata={
          "topic": self.TOPIC,
          "version": self.VERSION,
      }, )

      conversation = ChatConversation.objects.create(
          topic=self.TOPIC,
          user_id=user_id,
          thread_id=self.thread.id,
      )
    else:
      self.thread = ChatConnector.retrieve_thread(conversation.thread_id)

  def evaluate_page_content(self, title, page_content):
    message = ChatMessage(f'Here are the contents of the web page titled "{title}".')
    file = ChatConnector.upload_string(page_content)
    message.add_file_id(file.id)
    message.add_to_thread(self.thread)
    reply = self.thread.get_assistant_reply(self.assistant.id)
    ChatConnector.delete_file_by_id(file.id)
    return reply

  def purge_old_threads(self):
    conversations = (ChatConversation.objects.filter(topic=self.TOPIC).exclude(deleted=True))
    for conv in conversations:
      ChatConnector.delete_thread(conv.thread_id)
      conv.deleted = True
      conv.save()

  def purge_old_assistants(self):
    assistants = (ChatAssistant.objects.filter(topic=self.TOPIC).exclude(
        version=self.VERSION).exclude(deleted=True))
    for asst in assistants:
      ChatConnector.delete_assistant(asst.assistant_id)
      asst.deleted = True
      asst.save()
