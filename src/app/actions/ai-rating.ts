'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export async function getMovieRating(title: string) {
  if (!genAI) {
    return { 
      error: 'Google API key not configured. Please add GOOGLE_GENERATIVE_AI_API_KEY to your .env.local file.',
      rating: 0
    };
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `Give me the average global critic/audience rating (from sites like IMDb, Rotten Tomatoes, etc.) for the movie called "${title}". 
    Return ONLY a JSON object in this format: {"rating": 8.5, "justification": "Brief description of why this rating exists"}. 
    The rating should be a number between 0 and 10. If you cannot find the movie, return a rating of 0.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean potential markdown code blocks
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(cleanedText);

    return {
      rating: typeof data.rating === 'number' ? data.rating : 0,
      justification: data.justification || 'No justification provided.',
    };
  } catch (error) {
    console.error('Gemini AI Rating Error:', error);
    return {
      error: 'Failed to fetch rating from AI. Please check your API key or connection.',
      rating: 0
    };
  }
}
