import { GoogleGenAI, Type, Schema } from "@google/genai";

// Vercel Serverless Function Handler
export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const { image } = await req.json();

    if (!image) {
      return new Response(JSON.stringify({ error: "No image provided" }), { status: 400 });
    }

    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Server API configuration error" }), { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Remove header if present
    const cleanBase64 = image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const scanSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        studentId: { type: Type.STRING, nullable: true },
        studentName: { type: Type.STRING, nullable: true },
        results: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              questionNumber: { type: Type.STRING },
              option: { type: Type.STRING }
            },
            required: ["questionNumber", "option"]
          }
        }
      },
      required: ["results"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { data: cleanBase64, mimeType: "image/jpeg" } },
          {
            text: `Analyze this image of a multiple-choice answer sheet. 
            1. Identify the marked answers for each question number. Look for filled bubbles, checks, or X marks.
            2. Attempt to read the Student Name and Student ID if written or bubbled in.
            3. Return the result in STRICT JSON format matching the schema.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: scanSchema,
        temperature: 0.1,
      }
    });

    let text = response.text || "{}";
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const rawResult = JSON.parse(text);

    return new Response(JSON.stringify(rawResult), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    console.error("Scan Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}