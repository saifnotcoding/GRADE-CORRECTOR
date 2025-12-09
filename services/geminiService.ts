import { ScanResponse } from "../types";

export const analyzeAnswerSheet = async (base64Image: string): Promise<ScanResponse> => {
  try {
    const response = await fetch('/api/scan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image: base64Image }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Scanning failed");
    }

    const rawResult = await response.json();
    
    // Transform the array based results back to the map format expected by the app
    const answers: Record<string, string> = {};
    if (rawResult.results && Array.isArray(rawResult.results)) {
        rawResult.results.forEach((item: any) => {
            if (item.questionNumber && item.option) {
                answers[item.questionNumber] = item.option;
            }
        });
    }

    const result: ScanResponse = {
        studentId: rawResult.studentId,
        studentName: rawResult.studentName,
        answers: answers
    };

    return result;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};