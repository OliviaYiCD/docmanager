import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { action, title, formId, field } = await req.json();
  const apiKey = process.env.JOTFORM_API_KEY;

  if (action === 'create-shell') {
    const res = await fetch(`https://api.jotform.com/form?apiKey=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'form[title]': title })
    });
    return NextResponse.json(await res.json());
  }

  if (action === 'add-field') {
    const res = await fetch(`https://api.jotform.com/form/${formId}/questions?apiKey=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        'question[type]': field.type,
        'question[text]': field.text,
      })
    });
    return NextResponse.json(await res.json());
  }
  
  return NextResponse.json({ error: "Invalid Action" }, { status: 400 });
}