import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { signInWithPopup, googleProvider, auth, signOut } from '../lib/firebase';
import { motion } from 'motion/react';
import { LogIn, User, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const { user, profile } = useAuth();

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <nav className="h-16 border-b border-slate-800 bg-[#161920] flex items-center justify-between px-8 shrink-0 fixed top-0 left-0 right-0 z-50">
      <Link to="/" className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-cyan-500 rounded-sm flex items-center justify-center font-bold text-slate-900 text-xl shadow-[0_0_15px_rgba(6,182,212,0.4)]">
          AX
        </div>
        <span className="text-xl font-black tracking-tighter uppercase italic">AXIOM <span className="text-cyan-400">Proof</span></span>
      </Link>

      <div className="flex items-center space-x-6 text-sm font-medium text-slate-400">
        {!user ? (
          <button 
            onClick={handleLogin}
            className="axiom-button-primary"
          >
            Join Network
          </button>
        ) : (
          <div className="flex items-center space-x-6">
            <Link to="/talent" className="axiom-label hover:text-slate-200 transition-colors">Talent Pool</Link>
            <Link to="/dashboard" className="axiom-label hover:text-slate-200 py-5 transition-colors">Dashboard</Link>
            <div className="h-8 w-[1px] bg-slate-800"></div>
            <div className="flex items-center space-x-2 bg-slate-800/50 py-2 px-4 rounded-full border border-slate-700">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] uppercase font-bold tracking-widest">Live Secure</span>
            </div>
            <Link to={`/profile/${user.uid}`} className="w-9 h-9 rounded-sm border border-slate-700 overflow-hidden">
              <img src={user.photoURL || ''} alt="Profile" className="w-full h-full object-cover" />
            </Link>
            <button 
              onClick={() => signOut(auth)}
              className="text-slate-500 hover:text-red-400"
            >
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
