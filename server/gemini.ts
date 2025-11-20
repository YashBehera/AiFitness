import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
// Ensure GEMINI_API_KEY is set in your environment variables
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Using gemini-1.5-flash for speed and cost-efficiency
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export async function generateWorkoutPlan(userProfile: {
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  fitnessGoal: string;
  fitnessLevel: string;
  workoutLocation: string;
  medicalHistory: string;
  stressLevel: string;
}): Promise<any> {
  try {
    const prompt = `You are an expert fitness coach. Generate a personalized 7-day workout plan for the following user:

Name: ${userProfile.name}
Age: ${userProfile.age}
Gender: ${userProfile.gender}
Height: ${userProfile.height}cm
Weight: ${userProfile.weight}kg
Fitness Goal: ${userProfile.fitnessGoal}
Fitness Level: ${userProfile.fitnessLevel}
Workout Location: ${userProfile.workoutLocation}
Medical History/Injuries: ${userProfile.medicalHistory || "None"}
Stress Level: ${userProfile.stressLevel || "Normal"}

IMPORTANT: Take the user's medical history and stress level into account. 
If they have high stress, suggest stress-relief exercises. 
If they have injuries, avoid dangerous movements for that area.

Please create a comprehensive weekly workout plan with the following structure:
- Provide an overview (2-3 sentences) explaining the plan's approach
- Create 7 daily workout plans
- Each day should have 3-6 exercises
- For each exercise, include: name, sets, reps (or duration), difficulty level (Beginner/Intermediate/Advanced), muscle group targeted, equipment needed, and brief instructions

Respond with valid JSON only, matching this exact structure:
{
  "overview": "string",
  "weeklyPlan": [
    {
      "day": "Day 1 - Monday",
      "exercises": [
        {
          "name": "Exercise name",
          "sets": 3,
          "reps": "10-12",
          "duration": "30 seconds" (optional),
          "difficulty": "Beginner/Intermediate/Advanced",
          "muscleGroup": "Chest/Back/Legs/etc",
          "equipment": "Dumbbells/Bodyweight/etc",
          "instructions": "Brief step-by-step instructions"
        }
      ]
    }
  ]
}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error("No content received from Gemini");
    }

    const plan = JSON.parse(responseText);

    // Validate the response structure
    if (!plan.overview || !plan.weeklyPlan || !Array.isArray(plan.weeklyPlan)) {
      throw new Error("Invalid workout plan structure received from AI");
    }

    return plan;
  } catch (error) {
    console.error("Error generating workout plan:", error);
    throw new Error("Failed to generate workout plan");
  }
}

export async function generateDietPlan(userProfile: {
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  fitnessGoal: string;
  dietaryPreference: string;
}): Promise<any> {
  try {
    const prompt = `You are an expert nutritionist. Generate a personalized 7-day diet plan for the following user:

Name: ${userProfile.name}
Age: ${userProfile.age}
Gender: ${userProfile.gender}
Height: ${userProfile.height}cm
Weight: ${userProfile.weight}kg
Fitness Goal: ${userProfile.fitnessGoal}
Dietary Preference: ${userProfile.dietaryPreference}

Please create a comprehensive weekly diet plan with the following structure:
- Provide an overview (2-3 sentences) explaining the nutrition approach
- Specify the total daily calorie target
- Create 7 daily meal plans
- Each day should have 4-5 meals (breakfast, lunch, dinner, and 1-2 snacks)
- For each meal, include: name, meal type, calories, protein (g), carbs (g), fats (g), ingredients list, and brief preparation instructions

Respond with valid JSON only, matching this exact structure:
{
  "overview": "string",
  "totalDailyCalories": 2000,
  "weeklyPlan": [
    {
      "day": "Day 1 - Monday",
      "meals": [
        {
          "name": "Meal name",
          "mealType": "Breakfast/Lunch/Dinner/Snack",
          "calories": 450,
          "protein": 25,
          "carbs": 50,
          "fats": 15,
          "ingredients": ["ingredient 1", "ingredient 2"],
          "preparation": "Brief preparation steps"
        }
      ]
    }
  ]
}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error("No content received from Gemini");
    }

    const plan = JSON.parse(responseText);

    // Validate the response structure
    if (!plan.overview || !plan.totalDailyCalories || !plan.weeklyPlan || !Array.isArray(plan.weeklyPlan)) {
      throw new Error("Invalid diet plan structure received from AI");
    }

    return plan;
  } catch (error) {
    console.error("Error generating diet plan:", error);
    throw new Error("Failed to generate diet plan");
  }
}

export async function generateMotivation(
  name: string,
  goal: string
): Promise<{ quote: string; author: string }> {
  try {
    const prompt = `Generate a short, powerful motivational quote specifically for a user named "${name}" who wants to achieve the fitness goal: "${goal}".
    
    The quote should be inspiring, energetic, and personalized if possible.
    
    Respond with valid JSON only in this format:
    {
      "quote": "The actual quote text",
      "author": "The author name (or 'AI Coach' if generated)"
    }`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error("No content received from Gemini");
    }

    const quoteData = JSON.parse(responseText);

    if (!quoteData.quote || !quoteData.author) {
      throw new Error("Invalid motivation structure received from AI");
    }

    return quoteData;
  } catch (error) {
    console.error("Error generating motivation:", error);
    throw new Error("Failed to generate motivation");
  }
}

export async function generateImage(
  itemName: string,
  itemType: "exercise" | "meal"
): Promise<{ url: string }> {
  try {
    // Unsplash API key from environment variable
    const unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;
    
    if (!unsplashAccessKey) {
      console.warn("UNSPLASH_ACCESS_KEY not found, using fallback placeholder");
      return { 
        url: `https://placehold.co/800x600/6366f1/white?text=${encodeURIComponent(itemName)}` 
      };
    }

    // Create search query based on type
    const searchQuery = itemType === "exercise" 
      ? `${itemName} exercise fitness gym workout`
      : `${itemName} food healthy meal nutrition`;

    // Fetch from Unsplash API
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(searchQuery)}&per_page=1&orientation=landscape`,
      {
        headers: {
          'Authorization': `Client-ID ${unsplashAccessKey}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Unsplash API error: ${response.status}`);
    }

    const data = await response.json();

    // Check if we got results
    if (data.results && data.results.length > 0) {
      console.log(`✓ Image found for ${itemType}: ${itemName}`);
      return { url: data.results[0].urls.regular };
    }

    // If no results, try a more generic search
    console.log(`No specific image found for "${itemName}", trying generic ${itemType} search...`);
    const genericQuery = itemType === "exercise" ? "fitness gym workout" : "healthy food meal";
    
    const fallbackResponse = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(genericQuery)}&per_page=1&orientation=landscape`,
      {
        headers: {
          'Authorization': `Client-ID ${unsplashAccessKey}`
        }
      }
    );

    if (fallbackResponse.ok) {
      const fallbackData = await fallbackResponse.json();
      if (fallbackData.results && fallbackData.results.length > 0) {
        return { url: fallbackData.results[0].urls.regular };
      }
    }

    // Ultimate fallback to placeholder
    console.log("Using placeholder image as final fallback");
    return { 
      url: `https://placehold.co/800x600/6366f1/white?text=${encodeURIComponent(itemName)}` 
    };

  } catch (error) {
    console.error("Error fetching image from Unsplash:", error);
    // Return placeholder on error
    return { 
      url: `https://placehold.co/800x600/6366f1/white?text=${encodeURIComponent(itemName)}` 
    };
  }
}