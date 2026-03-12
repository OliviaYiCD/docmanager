'use client';
import { useEffect, useState, use as useReact } from 'react';
import Link from 'next/link';
import { ChevronLeft, Zap, FileText, Send } from 'lucide-react';

export default function ViewDocument({ params }: { params: Promise<{ id: string }> }) {
  // Fix for Next.js 15 async params
  const resolvedParams = useReact(params);
  const id = resolvedParams.id;

  const [doc, setDoc] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getDoc() {
      try {
        const res = await fetch('/api/list');
        const data = await res.json();
        const found = data.find((p: any) => String(p.id) === id);
        console.log("Full Data from Supabase:", found); // Check your console for this!
        setDoc(found);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (id) getDoc();
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center font-black text-[#cc3369]">LOADING...</div>;
  if (!doc) return <div className="p-20 text-center font-black">DOCUMENT NOT FOUND (ID: {id})</div>;

  // --- THE NAME FIX ---
  // We check file_name (snake_case), pdf_name, then pdfName
  const finalTitle = doc.file_name || doc.pdf_name || doc.pdfName || doc.pdfname || "Unnamed Document";
  const targetUrl = doc.submit_url || doc.submiturl || "";

  return (
    <div className="flex flex-col h-screen bg-[#F1F5F9] font-sans">
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-30">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
            <ChevronLeft size={24} />
          </Link>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight uppercase">
              {finalTitle}
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
               {doc.label || 'General'}
            </p>
          </div>
        </div>

        <div className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border ${
          doc.mode === 'digital' ? 'bg-pink-50 text-[#cc3369] border-[#cc3369]/20' : 'bg-white text-slate-500 border-slate-200'
        }`}>
          {doc.mode === 'digital' ? 'Digital Form ⚡' : 'PDF Archive'}
        </div>
      </header>

      {/* MAIN VIEWPORT - This is the part that handles the 1280px max-width */}
      <main className="flex-1 overflow-hidden flex flex-col items-center p-4 lg:p-10">
        
        {/* CONTAINER: MAX WIDTH 1280 */}
        <div className="w-full max-w-[1280px] h-full flex flex-col">
          
          <div className="flex-1 bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-300 relative">
            <iframe
              src={doc.mode === 'digital' ? targetUrl : doc.url}
              className="w-full h-full border-none"
              title="Viewer"
            />

            {/* SUBMIT BUTTON */}
            {doc.mode !== 'digital' && targetUrl && (
              <div className="absolute bottom-10 right-10">
                <button className="flex items-center gap-3 px-10 py-5 bg-[#cc3369] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-[#cc3369]/40 hover:scale-105 transition-all">
                  <Send size={16} /> Submit to Target
                </button>
              </div>
            )}
          </div>

          {/* FOOTER INSIDE 1280 CONTAINER */}
          <div className="mt-4 flex justify-between items-center px-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
            <span>REF: {doc.id}</span>
            <span>Target: {targetUrl || 'None'}</span>
          </div>
        </div>

      </main>
    </div>
  );
}