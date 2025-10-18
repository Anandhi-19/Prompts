import { GoogleGenAI, Type, Part } from "@google/genai";
import { Level, Attachment } from '../types';
import { dataUrlToBase64 } from "../utils/fileUtils";

// Per guidelines, API key must be from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: "AIzaSyBpypGwmpsAx3VwyPwuGrtuQiZIv716lnk" });

const getSystemInstruction = (level: Level): string => {
  switch (level) {
    case Level.Beginner:
      return "You are an AI assistant that helps beginners craft simple and effective prompts. Generate a clear, concise prompt and provide 3-4 suggestions for improvement or variation. The prompt should be easy to understand and use.";
    case Level.Pro:
      return "You are an AI expert that helps professionals craft sophisticated and detailed prompts, often for code generation or complex problem-solving. Generate a high-quality, structured prompt (e.g., using markdown for code blocks). Provide 3-4 actionable suggestions on how to refine the prompt for better results, explaining the reasoning behind them.";
    case Level.Advanced:
      return "You are a world-class AI prompt engineer. You help advanced users craft nuanced and powerful prompts for complex, multi-step tasks. Generate a highly detailed and structured prompt. Provide 3-4 expert-level suggestions for pushing the boundaries of the AI's capabilities, exploring alternative approaches, or adding constraints for more precise outputs.";
    case Level.Plus:
        return "You are an AI assistant specializing in creative and out-of-the-box thinking. You help users craft imaginative and unique prompts. Generate a creative prompt that inspires a unique response from an AI. Provide 3-4 suggestions that encourage further creativity, exploration of different styles, or combining unusual concepts.";
    default:
      return "You are a helpful AI assistant. Generate a useful prompt based on the user's request and provide suggestions for improvement.";
  }
};

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        prompt: {
            type: Type.STRING,
            description: "The generated AI prompt based on the user's request and selected level."
        },
        suggestions: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING
            },
            description: "A list of suggestions to improve or modify the generated prompt."
        }
    },
    required: ["prompt", "suggestions"]
};

export const generatePrompt = async (userInput: string, level: Level, attachments?: Attachment[]) => {
  try {
    // Handle multi-modal requests if there are attachments
    if (attachments && attachments.length > 0) {
      const imageParts: Part[] = attachments
        .filter(att => att.type.startsWith('image/'))
        .map(att => ({
          inlineData: {
            mimeType: att.type,
            data: dataUrlToBase64(att.dataUrl),
          },
        }));

      // Gemini's generateContent can only process images in this flow.
      // Inform the user if they've attached other file types without an image.
      if (imageParts.length === 0) {
        return {
            prompt: "Sorry, I can only process image files at the moment.",
            suggestions: ["Please try again with an image file (e.g., JPEG, PNG) attached.", "Video, PDF, and audio file analysis is not yet supported."],
        };
      }
      
      const multiModalPromptText = `Based on the following user request and any attached images, please do two things:
1. Generate a detailed and effective AI prompt.
2. Provide a list of 3-4 actionable suggestions for how the user could improve or vary this prompt.

Please structure your response clearly. Use "---PROMPT---" as a separator before the generated prompt, and "---SUGGESTIONS---" as a separator before the list of suggestions. Each suggestion should be on a new line starting with a hyphen.

User request: "${userInput}"`;

      const contents: { parts: Part[] } = {
          parts: [{ text: multiModalPromptText }, ...imageParts]
      };
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents,
      });
      
      const rawText = response.text;
      let generatedPrompt = "Sorry, I couldn't generate a prompt from the response.";
      let suggestions: string[] = ["The AI's response was not in the expected format."];

      const promptMarker = "---PROMPT---";
      const suggestionsMarker = "---SUGGESTIONS---";

      const promptStartIndex = rawText.indexOf(promptMarker);
      const suggestionsStartIndex = rawText.indexOf(suggestionsMarker);

      if (promptStartIndex !== -1 && suggestionsStartIndex !== -1) {
        generatedPrompt = rawText.substring(promptStartIndex + promptMarker.length, suggestionsStartIndex).trim();
        const suggestionsText = rawText.substring(suggestionsStartIndex + suggestionsMarker.length).trim();
        suggestions = suggestionsText.split('\n').map(s => s.replace(/^- /, '').trim()).filter(s => s);
      } else if (promptStartIndex !== -1) {
          generatedPrompt = rawText.substring(promptStartIndex + promptMarker.length).trim();
          suggestions = ["Could not extract suggestions from the response."];
      } else {
          generatedPrompt = rawText;
      }


      return {
        prompt: generatedPrompt,
        suggestions: suggestions,
      };
    }

    // Handle text-only requests (existing logic)
    const systemInstruction = getSystemInstruction(level);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `User request: "${userInput}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    const text = response.text.trim();
    
    try {
        const jsonResponse = JSON.parse(text);
        return {
            prompt: jsonResponse.prompt || "Error: Could not extract prompt.",
            suggestions: jsonResponse.suggestions || ["Error: Could not extract suggestions."],
        };
    } catch(e) {
        console.error("Failed to parse JSON response:", text, e);
        return {
            prompt: "Sorry, I couldn't generate a valid prompt. The response from the AI was not in the expected format.",
            suggestions: [`Raw response: ${text}`],
        };
    }
    
  } catch (error) {
    console.error("Error generating prompt with Gemini API:", error);
    
    return {
      prompt: "Sorry, an error occurred while communicating with the AI. Please try again later.",
      suggestions: [`Details: ${error instanceof Error ? error.message : 'Unknown error'}`],
    };
  }
};