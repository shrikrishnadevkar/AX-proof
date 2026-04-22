import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Award, Users, ArrowRight, Code, Palette, Cpu } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { signInWithPopup, googleProvider, auth } from '../lib/firebase';

export default function Landing() {
  const { user } = useAuth();

  const handleJoin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="pt-24 min-h-screen bg-surface-dark bg-grid-slate-800/[0.05]">
      {/* Hero Section */}
      <section className="relative px-8 py-32 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="axiom-label mb-8 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 flex items-center gap-2"
        >
          <ShieldCheck size={14} className="text-primary" />
          <span>Protocol 01: Multi-Agent Verification Active</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-7xl md:text-9xl font-black text-white italic tracking-tightest leading-[0.8] mb-12 text-center uppercase"
        >
          AXIOM <br />
          <span className="text-primary font-black">PROOF</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-400 text-lg max-w-xl text-center mb-16 leading-relaxed font-mono uppercase tracking-tighter"
        >
          Immutable evidence of technical excellence. Upload work. Get verified. Secure high-value opportunities.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex gap-6"
        >
          {!user ? (
            <button 
              onClick={handleJoin}
              className="axiom-button-primary"
            >
              Initialize Node
            </button>
          ) : (
            <Link 
              to="/dashboard"
              className="axiom-button-primary"
            >
              Control Center
            </Link>
          )}
          <button className="axiom-button-secondary">
            Enterprise Auth
          </button>
        </motion.div>

        {/* Technical Decor */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.05),transparent_70%)]" />
      </section>

      {/* Grid Content */}
      <section className="px-8 py-24 border-y border-slate-800 bg-surface-card/30">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800">
          <FeatureCard 
            icon={<Code className="text-primary" />}
            title="System Logic"
            description="Deep analysis of Rust, C++, and Web stacks to extract raw technical capability scores."
          />
          <FeatureCard 
            icon={<Palette className="text-primary" />}
            title="Aesthetic Core"
            description="Verification of design systems, spatial layouts, and motion logic for high-end UI engineers."
          />
          <FeatureCard 
            icon={<Award className="text-primary" />}
            title="Axiom Oracle"
            description="Immutable certificates signed by the ProofVault decentralized verification network."
          />
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-8 py-24 bg-black">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-16 md:gap-32">
          <Stat value="AX-200K" label="Blocks Verified" />
          <Stat value="0.4ms" label="Audit Latency" />
          <Stat value="1,240" label="Active Recruiter Nodes" />
          <Stat value="99.9%" label="Axiom Integrity" />
        </div>
      </section>

      {/* Footer */}
      <footer className="h-16 border-t border-slate-800 px-8 flex items-center justify-between bg-surface-sidebar">
        <div className="flex space-x-6 text-[10px] font-mono text-slate-500">
          <p>DB_STATUS: <span className="text-green-500">OPTIMAL</span></p>
          <p>REGION: <span className="text-primary tracking-widest">ASIA_S_1</span></p>
        </div>
        <div className="text-[10px] axiom-label italic">Axiom Protocol v1.0.4 • © 2026 Build</div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ background: 'rgba(6, 182, 112, 0.02)' }}
      className="p-12 transition-colors group"
    >
      <div className="w-10 h-10 bg-slate-800 rounded border border-slate-700 flex items-center justify-center mb-8 group-hover:border-primary transition-colors">
        {icon}
      </div>
      <h3 className="text-2xl font-black text-white italic mb-4">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed italic">{description}</p>
    </motion.div>
  );
}

function Stat({ value, label }: { value: string, label: string }) {
  return (
    <div className="text-center">
      <div className="text-4xl font-black text-white italic mb-2 tracking-tighter">{value}</div>
      <div className="axiom-label font-bold mb-1">{label}</div>
      <div className="h-0.5 w-8 bg-primary/30 mx-auto" />
    </div>
  );
}
