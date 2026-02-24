import OpenAI from "openai";
import { z } from "zod";
import { zodTextFormat } from "openai/helpers/zod";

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
 * Generates a structured completion using the OpenAI SDK Response API and Zod schema.
 *
 * @param input The input messages to send to the model.
 * @param responseSchema The Zod schema to validate the response against.
 * @param options Configuration options for the completion.
 * @param options.model The model to use (default: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini").
 * @param options.name The name of the schema for the structured output (default: "response").
 * @param options.description The description of the schema for the structured output.
 * @returns The parsed response data.
 */
export async function getStructuredCompletion<T extends z.ZodTypeAny>(
  input: OpenAI.Responses.ResponseCreateParams['input'],
  responseSchema: T,
  options: {
    model?: string;
    name?: string;
    description?: string;
  } = {}
): Promise<z.infer<T>> {
  try {
    const response = await ai.responses.parse({
      model: options.model || defaultModel,
      input: input,
      text: {
        format: zodTextFormat(
          responseSchema,
          options.name || "response",
          { description: options.description }
        ),
      },
    });

    if (response.output_parsed) {
      return response.output_parsed;
    } else {
      // Check for refusal or error in output items if needed, but output_parsed should be populated if successful.
      // If output_parsed is null, we might want to inspect the output for refusals.
      const refusalItem = response.output.find(item => item.type === 'message' && item.content.some(c => c.type === 'refusal'));
      if (refusalItem && refusalItem.type === 'message') {
         const refusalContent = refusalItem.content.find(c => c.type === 'refusal');
         if (refusalContent && refusalContent.type === 'refusal') {
             throw new Error(`Model refused to generate structured output: ${refusalContent.refusal}`);
         }
      }

      throw new Error("Failed to parse structured output");
    }
  } catch (error) {
    console.error("Error in getStructuredCompletion:", error);
    throw error;
  }
}
