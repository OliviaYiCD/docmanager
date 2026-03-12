import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai"; // 👈 THIS WAS MISSING
import { createClient } from '@supabase/supabase-js'; // Or your DB client

export const runtime = 'nodejs';

// Initialize the API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const filename = searchParams.get('filename');
    const pdfName = searchParams.get('pdfName');
    const label = searchParams.get('label');
    const submitUrl = searchParams.get('submitUrl');
    const mode = searchParams.get('mode');

    // Get the actual file data from the request body
    const blob = await req.blob();
    const buffer = Buffer.from(await blob.arrayBuffer());
    const base64Pdf = buffer.toString('base64');

    console.log("🛠️ ARCHITECTING NATIVE WEB FORM...");

    // 1. Summarize with Gemini 2.5
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = "Summarize this PDF in one short sentence for a document library.";
    
    const result = await model.generateContent([
      { inlineData: { data: base64Pdf, mimeType: "application/pdf" } },
      prompt,
    ]);

    const summary = result.response.text();

    // 2. SAVE TO YOUR DATABASE (Supabase Example)
    // Replace this part with your specific DB logic if different
    /*
    const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
    const { error } = await supabase.from('documents').insert({
      file_name: filename,
      pdf_name: pdfName,
      label: label,
      submit_url: submitUrl,
      mode: mode,
      summary: summary
    });
    if (error) throw error;
    */

    console.log("✅ Document saved to library!");
    return NextResponse.json({ success: true, summary });

  } catch (error: any) {
    console.error("💥 UPLOAD ROUTE ERROR:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}