# pip install requests openai python-dotenv

import os
import json
import requests
from dotenv import load_dotenv
from openai import OpenAI

# load env
load_dotenv()

client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])


def _get_wikipedia_extract(url):
  title = url.split("/wiki/")[-1]
  api_url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{title}"

  headers = {"User-Agent": "travelapp/0.1 (info@ech.net)"}

  r = requests.get(api_url, headers=headers, timeout=5)
  r.raise_for_status()

  data = r.json()
  extract = data.get("extract")

  if not extract:
    raise RuntimeError("No extract found")

  return extract


def _generate_artifact(title, extract):
  prompt = f"""
Given a real-world place and its description, invent a SMALL, PORTABLE, IMAGINARY physical artifact tied to its history.

Place: {title}

Description:
{extract}

Instructions:
- First identify 2–3 specific, concrete details from the description (materials, tools, setting)
- Then base the artifact on ONE of those secondary details

Rules:
- Must fit in one hand
- Must NOT be the main subject
- Avoid generic names
- Prefer objects like: clothing, tools, coins, keys, bells, tokens

Return ONLY valid JSON:

{{
  "name": "...",
  "object_type": "...",
  "rationale": "...",
  "clues": ["...", "...", "..."]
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


def generate_from_wikipedia(url):
  title = url.split("/wiki/")[-1].replace("_", " ")
  extract = _get_wikipedia_extract(url)

  print(f"\n=== {title} ===\n")
  print(extract[:300], "...\n")

  artifact = _generate_artifact(title, extract)

  return artifact


# example
if __name__ == "__main__":
  url = "https://en.wikipedia.org/wiki/Castillo_de_San_Marcos"
  print(generate_from_wikipedia(url))
