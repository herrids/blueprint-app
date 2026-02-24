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

export const defaultModel = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";

/**
 * Generates a structured completion using the OpenAI SDK and Zod schema.
 *
 * @param messages The messages to send to the model.
 * @param responseSchema The Zod schema to validate the response against.
 * @param options Configuration options for the completion.
 * @param options.model The model to use (default: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini").
 * @param options.name The name of the schema for the structured output (default: "response").
 * @param options.description The description of the schema for the structured output.
 * @returns The parsed response data.
 */
export async function getStructuredCompletion<T extends z.ZodTypeAny>(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  responseSchema: T,
  options: {
    model?: string;
    name?: string;
    description?: string;
  } = {}
): Promise<z.infer<T>> {
  try {
    const completion = await ai.chat.completions.parse({
      model: options.model || defaultModel,
      messages: messages,
      response_format: zodResponseFormat(
        responseSchema,
        options.name || "response",
        { description: options.description }
      ),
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
