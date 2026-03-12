import { createClient } from '@supabase/supabase-js';
import { notFound } from 'next/navigation';
import DynamicForm from '@/components/DynamicForm';

interface DocumentRow {
  id: string;
  pdf_name: string;
  fields: any[]; 
}

export default async function FormPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  // Use your specific env variable names
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data, error } = await supabase
    .from('documents')
    .select('id, pdf_name, fields')
    .eq('id', id)
    .single();

  const form = data as DocumentRow;

  if (error || !form) {
    return notFound();
  }

  const safeFields = form.fields || [];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            {form.pdf_name}
          </h1>
          <p className="text-slate-500 font-bold mt-2 uppercase text-xs tracking-widest italic">
            AI-Engineered Native Form
          </p>
        </header>

        {safeFields.length > 0 ? (
          <DynamicForm fields={safeFields} formId={id} title={form.pdf_name} />
        ) : (
          <div className="bg-white p-12 rounded-[2.5rem] border-2 border-dashed border-slate-200 text-center">
            <p className="text-slate-400 font-medium">This document has not been digitized yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}