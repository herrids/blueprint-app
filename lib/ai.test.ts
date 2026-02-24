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

// Mock zodResponseFormat
vi.mock("openai/helpers/zod", () => {
  return {
    zodResponseFormat: vi.fn().mockImplementation((schema, name, options) => ({
      type: "json_schema",
      json_schema: {
        name,
        description: options?.description,
        schema,
      },
    })),
  };
});

import { getStructuredCompletion, ai, defaultModel } from "./ai";
import { zodResponseFormat } from "openai/helpers/zod";

describe("getStructuredCompletion", () => {
  // Access the mock function through the exported instance
  const mockParse = ai.chat.completions.parse as unknown as ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should use default model and default name when options are not provided", async () => {
    const schema = z.object({
      summary: z.string(),
    });

    const mockResponse = {
      choices: [
        {
          message: {
            parsed: {
              summary: "A summary.",
            },
            refusal: null,
          },
        },
      ],
    };

    mockParse.mockResolvedValue(mockResponse);

    const messages = [{ role: "user", content: "Summarize." }];
    // @ts-expect-error - OpenAI types are complex to mock perfectly
    await getStructuredCompletion(messages, schema);

    expect(mockParse).toHaveBeenCalledWith(expect.objectContaining({
      model: defaultModel,
      messages: messages,
      response_format: expect.objectContaining({
        json_schema: expect.objectContaining({
          name: "response",
        }),
      }),
    }));
  });

  it("should use custom model, name, and description when provided", async () => {
    const schema = z.object({
      rating: z.number(),
    });

    const mockResponse = {
      choices: [
        {
          message: {
            parsed: {
              rating: 5,
            },
            refusal: null,
          },
        },
      ],
    };

    mockParse.mockResolvedValue(mockResponse);

    const messages = [{ role: "user", content: "Rate this." }];
    // @ts-expect-error - OpenAI types are complex to mock perfectly
    await getStructuredCompletion(messages, schema, {
      model: "custom-model",
      name: "custom_schema",
      description: "A custom description",
    });

    expect(mockParse).toHaveBeenCalledWith(expect.objectContaining({
      model: "custom-model",
      messages: messages,
      response_format: expect.objectContaining({
        json_schema: expect.objectContaining({
          name: "custom_schema",
          description: "A custom description",
        }),
      }),
    }));

    // Check if zodResponseFormat was called correctly
    expect(zodResponseFormat).toHaveBeenCalledWith(
      schema,
      "custom_schema",
      { description: "A custom description" }
    );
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
});
