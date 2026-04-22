import React, { useState, useEffect } from 'react';
import { db, collection, query, where, getDocs, limit, orderBy } from '../lib/firebase';
import { motion } from 'motion/react';
import { Search, Filter, User, MapPin, ExternalLink, ShieldCheck, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Talent {
  uid: string;
  displayName: string;
  photoURL: string;
  role: string;
  bio?: string;
}

export default function TalentPool() {
  const [talents, setTalents] = useState<Talent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTalents();
  }, []);

  const fetchTalents = async () => {
    setLoading(true);
    try {
      // Fetch users with 'student' role
      const q = query(
        collection(db, 'users'), 
        where('role', '==', 'student'),
        limit(20)
      );
      const snapshot = await getDocs(q);
      setTalents(snapshot.docs.map(doc => doc.data() as Talent));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTalents = talents.filter(t => 
    t.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.bio?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-24 px-8 pb-20 min-h-screen bg-surface-dark">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12">
          <div className="axiom-label mb-4 flex items-center gap-2">
            <Briefcase size={14} className="text-primary" />
            <span>Recruiter Gateway Active</span>
          </div>
          <h1 className="text-6xl font-black italic text-white uppercase tracking-tighter">Talent_Pool</h1>
          <p className="text-slate-500 font-mono text-sm uppercase mt-2">Verified Proof-of-Work Archives</p>
        </header>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-6 mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, skill, or axiom ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="axiom-input w-full pl-12"
            />
          </div>
          <button className="axiom-button-secondary flex items-center justify-center gap-2 px-8">
            <Filter size={18} />
            Filter Logic
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-48 bg-slate-800/10 rounded-xl animate-pulse" />)}
          </div>
        ) : filteredTalents.length === 0 ? (
          <div className="py-32 text-center text-slate-500 italic axiom-card p-12">
            Zero matching proof-identities detected in this sector.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTalents.map((talent, idx) => (
              <motion.div
                key={talent.uid}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="axiom-card p-8 group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-2 bg-primary text-slate-900 text-[9px] font-bold uppercase rotate-90 translate-x-2 translate-y-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                  High Precision
                </div>

                <div className="flex items-start gap-6 mb-8">
                  <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
                    <img src={talent.photoURL} alt={talent.displayName} className="w-full h-full object-cover" />
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="text-xl font-black italic text-white uppercase truncate">{talent.displayName}</h3>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-tighter">AX-{talent.uid.slice(0, 8)}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-green-500">
                      <ShieldCheck size={12} />
                      <span className="text-[9px] font-black uppercase tracking-widest italic">Identity Verified</span>
                    </div>
                  </div>
                </div>

                <p className="text-slate-400 text-xs italic line-clamp-3 leading-relaxed mb-8 h-12">
                  {talent.bio || "Candidate has not finalized their technical archetype bio yet."}
                </p>

                <div className="flex items-center justify-between pt-6 border-t border-slate-800">
                  <div className="flex items-center gap-1 text-slate-500">
                    <MapPin size={10} />
                    <span className="text-[9px] font-bold uppercase tracking-widest">Remote_Node</span>
                  </div>
                  <Link 
                    to={`/profile/${talent.uid}`}
                    className="text-[10px] font-black text-primary hover:underline italic uppercase group-hover:tracking-widest transition-all"
                  >
                    Examine Profile _
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
