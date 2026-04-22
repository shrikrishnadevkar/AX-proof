import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { db, collection, query, where, getDocs, addDoc, Timestamp, storage, ref, uploadBytes, getDownloadURL } from '../lib/firebase';
import { Plus, Code, Palette, Globe, MoreHorizontal, FileText, CheckCircle, Upload, Loader2, FileArchive } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  fileUrl?: string;
  verificationStatus: 'pending' | 'verified';
  createdAt: any;
}

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Development');
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, [user]);

  const fetchProjects = async () => {
    if (!user) return;
    setLoading(true);
    const q = query(collection(db, 'projects'), where('userId', '==', user.uid));
    const querySnapshot = await getDocs(q);
    const projData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
    setProjects(projData);
    setLoading(false);
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setIsUploading(true);
      let fileUrl = '';
      if (file) {
        const fileRef = ref(storage, `proofs/${user.uid}/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(fileRef, file);
        fileUrl = await getDownloadURL(snapshot.ref);
      }

      await addDoc(collection(db, 'projects'), {
        userId: user.uid,
        title,
        description,
        category,
        fileUrl,
        verificationStatus: 'pending',
        createdAt: Timestamp.now(),
      });
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      setFile(null);
      fetchProjects();
    } catch (error) {
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="pt-16 min-h-screen flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-surface-sidebar hidden md:flex flex-col p-6 h-[calc(100vh-64px)] fixed left-0 top-16">
        <div className="space-y-8">
          <div>
            <p className="axiom-label mb-4">Management</p>
            <ul className="space-y-4">
              <li className="flex items-center space-x-3 text-primary"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span> <span className="font-bold italic uppercase tracking-tighter">Profile Archive</span></li>
              <li className="flex items-center space-x-3 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"><span>Project Vault</span></li>
              <li className="flex items-center space-x-3 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"><span>Verification Logs</span></li>
            </ul>
          </div>
          <div>
            <p className="axiom-label mb-4">Monetization</p>
            <ul className="space-y-4">
              <li className="flex items-center justify-between opacity-60 hover:opacity-100 transition-opacity cursor-pointer"><span>Premium Pass</span> <span className="text-[9px] bg-primary/20 text-primary px-1 rounded">PRO</span></li>
              <li className="flex items-center space-x-3 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"><span>Certificate Sales</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-auto">
          <div className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700">
            <p className="text-[10px] text-slate-400 mb-2 uppercase tracking-widest font-bold">Axiom Support</p>
            <p className="text-sm font-bold italic">Shrikrishna Devkar</p>
            <p className="text-[10px] text-slate-500 italic font-mono">+91 9730668645</p>
          </div>
        </div>
      </aside>

      {/* Content Area */}
      <main className="flex-1 p-8 md:ml-64 overflow-y-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-5xl font-black italic mb-2">Node_Archive</h1>
            <p className="text-slate-500 font-mono text-sm uppercase">Active Management of Verified Proof Blocks</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="axiom-button-primary"
          >
            Create Proof Block
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-800/20 rounded-xl animate-pulse" />)}
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-2xl p-12 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
              <span className="text-2xl text-primary">+</span>
            </div>
            <p className="text-sm font-bold text-slate-200 uppercase">Initialize First Proof Block</p>
            <p className="text-[11px] text-slate-500 mt-1 uppercase">No evidence detected in local storage</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map((proj, idx) => (
              <ProjectCard key={proj.id} project={proj} index={idx} />
            ))}
          </div>
        )}
      </main>

      {/* New Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-lg bg-surface-card p-10 rounded-2xl border border-slate-700 shadow-2xl"
          >
            <h2 className="text-3xl font-black italic mb-8 uppercase">Axiom_Initialize</h2>
            <form onSubmit={handleAddProject} className="space-y-6">
              <div>
                <label className="axiom-label mb-2 block font-bold">Proof Type</label>
                <select 
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-black border border-slate-800 rounded-lg p-4 appearance-none focus:border-primary transition-colors outline-none text-slate-200"
                >
                  <option className="bg-surface-card">Development</option>
                  <option className="bg-surface-card">UIDesign</option>
                  <option className="bg-surface-card">Content</option>
                  <option className="bg-surface-card">Marketing</option>
                </select>
              </div>
              <div>
                <label className="axiom-label mb-2 block font-bold">Proof Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="axiom-input w-full"
                  placeholder="Block Identifier..."
                  required
                />
              </div>
              <div>
                <label className="axiom-label mb-2 block font-bold">Proof Evidence</label>
                <textarea 
                  rows={4}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="axiom-input w-full resize-none"
                  placeholder="Technical summary and evidence payload..."
                  required
                />
              </div>
              <div>
                <label className="axiom-label mb-2 block font-bold">Evidence Payload (ZIP/PDF/IMG)</label>
                <div className="relative group/file">
                  <input 
                    type="file" 
                    onChange={e => setFile(e.target.files?.[0] || null)}
                    className="hidden" 
                    id="file-upload"
                  />
                  <label 
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-800 rounded-xl cursor-pointer group-hover/file:border-primary/50 transition-colors bg-black/20"
                  >
                    {file ? (
                      <div className="flex items-center gap-3 text-primary">
                        <FileArchive size={24} />
                        <span className="text-sm font-bold truncate max-w-[200px]">{file.name}</span>
                      </div>
                    ) : (
                      <>
                        <Upload size={24} className="text-slate-500 mb-2" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Select Proof Asset</span>
                      </>
                    )}
                  </label>
                </div>
              </div>
              <button 
                type="submit"
                disabled={isUploading}
                className="axiom-button-primary w-full flex items-center justify-center gap-3"
              >
                {isUploading ? <Loader2 className="animate-spin" /> : null}
                {isUploading ? 'Uploading Payload...' : 'Commit to Vault'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project, index: number, key?: string }) {
  const Icon = project.category === 'UIDesign' ? Palette : project.category === 'Development' ? Code : FileText;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-[#161920] p-6 rounded-xl border border-slate-800 hover:border-primary/50 transition-colors relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-2 bg-primary text-slate-900 text-[9px] font-bold uppercase rotate-90 translate-x-2 translate-y-3 z-10">
        {project.verificationStatus}
      </div>
      
      <div className="flex justify-between items-start mb-6">
        <div className="w-10 h-10 bg-primary/5 rounded border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-slate-900 transition-colors">
          <Icon size={20} />
        </div>
        <span className="text-[10px] text-primary font-mono lowercase tracking-tighter">#{project.id.slice(0, 8)}</span>
      </div>
      
      <h3 className="font-black italic text-xl text-slate-100 mb-2 uppercase">{project.title}</h3>
      <p className="text-xs text-slate-400 line-clamp-2 italic leading-relaxed mb-4">{project.description}</p>
      
      {project.fileUrl && (
        <a 
          href={project.fileUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-[10px] text-primary italic font-bold mb-6 hover:underline"
        >
          <FileArchive size={14} />
          View Evidence Asset _
        </a>
      )}
      
      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
        <div className="flex space-x-2">
          <span className="text-[9px] bg-slate-800 px-2 py-1 rounded font-bold uppercase text-slate-500">{project.category}</span>
        </div>
        <Link 
          to={`/certificate/${project.id}`}
          className="text-xs font-bold text-primary group-hover:underline italic uppercase tracking-tighter"
        >
          Access Cert _
        </Link>
      </div>
    </motion.div>
  );
}
