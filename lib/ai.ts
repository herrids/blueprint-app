import OpenAI from "openai";
import { z } from "zod";
import { zodResponseFormat } from "openai/helpers/zod";

const apiKey = process.env.OPENROUTER_API_KEY;
const baseURL = "https://openrouter.ai/api/v1";

if (!apiKey) {
  console.warn("OPENROUTER_API_KEY is not set. AI functionality may not work.");
}

export const ai = new OpenAI({
  apiKey: apiKey,
  baseURL: baseURL,
});

/**
 * Generates a structured completion using the OpenAI SDK and Zod schema.
 *
 * @param messages The messages to send to the model.
 * @param responseSchema The Zod schema to validate the response against.
 * @param model The model to use (default: "openai/gpt-4o-mini").
 * @returns The parsed response data.
 */
export async function getStructuredCompletion<T extends z.ZodTypeAny>(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  responseSchema: T,
  model: string = "openai/gpt-4o-mini"
): Promise<z.infer<T>> {
  try {
    const completion = await ai.chat.completions.parse({
      model: model,
      messages: messages,
      response_format: zodResponseFormat(responseSchema, "response"),
    });

    const message = completion.choices[0].message;
    if (message.parsed) {
      return message.parsed;
    } else if (message.refusal) {
      throw new Error(`Model refused to generate structured output: ${message.refusal}`);
    } else {
      throw new Error("Failed to parse structured output");
    }
  } catch (error) {
    console.error("Error in getStructuredCompletion:", error);
    throw error;
  }
}
