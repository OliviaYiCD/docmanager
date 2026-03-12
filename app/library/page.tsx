'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { 
  FileText, Database, AlertCircle, Edit3, Eye, Trash2, Loader2 
} from 'lucide-react';

export default function LibraryPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  // Use useEffect because we're using 'use client' for the delete interaction
  const fetchDocs = async () => {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) setError(error.message);
    else setDocuments(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);

    if (error) {
      alert("Error deleting form: " + error.message);
      setDeletingId(null);
    } else {
      // Smoothly update the UI
      setDocuments(prev => prev.filter(doc => doc.id !== id));
      setDeletingId(null);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Library</h1>
            <p className="text-slate-500 font-medium mt-2">Manage and build your AI native forms.</p>
          </div>
          <Link 
            href="/" 
            className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            + NEW UPLOAD
          </Link>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {documents.map((doc) => (
            <div key={doc.id} className="group bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden">
              
              {/* Delete Button (Top Right) */}
              <button 
                onClick={() => {
                  if(confirm("Are you sure you want to delete this form?")) handleDelete(doc.id)
                }}
                disabled={deletingId === doc.id}
                className="absolute top-6 right-6 p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                {deletingId === doc.id ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
              </button>

              <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-slate-50 text-slate-900 rounded-2xl group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  <FileText size={28} />
                </div>
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-2 truncate pr-8">
                {doc.pdf_name || 'Untitled Document'}
              </h3>
              
              <p className="text-slate-500 text-sm font-medium line-clamp-2 mb-8 h-10">
                {doc.summary || "Open the builder to manually add fields or view the live form."}
              </p>

              <div className="flex flex-col gap-3">
                <Link 
                  href={`/forms/${doc.id}`}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-black transition-all"
                >
                  <Eye size={18} /> VIEW LIVE
                </Link>
                
                <Link 
                  href={`/builder/${doc.id}`}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-white border-2 border-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-50 hover:border-slate-200 transition-all"
                >
                  <Edit3 size={18} /> EDIT BUILDER
                </Link>

                <div className="mt-2 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-300">
                  <Database size={12} /> {doc.fields?.length || 0} FIELDS CONFIGURED
                </div>
              </div>
            </div>
          ))}

          {documents.length === 0 && (
            <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border-4 border-dashed border-slate-100">
              <h2 className="text-2xl font-bold text-slate-900 opacity-20">Your library is empty</h2>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}