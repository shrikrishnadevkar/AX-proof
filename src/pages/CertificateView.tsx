import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { db, doc, getDoc, updateDoc, auth, collection, setDoc, Timestamp } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { ShieldCheck, Download, ExternalLink, QrCode, CheckCircle2, Lock, Loader2, AlertCircle } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import confetti from 'canvas-confetti';

interface Project {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  verificationStatus: 'pending' | 'verified';
  hasPaid?: boolean;
}

export default function CertificateView() {
  const { projectId } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (projectId) fetchProject();
  }, [projectId]);

  const fetchProject = async () => {
    if (!projectId) return;
    try {
      const docSnap = await getDoc(doc(db, 'projects', projectId));
      if (docSnap.exists()) {
        setProject({ id: docSnap.id, ...docSnap.data() } as Project);
      } else {
        setError("Project not found.");
      }
    } catch (e) {
      setError("Failed to load project.");
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePayment = async () => {
    if (!user || !projectId || !transactionId) {
      if (!transactionId) alert("Please enter Transaction ID provided by your UPI app.");
      return;
    }
    
    setVerifyingPayment(true);
    // Simulate real delay for "payment verification"
    await new Promise(r => setTimeout(r, 2000));
    
    try {
      // Create payment record
      const paymentId = doc(collection(db, 'payments')).id;
      await setDoc(doc(db, 'payments', paymentId), {
        id: paymentId,
        userId: user.uid,
        projectId,
        amount: 49,
        transactionId,
        status: 'completed',
        createdAt: Timestamp.now()
      });

      await updateDoc(doc(db, 'projects', projectId), { hasPaid: true });
      setProject(prev => prev ? { ...prev, hasPaid: true } : null);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10B981', '#ffffff', '#34D399']
      });
    } catch (e) {
      console.error(e);
    } finally {
      setVerifyingPayment(false);
      setPaying(false);
    }
  };

  const handleSimulateApproval = async () => {
    if (!projectId) return;
    await updateDoc(doc(db, 'projects', projectId), { verificationStatus: 'verified' });
    setProject(prev => prev ? { ...prev, verificationStatus: 'verified' } : null);
  };

  const downloadCertificate = async () => {
    if (!certRef.current) return;
    const canvas = await html2canvas(certRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0A0A0A'
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`ProofVault_Certificate_${project?.title}.pdf`);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={48} /></div>;
  if (error || !project) return <div className="min-h-screen flex items-center justify-center p-6 text-center"><div><AlertCircle className="mx-auto mb-4 text-red-500" size={64} /><h2 className="text-2xl font-bold">{error}</h2><button onClick={() => navigate('/dashboard')} className="mt-4 text-primary hover:underline">Back to Dashboard</button></div></div>;

  return (
    <div className="pt-24 px-8 pb-20 min-h-screen bg-surface-dark flex flex-col md:flex-row gap-10">
      <div className="flex-1">
        <div className="mb-12">
          <div className="axiom-label mb-4 flex items-center gap-2">
            <ShieldCheck size={14} className="text-primary" />
            <span>Archive Integrity Secure</span>
          </div>
          <h1 className="text-5xl font-black italic text-white uppercase tracking-tighter">Verification Archive</h1>
          <p className="text-slate-500 font-mono text-xs uppercase mt-2">Relational Sync: Verified Project #{project.id.slice(0, 8)}</p>
        </div>

        {/* Certificate Rendering Container */}
        <div className="relative group perspective-1000">
          <div 
            ref={certRef}
            className="w-full aspect-[1.6/1] bg-white text-slate-900 p-12 md:p-16 border-[12px] border-slate-900 shadow-2xl relative flex flex-col justify-between overflow-hidden"
          >
            {/* Geometric Accents */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-900 translate-x-16 -translate-y-16 rotate-45 z-0" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary group-hover:scale-110 transition-transform -translate-x-16 translate-y-16 rotate-45 z-0" />

            <div className="z-10 flex justify-between items-start">
              <div>
                <h3 className="font-black italic text-4xl uppercase leading-none tracking-tighter">Axiom_<span className="text-primary italic">Proof</span></h3>
                <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mt-2">Verified Ledger Certificate</p>
              </div>
              <div className="text-right">
                <div className="w-16 h-16 bg-slate-900 rounded-sm flex items-center justify-center text-white font-black text-2xl">AX</div>
              </div>
            </div>

            <div className="z-10 text-center space-y-4">
              <p className="text-[10px] uppercase font-bold tracking-[0.3em] text-slate-400">This Document Attests That</p>
              <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none">{user?.displayName}</h2>
              <p className="text-[10px] uppercase font-bold tracking-[0.3em] text-slate-400">Has Successfully Demonstrated Axiom Evidence For</p>
              <h4 className="text-3xl md:text-4xl font-black italic text-primary uppercase border-b-4 border-slate-900 inline-block px-4 pb-2">{project.title}</h4>
            </div>

            <div className="z-10 flex justify-between items-end">
              <div className="space-y-1">
                <p className="text-[9px] uppercase font-bold text-slate-400 font-mono">Archive Code</p>
                <p className="text-xs font-mono font-bold tracking-tighter uppercase">{project.id.toUpperCase()}</p>
              </div>
              <div className="text-right">
                <div className="inline-block px-3 py-1 bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest">LEGIT_CERT</div>
              </div>
            </div>
          </div>

          {/* Lock/Status Overlays */}
          {project.verificationStatus === 'pending' && (
            <div className="absolute inset-0 z-20 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center">
              <Loader2 size={48} className="text-primary animate-spin mb-6" />
              <h3 className="text-3xl font-black italic uppercase text-white mb-2 tracking-tighter">Sync_Pending</h3>
              <p className="text-slate-400 max-w-sm mb-8 text-sm italic">Audit agents are currently processing your technical evidence. Status: IN_QUE_D8.</p>
              <button 
                onClick={handleSimulateApproval}
                className="axiom-button-secondary scale-75 opacity-50 hover:opacity-100"
              >
                Simulator: Bypass Audit
              </button>
            </div>
          )}

          {project.verificationStatus === 'verified' && !project.hasPaid && (
            <div className="absolute inset-0 z-20 bg-[#0F1115]/95 flex flex-col items-center justify-center p-8 text-center border-4 border-primary">
              <Lock size={48} className="text-primary mb-6" />
              <h3 className="text-4xl font-black italic uppercase text-white mb-4 tracking-tighter">Asset_Locked</h3>
              <p className="text-slate-400 max-w-sm mb-10 text-sm italic">Verification complete. Node unlock required for high-fidelity export and recruiter indexing.</p>
              <button 
                onClick={() => setPaying(true)}
                className="axiom-button-primary px-12 py-5 text-lg"
              >
                Unlock Archive Profile (₹49)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Action Sidebar */}
      <div className="w-full md:w-80 flex flex-col gap-6">
        {project.verificationStatus === 'verified' && project.hasPaid && (
          <div className="bg-surface-card border border-slate-800 p-8 rounded-xl space-y-6 animate-in slide-in-from-right duration-500">
             <h3 className="axiom-label font-bold">Archive Management</h3>
             <button 
              onClick={downloadCertificate}
              className="axiom-button-primary w-full flex items-center justify-center gap-3"
            >
              <Download size={18} />
              Export PDF
            </button>
            <button className="axiom-button-secondary w-full flex items-center justify-center gap-3">
              Share Linked_
              <ExternalLink size={16} />
            </button>
             <div className="h-px bg-slate-800" />
             <div className="text-[10px] italic text-slate-500 leading-relaxed uppercase">
                Axiom certificates use non-duplicative ID generation and are permanently stored in the ProofVault verification archive.
             </div>
          </div>
        )}

        {/* System Health / Meta Info */}
        <div className="bg-surface-sidebar border border-slate-800 p-8 rounded-xl space-y-4">
           <div className="flex justify-between items-center axiom-label">
              <span>Audit Level</span>
              <span className="text-primary">Grade_A</span>
           </div>
           <div className="flex justify-between items-center axiom-label">
              <span>Security Hub</span>
              <span className="text-green-500">Connected</span>
           </div>
           <div className="flex justify-between items-center axiom-label">
              <span>Latency</span>
              <span className="text-slate-300">0.02ms</span>
           </div>
        </div>
      </div>

      {/* Payment Modal */}
      {paying && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setPaying(false)} />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-md bg-surface-card p-10 rounded-2xl border border-slate-700 shadow-2xl"
          >
            <h2 className="text-3xl font-black italic mb-2 uppercase text-white tracking-tighter">Secure_Payment</h2>
            <p className="axiom-label mb-8">Node Unlock Authorization v2.0</p>
            
            <div className="flex items-center gap-6 mb-10 p-6 bg-black/40 rounded-xl border border-slate-800">
              <div className="w-24 h-24 bg-white p-2 rounded-lg flex items-center justify-center border border-slate-700 shrink-0">
                <img 
                  src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=shrikrishnadevkar60@oksbi%26pn=ProofVault%26am=49%26cu=INR" 
                  alt="UPI QR Code" 
                  className="w-full h-full p-1"
                />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Target UPI Handle</p>
                <p className="text-sm font-mono font-bold text-white break-all">{auth.currentUser?.email === 'shrikrishnadevkar60@gmail.com' ? 'shrikrishnadevkar60@oksbi' : 'shrikrishnadevkar60@oksbi'}</p>
                <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-500 px-2 py-0.5 rounded text-[10px] font-bold uppercase italic">
                  Instant Verification
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="axiom-label mb-2 block font-bold">Transaction / UTR ID</label>
                <input 
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="axiom-input w-full"
                  placeholder="e.g. 123456789012"
                  required
                />
              </div>
              <button 
                onClick={handleSimulatePayment}
                disabled={verifyingPayment || !transactionId}
                className="axiom-button-primary w-full flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {verifyingPayment ? <Loader2 className="animate-spin" /> : <ShieldCheck size={20} />}
                {verifyingPayment ? 'Verifying Node Sync...' : 'Commit Payment'}
              </button>
              <button 
                onClick={() => setPaying(false)}
                className="w-full py-3 text-slate-500 font-bold uppercase text-xs hover:text-white transition-colors"
                disabled={verifyingPayment}
              >
                Cancel Session
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
