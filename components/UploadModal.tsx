'use client';
import { useState } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function UploadModal({ file, onComplete }: any) {
  const [steps, setSteps] = useState<{msg: string, status: 'loading' | 'done'}[]>([]);
  const [isBuilding, setIsBuilding] = useState(false);

  const startBuild = async () => {
    setIsBuilding(true);
    setSteps([{ msg: "🔍 Gemini is identifying fields...", status: 'loading' }]);

    try {
      // 1. Analyze
      const base64 = await new Promise(r => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => r((reader.result as string).split(',')[1]);
      });

      const { fields } = await fetch('/api/analyze', {
        method: 'POST',
        body: JSON.stringify({ pdfBase64: base64 })
      }).then(res => res.json());

      // 2. Shell
      setSteps(prev => [...prev.map(s => ({...s, status: 'done' as const})), { msg: "🏗️ Creating Shell...", status: 'loading' }]);
      const shell = await fetch('/api/jotform', {
        method: 'POST',
        body: JSON.stringify({ action: 'create-shell', title: file.name })
      }).then(res => res.json());
      const formId = shell.content.id;

      // 3. Build (Progress Loop)
      for (const field of fields) {
        setSteps(prev => [...prev, { msg: `🔨 Building: ${field.text}`, status: 'loading' }]);
        
        await fetch('/api/jotform', {
          method: 'POST',
          body: JSON.stringify({ action: 'add-field', formId, field })
        });

        setSteps(prev => {
          const updated = [...prev];
          updated[updated.length - 1].status = 'done';
          return updated;
        });
      }

      setSteps(prev => [...prev, { msg: "✨ Done!", status: 'done' }]);
      onComplete(`https://form.jotform.com/${formId}`);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 bg-white rounded-3xl border shadow-xl">
      <div className="space-y-3 mb-6">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-sm font-bold">
            {s.status === 'loading' ? <Loader2 size={14} className="animate-spin text-blue-500" /> : <CheckCircle2 size={14} className="text-emerald-500" />}
            <span className={s.status === 'loading' ? "text-black" : "text-gray-400"}>{s.msg}</span>
          </div>
        ))}
      </div>
      {!isBuilding && <button onClick={startBuild} className="w-full bg-black text-white py-3 rounded-xl font-bold">Start Digital Build</button>}
    </div>
  );
}