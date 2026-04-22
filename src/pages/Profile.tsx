import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db, doc, getDoc, collection, query, where, getDocs } from '../lib/firebase';
import { motion } from 'motion/react';
import { Github, Linkedin, ShieldCheck, Mail, Phone, ExternalLink, Code, Palette, FileText, UserCircle } from 'lucide-react';

interface ProfileData {
  displayName: string;
  photoURL: string;
  role: string;
  bio?: string;
  github?: string;
  linkedin?: string;
  uid: string;
}

interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  verificationStatus: string;
}

export default function Profile() {
  const { userId } = useParams();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchData();
    }
  }, [userId]);

  const fetchData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const userSnap = await getDoc(doc(db, 'users', userId));
      if (userSnap.exists()) {
        setProfile(userSnap.data() as ProfileData);
      }

      const projQuery = query(collection(db, 'projects'), where('userId', '==', userId));
      const projSnap = await getDocs(projQuery);
      setProjects(projSnap.docs.map(d => ({ id: d.id, ...d.data() } as Project)));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center">Loading Profile...</div>;
  if (!profile) return <div className="h-screen flex items-center justify-center">Profile not found.</div>;

  return (
    <div className="pt-24 px-8 pb-20 min-h-screen bg-surface-dark max-w-7xl mx-auto flex flex-col md:flex-row gap-12">
      {/* Sidebar: Bio & Info */}
      <aside className="w-full md:w-80 space-y-8">
        <header className="flex flex-col items-center md:items-start space-y-6">
          <div className="w-32 h-32 bg-slate-800 border-4 border-surface-card rounded-2xl flex items-center justify-center text-4xl shadow-2xl overflow-hidden relative group">
             <div className="absolute inset-0 bg-gradient-to-tr from-primary/50 to-transparent"></div>
             {profile?.photoURL ? (
               <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover relative z-10" />
             ) : (
               <span className="relative z-10 font-black italic">{profile?.displayName?.slice(0, 2).toUpperCase()}</span>
             )}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-black text-white leading-none italic uppercase">{profile?.displayName}</h1>
            <p className="text-slate-500 mt-2 font-mono uppercase tracking-tighter text-sm">Axiom ID: AX-{profile?.uid?.slice(0, 4).toUpperCase()}</p>
          </div>
        </header>

        <div className="space-y-6">
          <div>
            <p className="axiom-label mb-2">Technical Archetype</p>
            <p className="text-slate-300 italic text-sm leading-relaxed">{profile?.bio || 'No active bio payload detected in this archive node.'}</p>
          </div>

          <div className="flex flex-col gap-3">
             {profile?.github && (
               <a href={profile.github} className="flex items-center gap-3 text-xs font-bold text-slate-400 hover:text-primary transition-colors italic uppercase">
                 <Github size={14} /> GitHub_Logic
               </a>
             )}
             {profile?.linkedin && (
               <a href={profile.linkedin} className="flex items-center gap-3 text-xs font-bold text-slate-400 hover:text-primary transition-colors italic uppercase">
                 <Linkedin size={14} /> Profession_Sync
               </a>
             )}
          </div>

          <div className="p-4 bg-surface-card border border-slate-800 rounded-xl">
             <p className="axiom-label mb-2">Trust Score</p>
             <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                   <div className="h-full bg-primary w-[94%]" />
                </div>
                <span className="text-[10px] font-black italic text-primary">94.2</span>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content: Verified Projects */}
      <main className="flex-1 space-y-10">
        <div>
          <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">Proof_Blocks</h2>
          <div className="h-1 w-20 bg-primary mt-4" />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-slate-800/10 rounded-xl animate-pulse" />)}
          </div>
        ) : projects.length === 0 ? (
          <div className="py-20 text-center bg-surface-card border border-slate-800 rounded-2xl italic text-slate-500">
            Node contains zero verified evidence blocks.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {projects.map((proj, idx) => (
              <PublicProjectCard key={proj.id} project={proj} index={idx} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function PublicProjectCard({ project, index }: { project: Project, index: number, key?: string }) {
  const Icon = project.category === 'UIDesign' ? Palette : project.category === 'Development' ? Code : FileText;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-surface-card p-6 rounded-xl border border-slate-800 hover:border-primary/50 transition-colors relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-2 bg-primary text-slate-900 text-[9px] font-bold uppercase rotate-90 translate-x-2 translate-y-3 z-10">
        Verified
      </div>
      
      <div className="flex justify-between items-start mb-6">
        <div className="w-10 h-10 bg-primary/5 rounded border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-slate-900 transition-colors">
          <Icon size={18} />
        </div>
        <span className="text-[10px] text-primary font-mono tracking-tighter uppercase">{project.category}</span>
      </div>
      
      <h3 className="font-black italic text-xl text-white mb-2 uppercase">{project.title}</h3>
      <p className="text-xs text-slate-400 line-clamp-2 italic leading-relaxed mb-6">{project.description}</p>
      
      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
        <div className="flex space-x-2">
          {project.category === 'Development' && <span className="text-[9px] bg-slate-800 px-2 py-1 rounded font-bold uppercase text-slate-500">RUST/TS</span>}
          {project.category === 'UIDesign' && <span className="text-[9px] bg-slate-800 px-2 py-1 rounded font-bold uppercase text-slate-500">FIGMA</span>}
        </div>
        <Link 
          to={`/certificate/${project.id}`}
          className="text-[10px] font-black text-primary group-hover:underline italic uppercase"
        >
          Verify Evidence _
        </Link>
      </div>
    </motion.div>
  );
}
