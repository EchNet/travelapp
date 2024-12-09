import openai


def analyze_html_appeal(file_path, target_audience):
  """
    Analyzes HTML content for its appeal to a specific audience by using OpenAI's API.

    Args:
        file_path (str): The path to the HTML file to be uploaded.
        target_audience (str): The audience type for which the appeal should be summarized.

    Returns:
        str: A summary of the HTML content's appeal for the target audience.
    """
  # Upload the file
  with open(file_path, "rb") as file:
    file_upload = openai.File.create(file=file, purpose="answers")
    uploaded_file_id = file_upload['id']

  # Construct the conversation
  messages = [{
      "role": "system",
      "content": "You are an assistant skilled at analyzing HTML content."
  }, {
      "role": "user",
      "content": f"Please analyze the appeal of the attached HTML file for {target_audience}.",
      "attachments": [{
          "type": "file",
          "file_id": uploaded_file_id
      }]
  }]

  # Call the OpenAI API to analyze the content
  response = openai.ChatCompletion.create(model="gpt-4", messages=messages)

  # Clean up the uploaded file
  openai.File.delete(uploaded_file_id)

  # Return the assistant's response
  return response["choices"][0]["message"]["content"]


# Example usage
file_path = "breakheart.html"  # Path to the HTML file
target_audience = "photographers"  # Specify the target audience
summary = analyze_html_appeal(file_path, target_audience)

print("Summary of appeal:")
print(summary)
