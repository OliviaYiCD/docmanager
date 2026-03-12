'use client';
import { useState } from 'react';
import { CheckCircle2, Loader2, Layout, X, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ActionModal({ isOpen, onClose, fileName, file }: any) {
  const [steps, setSteps] = useState<{ msg: string, status: string }[]>([]);
  const [isBuilding, setIsBuilding] = useState(false);
  const router = useRouter();

  if (!isOpen) return null;

  const buildNativeForm = async () => {
    setIsBuilding(true);
    setSteps([{ msg: "🔍 Gemini is analyzing PDF fields...", status: 'loading' }]);

    try {
      // 1. Convert PDF to Base64 for the AI
      const base64 = await new Promise((res) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => res((reader.result as string).split(',')[1]);
      });

      // 2. Extract JSON Schema from Gemini
      const aiRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfBase64: base64 })
      }).then(r => r.json());

      if (!aiRes.fields || aiRes.error) {
        throw new Error(aiRes.error || "AI failed to extract fields.");
      }
      
      setSteps(prev => [
        ...prev.map(s => ({ ...s, status: 'done' })), 
        { msg: "💾 Saving Native Form to Database...", status: 'loading' }
      ]);

      // 3. Send the file AND the AI fields to your upload route
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fields', JSON.stringify(aiRes.fields)); // Pass the AI results here

      const saveRes = await fetch(`/api/upload?mode=native&filename=${encodeURIComponent(fileName)}`, {
        method: 'POST',
        body: formData
      }).then(r => r.json());

      if (saveRes.error) throw new Error(saveRes.error);

      setSteps(prev => [
        ...prev.map(s => ({ ...s, status: 'done' })), 
        { msg: "✨ Form Built Successfully!", status: 'done' }
      ]);

      // 4. Redirect to Library to see the result
      setTimeout(() => {
        router.push('/library');
        onClose();
      }, 1500);

    } catch (e: any) {
      console.error(e);
      setSteps(prev => [...prev, { msg: `❌ Error: ${e.message}`, status: 'error' }]);
    } finally {
      setIsBuilding(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-[100] p-4">
      <div className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl relative overflow-hidden">
        
        {/* Close Button */}
        {!isBuilding && (
          <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        )}

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
            <Zap className="text-white" size={32} />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">AI Form Engine</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">{fileName}</p>
        </div>
        
        {!isBuilding && steps.length === 0 ? (
          <div className="space-y-4">
            <button 
              onClick={buildNativeForm}
              className="w-full p-6 bg-slate-900 text-white rounded-[2rem] hover:bg-black transition-all flex items-center gap-4 group border-4 border-transparent hover:border-blue-500/20"
            >
              <div className="p-3 bg-slate-800 rounded-xl group-hover:scale-110 transition-transform">
                <Layout size={24} className="text-blue-400" />
              </div>
              <div className="text-left">
                <p className="font-bold text-lg leading-tight">Build Native Web Form</p>
                <p className="text-slate-400 text-xs">Convert PDF to an interactive React form</p>
              </div>
            </button>
            
            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest px-8 leading-relaxed">
              Powered by Gemini 2.5 Flash • No Third-Party Tools Required
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {steps.map((s, i) => (
              <div 
                key={i} 
                className={`flex items-center gap-4 p-4 rounded-2xl animate-in fade-in slide-in-from-bottom-2 duration-500 ${
                  s.status === 'error' ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-700'
                }`}
              >
                {s.status === 'loading' ? (
                  <Loader2 className="animate-spin text-blue-600" size={20} />
                ) : s.status === 'error' ? (
                  <X size={20} />
                ) : (
                  <CheckCircle2 className="text-emerald-500" size={20} />
                )}
                <span className="font-bold text-sm">{s.msg}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}