import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { Navigate } from 'react-router-dom';
import { GraduationCap, Briefcase } from 'lucide-react';

export default function Onboarding() {
  const { user, profile, setRole } = useAuth();
  const [loading, setLoading] = useState(false);

  if (!user) return <Navigate to="/" />;
  if (profile) return <Navigate to="/dashboard" />;

  const handleSelectRole = async (role: 'student' | 'recruiter') => {
    setLoading(true);
    await setRole(role);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-display font-black mb-4">Select Your Path</h1>
          <p className="text-white/60">Help us customize your ProofVault experience.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <RoleCard 
            icon={<GraduationCap size={48} />}
            title="I am a Student"
            description="I want to upload my projects, earn certificates, and build my verified proof profile."
            onClick={() => handleSelectRole('student')}
            loading={loading}
          />
          <RoleCard 
            icon={<Briefcase size={48} />}
            title="I am a Recruiter"
            description="I want to discover verified talent and review actual work samples instead of resumes."
            onClick={() => handleSelectRole('recruiter')}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}

function RoleCard({ icon, title, description, onClick, loading }: { icon: React.ReactNode, title: string, description: string, onClick: () => void, loading: boolean }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      disabled={loading}
      onClick={onClick}
      className="p-12 rounded-[40px] glass border-2 border-white/5 hover:border-primary/50 text-left transition-colors flex flex-col items-start gap-6 group"
    >
      <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <h3 className="text-3xl font-display font-bold mb-4">{title}</h3>
        <p className="text-white/40 leading-relaxed">{description}</p>
      </div>
    </motion.button>
  );
}
