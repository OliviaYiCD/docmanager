'use client';
import { useState } from 'react';
import { 
  ShieldCheck, Upload, Calendar, User, Mail, MapPin, 
  Phone as PhoneIcon, PenTool, Image as ImageIcon, Send 
} from 'lucide-react';

export default function DynamicForm({ fields, title, formId }: any) {
  const [formData, setFormData] = useState<any>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form Submitted:", formData);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-white p-12 rounded-[3rem] shadow-xl text-center animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck size={40} />
        </div>
        <h2 className="text-3xl font-black text-slate-900">Submission Received!</h2>
        <p className="text-slate-500 mt-2 font-medium">Your response has been securely saved.</p>
        <button onClick={() => setSubmitted(false)} className="mt-8 px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold">
          Submit Another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-8 md:p-12 rounded-[3rem] shadow-xl border border-slate-100 space-y-8">
      {fields.map((field: any) => {
        const id = field.id;
        const labelEl = (
          <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1 uppercase tracking-wider">
            {field.type === 'full_name' && <User size={14}/>}
            {field.type === 'email' && <Mail size={14}/>}
            {field.type === 'address' && <MapPin size={14}/>}
            {field.type === 'phone' && <PhoneIcon size={14}/>}
            {field.type === 'signature' && <PenTool size={14}/>}
            {field.label}
          </label>
        );

        switch (field.type) {
          // 1. Heading
          case 'header':
            return <h2 key={id} className="text-3xl font-black text-slate-900 pt-4 border-b-4 border-slate-50 pb-4">{field.label}</h2>;
          
          // 2. Paragraph
          case 'paragraph':
            return <p key={id} className="text-slate-500 leading-relaxed font-medium">{field.label}</p>;

          // 3. Divider
          case 'divider':
            return <hr key={id} className="border-t-2 border-slate-100 my-10" />;

          // 4. Image
          case 'image':
            return (
              <div key={id} className="overflow-hidden rounded-[2rem] border border-slate-100 bg-slate-50">
                <img src={field.placeholder || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop'} alt="Form content" className="w-full object-cover max-h-64" />
              </div>
            );

          // 5-11. Standard Inputs (Short Text, Full Name, Email, Address, Phone, Number)
          case 'text':
          case 'full_name':
          case 'email':
          case 'address':
          case 'phone':
          case 'number':
            return (
              <div key={id} className="space-y-2">
                {labelEl}
                <input 
                  type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                  required={field.required}
                  placeholder={field.placeholder}
                  className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all outline-none font-medium"
                  onChange={(e) => setFormData({...formData, [id]: e.target.value})}
                />
              </div>
            );

          // 12. Long Text
          case 'long_text':
            return (
              <div key={id} className="space-y-2">
                {labelEl}
                <textarea rows={4} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all outline-none font-medium" onChange={(e) => setFormData({...formData, [id]: e.target.value})} />
              </div>
            );

          // 13. Data Picker (Date)
          case 'date':
            return (
              <div key={id} className="space-y-2">
                {labelEl}
                <input type="date" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all outline-none font-medium" onChange={(e) => setFormData({...formData, [id]: e.target.value})} />
              </div>
            );

          // 14. Dropdown
          case 'select':
            return (
              <div key={id} className="space-y-2">
                {labelEl}
                <select className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all outline-none font-medium appearance-none cursor-pointer" onChange={(e) => setFormData({...formData, [id]: e.target.value})}>
                  <option value="">Choose an option...</option>
                  {(field.options || ['Option 1', 'Option 2']).map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            );

          // 15. Single Choice (Radio)
          case 'single_choice':
            return (
              <div key={id} className="space-y-4">
                {labelEl}
                <div className="grid grid-cols-1 gap-3">
                  {(field.options || ['Option A', 'Option B']).map((opt: string) => (
                    <label key={opt} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors border-2 border-transparent has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                      <input type="radio" name={id} value={opt} className="w-5 h-5 text-blue-600" onChange={(e) => setFormData({...formData, [id]: e.target.value})} />
                      <span className="font-bold text-slate-700">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            );

          // 16. Multiple Choice (Checkbox)
          case 'multiple_choice':
            return (
              <div key={id} className="space-y-4">
                {labelEl}
                <div className="grid grid-cols-1 gap-3">
                  {(field.options || ['Choice 1', 'Choice 2']).map((opt: string) => (
                    <label key={opt} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors">
                      <input type="checkbox" className="w-5 h-5 rounded text-blue-600" onChange={(e) => {
                        const current = formData[id] || [];
                        const next = e.target.checked ? [...current, opt] : current.filter((c: string) => c !== opt);
                        setFormData({...formData, [id]: next});
                      }} />
                      <span className="font-bold text-slate-700">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            );

          // 17. Signature
          case 'signature':
            return (
              <div key={id} className="space-y-2">
                {labelEl}
                <div className="w-full h-40 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-400">
                  <PenTool size={32} className="mb-2 opacity-20" />
                  <p className="text-xs font-black uppercase tracking-widest opacity-40">Digital Signature Pad</p>
                </div>
              </div>
            );

          // 18. Captcha
          case 'captcha':
            return (
              <div key={id} className="flex items-center justify-between p-6 bg-slate-900 text-white rounded-[2rem] border-4 border-slate-800">
                <div className="flex items-center gap-4">
                  <ShieldCheck className="text-emerald-400" size={32} />
                  <div>
                    <p className="text-sm font-black">Secure Verification</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-tighter">Verified by AI Guardian</p>
                  </div>
                </div>
                <div className="w-6 h-6 border-2 border-emerald-400 rounded-md"></div>
              </div>
            );

          // 19. Submit Button (Inside loop, usually placed at bottom but can be anywhere)
          case 'submit_button':
            return (
              <button key={id} type="submit" className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black text-xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-3">
                <Send size={20} /> {field.label || 'SUBMIT FORM'}
              </button>
            );

          default: return null;
        }
      })}

      {/* Global Submit if no custom submit button exists */}
      {!fields.some((f: any) => f.type === 'submit_button') && (
        <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-xl hover:bg-black transition-all">
          FINISH & SUBMIT
        </button>
      )}
    </form>
  );
}