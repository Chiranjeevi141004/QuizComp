
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Using a placeholder. Please set your API key for Gemini functionality.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'AIzaSyDebqKPk9GVUE6N8fD8402y3dtyeBNhMbY' });

export const generateQuizQuestions = async (
    topic: string,
    numQuestions: number,
    difficulty: 'Easy' | 'Medium' | 'Hard',
): Promise<Question[]> => {
    try {
        const prompt = `Generate a quiz with exactly ${numQuestions} questions about "${topic}". 
The difficulty level must be ${difficulty}. 
For each question, provide 4 multiple-choice options, with one being the correct answer.
Ensure the correct answer is one of the provided options.
Do not include any introductory or concluding text, only the JSON object.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            description: "An array of quiz questions.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: {
                                        type: Type.STRING,
                                        description: "The text of the question."
                                    },
                                    options: {
                                        type: Type.ARRAY,
                                        description: "An array of 4 possible answers.",
                                        items: { type: Type.STRING }
                                    },
                                    correctAnswer: {
                                        type: Type.STRING,
                                        description: "The correct answer, which must be one of the strings in the 'options' array."
                                    }
                                },
                                required: ["question", "options", "correctAnswer"]
                            }
                        }
                    },
                    required: ["questions"]
                }
            }
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        
        if (!result.questions || result.questions.length === 0) {
            throw new Error("AI failed to generate questions. Please try a different topic.");
        }

        return result.questions;

    } catch (error) {
        console.error("Error generating quiz:", error);
        throw new Error("Failed to generate quiz from AI. Please check your API key and try again.");
    }
};

export const generateExplanation = async (
    question: string,
    options: string[],
    correctAnswer: string,
    chosenAnswer: string
): Promise<string> => {
    try {
        const prompt = `Provide a concise explanation for the following multiple-choice question.\n\nQuestion: ${question}\nOptions: ${options.map((o, i) => `${i + 1}. ${o}`).join(' \n')}\n\nCorrect Answer: ${correctAnswer}\nParticipant's Choice: ${chosenAnswer}\n\nExplain why the correct answer is correct and, if the participant's choice is incorrect, why that choice is wrong. Keep the explanation short (2-4 sentences).`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "text/plain",
            }
        });

        return response.text.trim();
    } catch (error) {
        console.error('Error generating explanation:', error);
        return 'Explanation unavailable. Please try again.';
    }
};
