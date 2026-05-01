import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { collection, onSnapshot, query, where, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Image as ImageIcon, Plus, Trash2, Sparkles, Wand2, Type, Loader2, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateSignageContent } from '../services/geminiService';
import { cn } from '../lib/utils';

export default function Content() {
  const { user } = useAuth();
  const [content, setContent] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prompt, setPrompt] = useState('');
  
  const [newContent, setNewContent] = useState({
    title: '',
    type: 'text',
    headline: '',
    body: '',
    url: ''
  });

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'content'), where('ownerId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setContent(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [user]);

  const handleAddContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.title || !user) return;
    
    try {
      await addDoc(collection(db, 'content'), {
        ...newContent,
        ownerId: user.uid,
        createdAt: serverTimestamp()
      });
      setNewContent({ title: '', type: 'text', headline: '', body: '', url: '' });
      setIsCreating(false);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAIGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    try {
      const result = await generateSignageContent(prompt);
      setNewContent(prev => ({
        ...prev,
        headline: result.headline,
        body: result.body,
        title: result.headline.substring(0, 20)
      }));
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  }

  const deleteContent = async (id: string) => {
    if (confirm('Delete this asset?')) {
      await deleteDoc(doc(db, 'content', id));
    }
  }

  return (
    <DashboardLayout>
      <header className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/10 pb-8 mb-12 gap-8">
        <div>
          <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">
            Content <span className="text-primary italic">Lab</span>
          </h1>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-4 italic">Architect and curate signage assets.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="px-8 py-4 bg-primary text-black font-black uppercase text-xs tracking-widest hover:scale-105 transition-all shadow-xl"
        >
          Create New Asset
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {content.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="group bg-dark-card border border-white/5 relative flex flex-col"
            >
              <div className="aspect-video bg-black relative flex items-center justify-center p-8 text-center overflow-hidden">
                {item.type === 'image' ? (
                    <img src={item.url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                ) : (
                    <div className="relative z-10 w-full">
                        <h4 className="text-3xl font-black italic italic leading-[0.85] tracking-tighter uppercase mb-2 line-clamp-3">{item.headline || item.title}</h4>
                        <p className="text-[9px] font-bold opacity-40 uppercase tracking-widest line-clamp-1">{item.body}</p>
                    </div>
                )}
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => deleteContent(item.id)} className="w-8 h-8 bg-black/60 hover:bg-danger text-white rounded-sm flex items-center justify-center backdrop-blur-sm transition-colors">
                        <Trash2 size={12} />
                    </button>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-[8px] font-mono uppercase tracking-widest text-primary italic">
                        TYPE // {item.type}
                    </span>
                </div>
                <h3 className="text-xl font-black italic tracking-tighter uppercase truncate">{item.title}</h3>
                <p className="text-[9px] font-bold opacity-20 mt-2 uppercase tracking-[0.3em] font-mono italic">
                    REF_{item.id?.substring(0,8).toUpperCase()}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {isCreating && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-black/90 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-4xl bg-dark-surface border border-white/10 p-12 shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-12">
                <div>
                    <h2 className="text-4xl font-black italic italic uppercase tracking-tighter">Forge <span className="text-primary italic">Asset</span></h2>
                    <p className="text-[10px] font-bold opacity-30 italic uppercase tracking-[0.3em] mt-2">Initialize content sequence.</p>
                </div>
                <button onClick={() => setIsCreating(false)} className="text-white/20 hover:text-white transition-colors">
                    <X size={32} />
                </button>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
                {/* AI Input */}
                <div className="space-y-6">
                    <div className="flex items-center gap-2 text-primary">
                        <Sparkles size={20} />
                        <h3 className="font-black italic uppercase tracking-tighter text-xl">AI Engine</h3>
                    </div>
                    <div className="p-8 bg-black border border-white/5 relative">
                        <textarea 
                            placeholder="WHAT ARE WE BROADCASTING?"
                            className="w-full h-40 bg-transparent border-none text-2xl font-black uppercase italic italic tracking-tighter text-white placeholder:opacity-10 focus:outline-none resize-none"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                        <div className="absolute bottom-4 right-4 animate-pulse">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                        </div>
                    </div>
                    <button 
                        onClick={handleAIGenerate}
                        disabled={isGenerating}
                        className="w-full py-5 bg-white text-black font-black uppercase text-[10px] tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-primary transition-colors disabled:opacity-20"
                    >
                        {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                        {isGenerating ? 'PROCESSING_SIGNAL' : 'EXECUTE_GENERATION'}
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleAddContent} className="space-y-8">
                    <div className="space-y-6">
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder=" "
                                className="peer w-full bg-transparent border-b-2 border-white/10 py-2 text-xl font-black uppercase italic tracking-tighter focus:outline-none focus:border-primary transition-all placeholder-transparent"
                                value={newContent.title}
                                onChange={(e) => setNewContent({...newContent, title: e.target.value})}
                                required
                                id="asset-title"
                            />
                            <label htmlFor="asset-title" className="absolute left-0 -top-4 text-[9px] font-bold opacity-30 uppercase tracking-widest peer-placeholder-shown:text-lg peer-placeholder-shown:top-2 peer-placeholder-shown:opacity-10 transition-all pointer-events-none">TITLE</label>
                        </div>

                        <div className="flex border border-white/5 p-1 bg-black/40">
                            {['text', 'image'].map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setNewContent({...newContent, type})}
                                    className={cn(
                                        "flex-1 py-3 font-black uppercase text-[9px] tracking-[0.3em] italic transition-all",
                                        newContent.type === type ? "bg-primary text-black" : "text-white/20 hover:text-white"
                                    )}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>

                        {newContent.type === 'text' ? (
                            <div className="space-y-6">
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        placeholder=" "
                                        className="peer w-full bg-transparent border-b-2 border-white/10 py-2 text-xl font-black uppercase italic tracking-tighter focus:outline-none focus:border-primary transition-all placeholder-transparent"
                                        value={newContent.headline}
                                        onChange={(e) => setNewContent({...newContent, headline: e.target.value})}
                                        required
                                        id="asset-headline"
                                    />
                                    <label htmlFor="asset-headline" className="absolute left-0 -top-4 text-[9px] font-bold opacity-30 uppercase tracking-widest peer-placeholder-shown:text-lg peer-placeholder-shown:top-2 peer-placeholder-shown:opacity-10 transition-all pointer-events-none">HEADLINE</label>
                                </div>
                                <div className="relative">
                                    <textarea 
                                        placeholder=" "
                                        className="peer w-full h-24 bg-transparent border-b-2 border-white/10 py-2 text-xs font-bold uppercase tracking-widest focus:outline-none focus:border-primary transition-all placeholder-transparent resize-none"
                                        value={newContent.body}
                                        onChange={(e) => setNewContent({...newContent, body: e.target.value})}
                                        id="asset-body"
                                    />
                                    <label htmlFor="asset-body" className="absolute left-0 -top-4 text-[9px] font-bold opacity-30 uppercase tracking-widest peer-placeholder-shown:text-xs peer-placeholder-shown:top-2 peer-placeholder-shown:opacity-10 transition-all pointer-events-none">BODY_TEXT</label>
                                </div>
                            </div>
                        ) : (
                            <div className="relative">
                                <input 
                                    type="url" 
                                    placeholder=" "
                                    className="peer w-full bg-transparent border-b-2 border-white/10 py-2 text-xs font-mono focus:outline-none focus:border-primary transition-all placeholder-transparent"
                                    value={newContent.url}
                                    onChange={(e) => setNewContent({...newContent, url: e.target.value})}
                                    required
                                    id="asset-url"
                                />
                                <label htmlFor="asset-url" className="absolute left-0 -top-4 text-[9px] font-bold opacity-30 uppercase tracking-widest peer-placeholder-shown:text-xs peer-placeholder-shown:top-2 peer-placeholder-shown:opacity-10 transition-all pointer-events-none">IMG_ENDPOINT</label>
                            </div>
                        )}
                    </div>
                    <button 
                        type="submit"
                        className="w-full py-5 bg-primary text-black font-black uppercase tracking-widest italic text-sm hover:scale-105 transition-transform mt-8"
                    >
                        Save Asset Instance
                    </button>
                </form>
            </div>
          </motion.div>
        </div>
      )}
    </DashboardLayout>
  );
}
