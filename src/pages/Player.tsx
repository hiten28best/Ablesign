import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Monitor, WifiOff, Loader2 } from 'lucide-react';

export default function Player() {
  const { screenId } = useParams();
  const [screen, setScreen] = useState<any>(null);
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!screenId) return;

    const unsubscribe = onSnapshot(doc(db, 'screens', screenId), async (snapshot) => {
      if (!snapshot.exists()) {
        setError('Screen not found');
        setLoading(false);
        return;
      }

      const screenData = snapshot.data();
      setScreen(screenData);

      // Fetch sample content if none assigned, or watch currentContentId
      // For this MVP, we'll just show a "Ready" state or the latest content assigned to this screen
      // In a real app, we'd have a 'schedules' collection to determine what to play now
      if (screenData.currentContentId) {
        const contentSnap = await getDoc(doc(db, 'content', screenData.currentContentId));
        if (contentSnap.exists()) {
          setContent(contentSnap.data());
        }
      } else {
        // Fallback: show the pair code or generic welcome
        setContent(null);
      }
      
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError('Connection failed');
      setLoading(false);
    });

    return unsubscribe;
  }, [screenId]);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#1A1A1A] flex flex-col items-center justify-center text-white font-bold">
        <Loader2 className="animate-spin mb-4 text-[#E6FF00]" size={48} />
        <p className="tracking-widest uppercase text-xs opacity-50">Initializing SV-PLAYER v1.0</p>
      </div>
    );
  }

  if (error || !screen) {
    return (
      <div className="h-screen w-screen bg-red-600 flex flex-col items-center justify-center text-white p-8 text-center">
        <WifiOff size={80} className="mb-8" />
        <h1 className="text-6xl font-black mb-4 uppercase tracking-tighter">CONNECTION LOST</h1>
        <p className="text-xl font-bold opacity-80 uppercase max-w-md">{error || 'DEVICE REGISTRATION FAILED'}</p>
      </div>
    );
  }

  return (
    <div className={screen.orientation === 'portrait' ? 'h-screen w-screen rotate-90 origin-center' : 'h-screen w-screen overflow-hidden bg-black'}>
      <AnimatePresence mode="wait">
        {content ? (
          <motion.div
            key={content.id || 'content'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full flex items-center justify-center relative overflow-hidden"
          >
            {content.type === 'image' ? (
              <img src={content.url} className="w-full h-full object-cover" alt="" />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-20 text-center text-white bg-black">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(204,255,0,0.1),transparent)]"></div>
                    <div className="absolute top-12 left-12 w-24 h-24 border-t-2 border-l-2 border-primary/40" />
                    <div className="absolute top-12 right-12 w-24 h-24 border-t-2 border-r-2 border-primary/40" />
                    <div className="absolute bottom-12 left-12 w-24 h-24 border-b-2 border-l-2 border-primary/40" />
                    <div className="absolute bottom-12 right-12 w-24 h-24 border-b-2 border-r-2 border-primary/40" />
                    
                    <motion.h1 
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="text-8xl md:text-[12vw] font-black leading-[0.8] tracking-tighter uppercase italic italic mb-10 relative z-10"
                    >
                        {content.headline}
                    </motion.h1>
                    <motion.p 
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-4xl md:text-[4vw] font-bold opacity-40 uppercase italic italic tracking-tighter relative z-10"
                    >
                        {content.body}
                    </motion.p>
                </div>
            )}
            
            {/* Player Info Overlay (Bottom) */}
            <div className="absolute bottom-10 left-10 right-10 flex items-end justify-between pointer-events-none opacity-20">
                <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-mono tracking-widest text-primary uppercase italic">Node Broadcast Active</p>
                    <p className="text-[10px] font-mono tracking-widest uppercase italic">{screen.name}</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-mono tracking-widest uppercase italic italic">{new Date().toLocaleTimeString()}</p>
                </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full w-full bg-primary flex flex-col items-center justify-center p-12 text-black"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <Monitor size={120} className="mb-12 relative z-10" />
            <h1 className="text-8xl font-black tracking-tighter uppercase italic mb-2 relative z-10 italic leading-none">{screen.name}</h1>
            <p className="text-2xl font-bold opacity-40 uppercase italic mb-20 tracking-[0.3em] relative z-10">Waiting for Data Signal</p>
            
            <div className="relative group">
                <div className="absolute -inset-4 bg-black/5 blur-xl group-hover:bg-black/10 transition-all"></div>
                <div className="relative p-12 bg-white border-2 border-black flex flex-col items-center shadow-2xl">
                    <p className="text-[10px] font-black opacity-20 mb-4 uppercase tracking-[0.4em] italic">Pairing Protocol</p>
                    <div className="text-9xl font-black font-mono tracking-tight leading-none italic">{screen.pairCode}</div>
                </div>
            </div>
            
            <div className="fixed bottom-12 flex items-center gap-6 text-[10px] font-black opacity-20 uppercase tracking-[0.5em] italic">
                <span>AbleSign v2</span>
                <div className="w-20 h-[1px] bg-black" />
                <span>Node: {screenId?.substring(0,8)}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
