import { describe, it, expect, vi, beforeEach } from "vitest";
import { z } from "zod";

// Mock must be defined before imports that use it
vi.mock("openai", () => {
  return {
    default: class {
      chat = {
        completions: {
          parse: vi.fn(),
        },
      };
    },
  };
});

import { getStructuredCompletion, ai } from "./ai";

describe("getStructuredCompletion", () => {
  // Access the mock function through the exported instance
  const mockParse = ai.chat.completions.parse as unknown as ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return parsed data when successful", async () => {
    const schema = z.object({
      summary: z.string(),
      sentiment: z.enum(["positive", "negative"]),
    });

    const mockResponse = {
      choices: [
        {
          message: {
            parsed: {
              summary: "This is a great feature.",
              sentiment: "positive",
            },
            refusal: null,
          },
        },
      ],
    };

    mockParse.mockResolvedValue(mockResponse);

    const messages = [{ role: "user", content: "Analyze this text." }];
    // @ts-expect-error - OpenAI types are complex to mock perfectly
    const result = await getStructuredCompletion(messages, schema);

    expect(mockParse).toHaveBeenCalledWith(expect.objectContaining({
      model: "openai/gpt-4o-mini",
      messages: messages,
      response_format: expect.anything(),
    }));

    expect(result).toEqual({
      summary: "This is a great feature.",
      sentiment: "positive",
    });
  });

  it("should throw error when model refuses", async () => {
    const schema = z.object({
      answer: z.string(),
    });

    const mockResponse = {
      choices: [
        {
          message: {
            parsed: null,
            refusal: "I cannot answer that.",
          },
        },
      ],
    };

    mockParse.mockResolvedValue(mockResponse);

    const messages = [{ role: "user", content: "Tell me something bad." }];

    // @ts-expect-error - OpenAI types are complex to mock perfectly
    await expect(getStructuredCompletion(messages, schema)).rejects.toThrow(
      "Model refused to generate structured output: I cannot answer that."
    );
  });

  it("should throw error when parsing fails", async () => {
    const schema = z.object({
      answer: z.string(),
    });

    const mockResponse = {
      choices: [
        {
          message: {
            parsed: null,
            refusal: null,
          },
        },
      ],
    };

    mockParse.mockResolvedValue(mockResponse);

    const messages = [{ role: "user", content: "Tell me something." }];

    // @ts-expect-error - OpenAI types are complex to mock perfectly
    await expect(getStructuredCompletion(messages, schema)).rejects.toThrow(
      "Failed to parse structured output"
    );
  });
});
