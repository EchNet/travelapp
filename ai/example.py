import openai


# Define the custom tool for geolookup
def geolookup(latitude, longitude):
  """
    Custom function that returns a list of URLs for points of interest 
    near the given latitude and longitude.
    """
  # For demonstration, return mock data. Replace with actual lookup logic.
  return [
      f"https://example.com/poi1?lat={latitude}&lon={longitude}",
      f"https://example.com/poi2?lat={latitude}&lon={longitude}",
      f"https://example.com/poi3?lat={latitude}&lon={longitude}"
  ]


# Initialize the OpenAI API
openai.api_key = "your_openai_api_key_here"


# Define a function that simulates the assistant
def travel_assistant(user_input):
  """
    Handles user input and constructs a response by calling OpenAI's GPT
    with a custom tool for geolookup.
    """
  # Use OpenAI's ChatCompletion API to simulate the Assistant
  messages = [
      {
          "role": "system",
          "content": "You are a helpful travel assistant."
      },
      {
          "role": "user",
          "content": user_input
      },
  ]

  # Call OpenAI's GPT model with a custom function tool
  response = openai.ChatCompletion.create(
      model="gpt-4",
      messages=messages,
      functions=[{
          "name": "geolookup",
          "description": "Find points of interest near a given latitude and longitude.",
          "parameters": {
              "latitude": "float",
              "longitude": "float"
          }
      }],
      function_call="auto"  # Let the model decide when to use the function
  )

  # Check if the model called the custom function
  if response.get("choices")[0].get("finish_reason") == "function_call":
    function_call = response["choices"][0]["message"]["function_call"]
    if function_call["name"] == "geolookup":
      # Extract parameters from the function call
      params = function_call["arguments"]
      latitude = float(params["latitude"])
      longitude = float(params["longitude"])

      # Call the custom geolookup function
      urls = geolookup(latitude, longitude)

      # Respond with the results
      return {
          "assistant": f"I found these points of interest near {latitude}, {longitude}: {urls}"
      }

  # If no function call was made, return the direct assistant response
  return {"assistant": response["choices"][0]["message"]["content"]}


# Example usage
user_input = "Can you find attractions near latitude 37.7749 and longitude -122.4194?"
assistant_response = travel_assistant(user_input)

print(assistant_response)
