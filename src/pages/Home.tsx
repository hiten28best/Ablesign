import React from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Monitor, Sparkles, Layout, Zap, ArrowRight, LogIn, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-white font-sans selection:bg-primary selection:text-black">
      {/* Navigation */}
      <nav className="flex items-center justify-between h-20 p-8 border-b border-white/10 bg-dark-surface">
        <Link to="/" className="text-2xl font-black tracking-tighter uppercase italic flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-black rotate-45"></div>
          </div>
          AbleSign<span className="text-primary italic">.v2</span>
        </Link>
        <div className="flex items-center gap-8">
          {user ? (
            <div className="flex items-center gap-8 text-xs font-bold uppercase tracking-widest">
              <Link to="/dashboard" className="text-primary hover:opacity-100">DASHBOARD</Link>
              <button 
                onClick={() => signOut(auth)}
                className="opacity-40 hover:opacity-100 transition-opacity"
              >
                LOGOUT
              </button>
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="px-6 py-3 bg-primary text-black font-black uppercase text-xs tracking-widest hover:scale-105 transition-all"
            >
              GET STARTED
            </button>
          )}
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative px-8 pt-24 pb-40 border-b border-white/10 overflow-hidden">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7"
            >
              <h1 className="text-8xl md:text-[10rem] font-black leading-[0.8] tracking-tighter uppercase italic mb-8">
                COMMAND THE <br />
                <span className="text-primary">NETWORK.</span>
              </h1>
              <p className="text-xl md:text-2xl font-bold opacity-60 max-w-xl mb-12 uppercase italic tracking-tighter">
                The ultimate digital signage platform for modern displays. Design, deploy, and scale with AI-powered ease.
              </p>
              <button 
                onClick={user ? () => navigate('/dashboard') : handleLogin}
                className="px-10 py-5 bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-primary transition-colors"
              >
                {user ? 'ENTER DASHBOARD' : 'START CREATING'}
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-5 relative"
            >
              <div className="aspect-[3/4] bg-dark-card border border-white/10 p-4 shadow-2xl">
                 <div className="h-full w-full bg-black relative overflow-hidden flex flex-col">
                    <div className="h-2/3 bg-cover bg-center opacity-60" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1550745679-562304d23db1?q=80&w=600')" }}></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                    <div className="absolute bottom-8 left-8 right-8">
                        <h4 className="text-4xl font-black uppercase italic tracking-tighter leading-none mb-2">
                            Summer <br/><span className="text-primary">Blowout</span>
                        </h4>
                        <p className="text-[10px] font-bold tracking-widest opacity-80 uppercase">Ends in 04:12:45</p>
                    </div>
                 </div>
              </div>
              <div className="absolute -top-12 -left-12 w-32 h-32 bg-primary flex flex-col items-center justify-center -rotate-12 border border-black shadow-xl">
                 <Sparkles className="text-black mb-1" size={24} />
                 <p className="text-[10px] font-black text-black leading-none">AI POWERED</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="px-8 py-32 bg-dark-surface border-b border-white/10">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-6xl font-black italic tracking-tighter uppercase mb-20 text-center">
              Force of <span className="text-primary italic">Nature.</span>
            </h2>
            <div className="grid md:grid-cols-3 gap-0 border border-white/10">
              <FeatureCard 
                icon={<Monitor size={32} />}
                title="SCREEN CONTROL"
                desc="Manage 1 to 1,000 screens from a single source of truth. Real-time status at a glance."
              />
              <FeatureCard 
                icon={<Sparkles size={32} />}
                title="AI POWERED"
                desc="Generate stunning captions and content layouts in seconds using Gemini Pro."
              />
              <FeatureCard 
                icon={<Layout size={32} />}
                title="SMART LAYOUTS"
                desc="Drag, drop, and schedule. Complex signage simplified for everyone."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="h-20 border-t border-white/5 px-8 flex items-center justify-between text-[10px] font-mono opacity-40 uppercase tracking-widest">
        <span>EST. 2024 AbleSign.v2</span>
        <div className="flex gap-12">
            <span>UPTIME: 99.98%</span>
            <span className="text-primary">Secure Link: AES-256</span>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-12 bg-dark-card border-r border-white/10 last:border-none hover:bg-dark-bg transition-colors group">
      <div className="text-primary mb-8">{icon}</div>
      <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-6 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="font-bold opacity-40 uppercase text-xs leading-relaxed tracking-wider">{desc}</p>
    </div>
  );
}
