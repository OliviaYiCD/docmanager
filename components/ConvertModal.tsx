'use client';
import { useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface Step {
  msg: string;
  status: 'loading' | 'done' | 'error';
}

export default function ConvertModal({ pdfFile, onComplete }: { pdfFile: File, onComplete: (url: string) => void }) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [status, setStatus] = useState<'idle' | 'processing' | 'complete'>('idle');

  const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });

  const startConversion = async () => {
    if (!pdfFile) return;
    
    setStatus('processing');
    setSteps([{ msg: "🔍 AI is reading PDF structure...", status: 'loading' }]);

    try {
      // 1. Get Fields from Gemini
      const base64 = await toBase64(pdfFile);
      const analyzeRes = await fetch('/api/analyze', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfBase64: base64 }) 
      });
      const analyzeData = await analyzeRes.json();
      
      if (!analyzeData.fields) throw new Error("Could not detect fields");

      const fields = analyzeData.fields;
      setSteps(prev => [...prev.map(s => ({...s, status: 'done' as const})), { msg: `✅ Found ${fields.length} fields.`, status: 'done' }]);

      // 2. Create Blank Jotform Shell
      setSteps(prev => [...prev, { msg: "🏗️ Creating digital form shell...", status: 'loading' }]);
      const shellRes = await fetch('/api/create-shell', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: pdfFile.name.replace('.pdf', '') })
      });
      const shellData = await shellRes.json();
      
      // Note: Jotform API returns ID inside 'content' object
      const formId = shellData.content?.id || shellData.id;
      if (!formId) throw new Error("Failed to create form shell");

      setSteps(prev => {
        const next = [...prev];
        next[next.length - 1].status = 'done';
        return next;
      });

      // 3. BUILD FIELDS ONE BY ONE
      for (let i = 0; i < fields.length; i++) {
        const field = fields[i];
        setSteps(prev => [...prev, { msg: `🔨 Building: ${field.text}...`, status: 'loading' }]);
        
        const addRes = await fetch(`/api/add-field`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ formId, field: { ...field, order: i + 1 } })
        });

        if (!addRes.ok) console.warn(`Could not add field: ${field.text}`);

        setSteps(prev => {
          const next = [...prev];
          next[next.length - 1].status = 'done';
          return next;
        });
      }

      setStatus('complete');
      onComplete(`https://form.jotform.com/${formId}`);

    } catch (error: any) {
      console.error(error);
      setSteps(prev => [...prev, { msg: `❌ Error: ${error.message}`, status: 'error' }]);
      setStatus('idle');
    }
  };

  return (
    <div className="p-8 bg-white rounded-[2rem] shadow-2xl border border-slate-100 max-w-md w-full">
      <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-2">
        Digital Transformer
      </h3>

      <div className="space-y-3 mb-8 max-h-[300px] overflow-y-auto pr-2">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 animate-in fade-in slide-in-from-left-2">
            {step.status === 'loading' && <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />}
            {step.status === 'done' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            {step.status === 'error' && <AlertCircle className="w-4 h-4 text-red-500" />}
            <span className={`text-sm font-bold ${step.status === 'loading' ? "text-slate-900" : "text-slate-400"}`}>
              {step.msg}
            </span>
          </div>
        ))}
      </div>

      {status === 'idle' && (
        <button 
          onClick={startConversion} 
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black transition-all shadow-lg shadow-blue-200"
        >
          START DEEP CONVERSION
        </button>
      )}

      {status === 'complete' && (
        <div className="text-center p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
          <p className="text-emerald-700 font-bold text-sm">✨ Transformation Complete!</p>
        </div>
      )}
    </div>
  );
}