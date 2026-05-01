import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Monitor, Image as ImageIcon, Activity, Star, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ screens: 0, content: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      
      const [screensSnap, contentSnap] = await Promise.all([
        getDocs(query(collection(db, 'screens'), where('ownerId', '==', user.uid))),
        getDocs(query(collection(db, 'content'), where('ownerId', '==', user.uid)))
      ]);

      setStats({
        screens: screensSnap.size,
        content: contentSnap.size
      });
    };

    fetchStats();
  }, [user]);

  return (
    <DashboardLayout>
      <header className="flex items-end justify-between border-b border-white/10 pb-8 mb-12">
        <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">
          Network <span className="text-primary italic">Overview</span>
        </h1>
        <div className="text-right hidden md:block">
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest leading-none mb-1">Status</p>
          <p className="text-xs font-mono text-accent uppercase">All Systems Optimal</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <StatCard 
          icon={<Monitor size={24} />} 
          label="ACTIVE_DISPLAYS" 
          value={stats.screens} 
          link="/screens"
          id="SC-STATS"
          color="primary"
        />
        <StatCard 
          icon={<ImageIcon size={24} />} 
          label="CONTENT_LIBRARY" 
          value={stats.content} 
          link="/content"
          id="CL-STATS"
          color="white"
        />
        <StatCard 
          icon={<Activity size={24} />} 
          label="NETWORK_UPTIME" 
          value="99.9%" 
          id="NU-STATS"
          color="accent"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
            <div className="bg-primary p-10 text-black flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group">
                <div className="relative z-10 max-w-md">
                    <h2 className="text-4xl font-black uppercase italic italic leading-none mb-4">AI Content Engine</h2>
                    <p className="text-sm font-bold opacity-80 leading-relaxed uppercase tracking-tight">
                        Generate dynamic signage captions and layouts based on live store data and trending aesthetics.
                    </p>
                </div>
                <div className="relative z-10 flex flex-col gap-3 min-w-[200px]">
                    <Link 
                        to="/content"
                        className="bg-black text-white px-8 py-4 font-bold uppercase text-xs tracking-widest text-center hover:scale-105 transition-transform"
                    >
                        Generate Magic
                    </Link>
                    <p className="text-[9px] text-center font-bold opacity-60 italic uppercase tracking-widest">Powered by Emergent LLM</p>
                </div>
                <Sparkles className="absolute -bottom-10 -right-10 w-48 h-48 opacity-10 text-black animate-pulse" />
            </div>
            
            <div className="mt-12">
                <h3 className="text-xs font-bold opacity-40 uppercase tracking-[0.3em] mb-6">Quick Actions</h3>
                <div className="grid md:grid-cols-2 gap-4">
                    <QuickActionButton 
                        title="Deploy New Screen" 
                        desc="Provision display node" 
                        link="/screens"
                    />
                    <QuickActionButton 
                        title="Sync Content" 
                        desc="Verify library integrity" 
                        link="/content"
                    />
                </div>
            </div>
        </div>

        <div className="lg:col-span-4 bg-dark-card border border-white/10 p-8 flex flex-col h-full rounded-sm">
            <div className="flex justify-between items-center mb-8">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-40 italic">Live Preview v1.2</span>
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 bg-danger rounded-full"></div>
                    <div className="w-2.5 h-2.5 bg-orange-500 rounded-full"></div>
                    <div className="w-2.5 h-2.5 bg-accent rounded-full"></div>
                </div>
            </div>
            
            <div className="flex-1 bg-black aspect-[9/16] relative overflow-hidden flex flex-col shadow-inner">
                <div className="h-full w-full bg-cover bg-center opacity-60" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1550745679-562304d23db1?q=80&w=600&auto=format&fit=crop')" }}></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                <div className="absolute bottom-8 left-8 right-8">
                    <h4 className="text-3xl font-black uppercase italic tracking-tighter leading-none mb-2">
                        System<br/><span className="text-primary italic">Live</span>
                    </h4>
                    <p className="text-[8px] font-mono tracking-widest opacity-60 uppercase italic">ID: NODE_PREVIEW_77</p>
                </div>
            </div>

            <div className="mt-8 space-y-6">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span className="opacity-40">Sync State</span>
                    <span className="text-accent underline underline-offset-4">ACTIVE_STREAM</span>
                </div>
                <div className="h-0.5 bg-white/10 w-full rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-3/4 animate-pulse"></div>
                </div>
                <p className="text-[9px] font-mono opacity-40 text-center uppercase tracking-widest italic">AES-256 SECURED CHANNEL</p>
            </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon, label, value, color, link, id }: any) {
    const CardContent = (
        <motion.div 
            whileHover={{ y: -4 }}
            className="p-8 bg-dark-card border border-white/5 border-l-4 relative overflow-hidden group transition-all"
            style={{ borderLeftColor: color === 'primary' ? '#CCFF00' : color === 'accent' ? '#00FF66' : 'rgba(255,255,255,0.2)' }}
        >
            <div className="absolute top-4 right-4 p-2 opacity-5 scale-150 rotate-12 group-hover:opacity-10 transition-opacity">
                {icon}
            </div>
            <p className="text-[10px] font-mono uppercase mb-4 tracking-widest text-primary" style={{ color: color === 'white' ? 'white' : color === 'accent' ? '#00FF66' : '#CCFF00', opacity: color === 'white' ? 0.4 : 1 }}>
                {id} // {label}
            </p>
            <div className="flex items-baseline gap-2">
                <span className="text-5xl font-mono font-bold tracking-tighter italic">{value}</span>
                <p className="text-[9px] font-bold opacity-30 uppercase tracking-[0.2em]">{label.split('_')[0]}</p>
            </div>
        </motion.div>
    );

    if (link) return <Link to={link}>{CardContent}</Link>;
    return CardContent;
}

function QuickActionButton({ title, desc, link }: { title: string, desc: string, link: string }) {
    return (
        <Link to={link} className="flex group items-center justify-between p-6 bg-dark-card border border-white/10 hover:border-primary transition-all">
            <div>
                <h4 className="font-black italic uppercase tracking-tighter text-xl mb-1 group-hover:text-primary transition-colors">{title}</h4>
                <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest italic">{desc}</p>
            </div>
            <ArrowRight size={20} className="text-white/20 group-hover:text-primary group-hover:translate-x-2 transition-all" />
        </Link>
    )
}
