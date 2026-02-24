import { describe, it, expect, vi, beforeEach } from "vitest";
import { z } from "zod";

// Mock must be defined before imports that use it
vi.mock("openai", () => {
  return {
    default: class {
      responses = {
        parse: vi.fn(),
      };
    },
  };
});

// Mock zodTextFormat
vi.mock("openai/helpers/zod", () => {
  return {
    zodTextFormat: vi.fn().mockImplementation((schema, name, options) => ({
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
import { zodTextFormat } from "openai/helpers/zod";

describe("getStructuredCompletion", () => {
  // Access the mock function through the exported instance
  const mockParse = ai.responses.parse as unknown as ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should use default model and default name when options are not provided", async () => {
    const schema = z.object({
      summary: z.string(),
    });

    const mockResponse = {
      output: [],
      output_parsed: {
        summary: "A summary.",
      },
    };

    mockParse.mockResolvedValue(mockResponse);

    const input = [{ role: "user" as const, content: "Summarize." }];
    await getStructuredCompletion(input, schema);

    expect(mockParse).toHaveBeenCalledWith(expect.objectContaining({
      model: defaultModel,
      input: input,
      text: expect.objectContaining({
        format: expect.objectContaining({
          json_schema: expect.objectContaining({
            name: "response",
          }),
        }),
      }),
    }));
  });

  it("should use custom model, name, and description when provided", async () => {
    const schema = z.object({
      rating: z.number(),
    });

    const mockResponse = {
      output: [],
      output_parsed: {
        rating: 5,
      },
    };

    mockParse.mockResolvedValue(mockResponse);

    const input = [{ role: "user" as const, content: "Rate this." }];
    await getStructuredCompletion(input, schema, {
      model: "custom-model",
      name: "custom_schema",
      description: "A custom description",
    });

    expect(mockParse).toHaveBeenCalledWith(expect.objectContaining({
      model: "custom-model",
      input: input,
      text: expect.objectContaining({
        format: expect.objectContaining({
          json_schema: expect.objectContaining({
            name: "custom_schema",
            description: "A custom description",
          }),
        }),
      }),
    }));

    // Check if zodTextFormat was called correctly
    expect(zodTextFormat).toHaveBeenCalledWith(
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
      output: [
        {
          type: "message",
          role: "assistant",
          content: [
            {
              type: "refusal",
              refusal: "I cannot answer that.",
            },
          ],
        },
      ],
      output_parsed: null,
    };

    mockParse.mockResolvedValue(mockResponse);

    const input = [{ role: "user" as const, content: "Tell me something bad." }];

    await expect(getStructuredCompletion(input, schema)).rejects.toThrow(
      "Model refused to generate structured output: I cannot answer that."
    );
  });

  it("should throw error when parsing fails", async () => {
    const schema = z.object({
      answer: z.string(),
    });

    const mockResponse = {
      output: [],
      output_parsed: null,
    };

    mockParse.mockResolvedValue(mockResponse);

    const input = [{ role: "user" as const, content: "Tell me something." }];

    await expect(getStructuredCompletion(input, schema)).rejects.toThrow(
      "Failed to parse structured output"
    );
  });
});
