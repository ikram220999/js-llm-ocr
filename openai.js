import OpenAI from "openai";
import { readFileSync } from 'fs';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "", // This is the default and can be omitted
});

function getOpenAIClient() {
  return client;
}

const getImageDataUrl = (imagePath) => {
  const imageBuffer = readFileSync(imagePath);
  const imageDataUrl = `data:image/png;base64,${imageBuffer.toString('base64')}`;
  return imageDataUrl;
};

const extractTextFromImage = async (imagePath, referenceFormat = '') => {
  const imageDataUrl = getImageDataUrl(imagePath);
  const prompt = `Extract all text from the image. Use this reference structure exactly as JSON output:\n${referenceFormat}\n` +
    `If an object or array is empty, return [] for arrays and {} for objects. ` +
    `If a text field is missing, return an empty string for that key.` +
    `use underscore for spaces in keys. Return only valid JSON, no extra text.` +
    `the JSON object must be in lowercase for all keys.`;

  const response = await client.responses.create({
    model: 'gpt-4o-mini',
    input: [
      {
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: prompt,
          },
          {
            type: 'input_image',
            image_url: imageDataUrl,
          },
        ],
      },
    ],
    text: {
      format: { type: 'json_object' },
    },
  });

  const outputText = response.output_text || '';
  try {
    return JSON.parse(outputText);
  } catch (error) {
    return { raw: outputText };
  }
};

export { getOpenAIClient, getImageDataUrl, extractTextFromImage };