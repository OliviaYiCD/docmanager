import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hbbhhqvgtgugbwhldznm.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_cHiEKAORTDO3rAcpc_Ge3g_zjUWj0gr';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    const formatted = (data || []).map((doc: any) => ({
      id: doc.id,
      pdfName: doc.pdf_name,
      fileName: doc.file_name,
      label: doc.label,
      url: doc.url,
      created_at: doc.created_at // <--- MAKE SURE THIS IS HERE
    }));

    return NextResponse.json(formatted);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}