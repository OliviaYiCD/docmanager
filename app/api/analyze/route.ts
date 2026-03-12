import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const { pdfBase64 } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "API Key Missing" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Using the stable 2.5 model for high-accuracy extraction
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Extract every input field from this PDF to build a native React form.
      Return ONLY a JSON array of objects. Do not include markdown or text.
      
      Each object must follow this structure:
      {
        "id": "unique_snake_case_id",
        "label": "The field label",
        "type": "text" | "email" | "number" | "textarea" | "tel",
        "placeholder": "A helpful placeholder",
        "required": true
      }
    `;

    const result = await model.generateContent([
      { inlineData: { data: pdfBase64, mimeType: "application/pdf" } },
      prompt,
    ]);

    const response = await result.response;
    const text = response.text().replace(/```json|```/g, "").trim();
    
    // Parse the fields
    const fields = JSON.parse(text);

    return NextResponse.json({ fields });

  } catch (error: any) {
    console.error("AI Extraction Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}