import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { collection, onSnapshot, query, where, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Monitor, Plus, Trash2, ExternalLink, Settings, Layout, CheckCircle, XCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generatePairCode, cn } from '../lib/utils';

export default function Screens() {
  const { user } = useAuth();
  const [screens, setScreens] = useState<any[]>([]);
  const [content, setContent] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newScreenName, setNewScreenName] = useState('');

  useEffect(() => {
    if (!user) return;
    const qScreens = query(collection(db, 'screens'), where('ownerId', '==', user.uid));
    const unsubScreens = onSnapshot(qScreens, (snapshot) => {
      setScreens(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qContent = query(collection(db, 'content'), where('ownerId', '==', user.uid));
    const unsubContent = onSnapshot(qContent, (snapshot) => {
      setContent(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubScreens();
      unsubContent();
    };
  }, [user]);

  const setScreenContent = async (screenId: string, contentId: string) => {
    try {
      await updateDoc(doc(db, 'screens', screenId), {
        currentContentId: contentId
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddScreen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScreenName || !user) return;
    
    try {
      await addDoc(collection(db, 'screens'), {
        name: newScreenName,
        ownerId: user.uid,
        status: 'idle',
        orientation: 'landscape',
        pairCode: generatePairCode(),
        createdAt: serverTimestamp()
      });
      setNewScreenName('');
      setIsAdding(false);
    } catch (error) {
      console.error(error);
    }
  };

  const deleteScreen = async (id: string) => {
    if (confirm('Delete this screen?')) {
      await deleteDoc(doc(db, 'screens', id));
    }
  }

  return (
    <DashboardLayout>
      <header className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/10 pb-8 mb-12 gap-8">
        <div>
          <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">
            Screen <span className="text-primary italic">Manager</span>
          </h1>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-4 italic">Deploy and monitor network nodes.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-8 py-4 bg-primary text-black font-black uppercase text-xs tracking-widest hover:scale-105 transition-all shadow-xl"
        >
          Add New Node
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {screens.map((screen) => (
            <motion.div
              key={screen.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-dark-card border-l-4 border-primary p-8 relative group transition-all"
            >
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => deleteScreen(screen.id)} className="p-2 text-white/20 hover:text-danger transition-colors">
                    <Trash2 size={16} />
                </button>
              </div>

              <div className="flex items-center gap-2 mb-6">
                <p className="text-[10px] font-mono text-primary uppercase italic tracking-widest">
                    NODE // {screen.pairCode}
                </p>
                <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", screen.status === 'online' ? "bg-accent" : "bg-white/20")}></div>
              </div>

              <h3 className="text-3xl font-black italic uppercase italic tracking-tighter mb-4 truncate">{screen.name}</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-3 bg-black/40 border border-white/5">
                    <p className="text-[8px] font-bold opacity-30 uppercase tracking-widest mb-1">State</p>
                    <p className={cn("text-[10px] font-black uppercase italic tracking-tighter", screen.status === 'online' ? "text-accent" : "text-white/40")}>
                        {screen.status}
                    </p>
                </div>
                <div className="p-3 bg-black/40 border border-white/5">
                    <p className="text-[8px] font-bold opacity-30 uppercase tracking-widest mb-1">Format</p>
                    <p className="text-[10px] font-black text-white uppercase italic tracking-tighter italic">
                        {screen.orientation}
                    </p>
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-white/10">
                <div>
                   <label className="block text-[10px] font-bold opacity-30 italic uppercase tracking-widest mb-2 px-1">Active Content</label>
                   <select 
                      className="w-full bg-dark-bg border border-white/10 px-4 py-3 text-[10px] font-bold uppercase tracking-widest focus:outline-none focus:border-primary transition-all text-white appearance-none"
                      value={screen.currentContentId || ''}
                      onChange={(e) => setScreenContent(screen.id, e.target.value)}
                   >
                      <option value="">SYNC_PENDING</option>
                      {content.map(c => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                   </select>
                </div>
                <a 
                    href={`/player/${screen.id}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-4 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                >
                    View Remote Stream <ExternalLink size={12} />
                </a>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-black/90 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-dark-surface border border-white/10 p-12 shadow-[0px_0px_100px_rgba(204,255,0,0.1)] relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
            <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-2">Deploy <span className="text-primary italic">Node</span></h2>
            <p className="text-[10px] font-bold opacity-30 italic uppercase tracking-[0.3em] mb-10">Provision cryptographic signage ID.</p>
            <form onSubmit={handleAddScreen}>
              <div className="space-y-8">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder=" "
                    className="peer w-full bg-transparent border-b-2 border-white/10 py-3 text-2xl font-black uppercase italic tracking-tighter focus:outline-none focus:border-primary transition-all placeholder-transparent"
                    value={newScreenName}
                    onChange={(e) => setNewScreenName(e.target.value)}
                    required
                    id="screen-name"
                  />
                  <label htmlFor="screen-name" className="absolute left-0 -top-4 text-[10px] font-bold opacity-30 uppercase tracking-widest peer-placeholder-shown:text-xl peer-placeholder-shown:top-3 peer-placeholder-shown:opacity-10 transition-all pointer-events-none">NODE_NAME</label>
                </div>
                <div className="flex gap-4 pt-6">
                  <button 
                    type="button" 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-4 border border-white/10 font-black uppercase text-[10px] tracking-widest hover:bg-white/5 transition-all"
                  >
                    Abort
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-primary text-black font-black uppercase text-[10px] tracking-widest hover:scale-105 transition-all"
                  >
                    Execute
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </DashboardLayout>
  );
}
