import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { formId, field } = await req.json();
    const apiKey = process.env.JOTFORM_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Missing Jotform API Key" }, { status: 500 });
    }

    // Jotform requires URLSearchParams for the body
    const formData = new URLSearchParams();
    
    // Core question properties
    formData.append('question[type]', field.type);
    formData.append('question[text]', field.text);
    formData.append('question[order]', field.order || "1");

    // Optional: If you want to make it look cleaner (Digital Form style)
    if (field.type === 'control_textbox') {
      formData.append('question[size]', '20');
    }

    const response = await fetch(`https://api.jotform.com/form/${formId}/questions?apiKey=${apiKey}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded' 
      },
      body: formData.toString()
    });

    const result = await response.json();

    if (result.responseCode !== 200) {
      console.error("Jotform Error:", result.message);
      return NextResponse.json({ error: result.message }, { status: result.responseCode });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Add Field Route Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}