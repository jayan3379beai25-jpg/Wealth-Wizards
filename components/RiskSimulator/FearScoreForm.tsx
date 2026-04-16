import { ShieldAlert, Shield, ShieldCheck } from 'lucide-react';

interface FearScoreFormProps {
  currentProfile: 'averse' | 'balanced' | 'taking';
  onProfileChange: (profile: 'averse' | 'balanced' | 'taking') => void;
  isDark: boolean;
}

export function FearScoreForm({ currentProfile, onProfileChange, isDark }: FearScoreFormProps) {
  const handleProfileUpdate = async (id: 'averse' | 'balanced' | 'taking') => {
    onProfileChange(id);
    try {
      await fetch('/api/user/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fearScore: id })
      });
    } catch(e) {
      console.error(e);
    }
  };

  const profiles = [
    {
      id: 'averse',
      label: 'Risk Averse',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />,
      desc: 'Protects capital'
    },
    {
      id: 'balanced',
      label: 'Balanced',
      icon: <Shield className="w-5 h-5 text-blue-500" />,
      desc: 'Steady growth'
    },
    {
      id: 'taking',
      label: 'Risk Taker',
      icon: <ShieldAlert className="w-5 h-5 text-rose-500" />,
      desc: 'Aggressive growth'
    }
  ] as const;

  return (
    <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#0d0d1a] border-white/5' : 'bg-white border-gray-200'}`}>
      <h3 className="font-semibold mb-1 text-sm uppercase tracking-wider text-gray-500">Your Fear Score Profile</h3>
      <p className={`text-xs mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
        Select your comfort level with market volatility. AI will adapt its advice.
      </p>

      <div className="flex flex-col gap-3">
        {profiles.map(p => {
          const isSelected = currentProfile === p.id;
          return (
            <button
              key={p.id}
              onClick={() => handleProfileUpdate(p.id as any)}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left hover:-translate-y-0.5 ${
                isSelected 
                  ? isDark 
                    ? 'bg-violet-900/20 border-violet-500 shadow-[inset_0_2px_10px_rgba(139,92,246,0.15)] ring-1 ring-violet-500' 
                    : 'bg-violet-50 border-violet-500 shadow-sm ring-1 ring-violet-500'
                  : isDark 
                    ? 'bg-white/5 border-transparent hover:bg-white/10' 
                    : 'bg-gray-50 border-transparent hover:bg-gray-100'
              }`}
            >
              <div className={`p-2 rounded-lg ${isDark ? 'bg-[#080814]' : 'bg-white'}`}>
                {p.icon}
              </div>
              <div>
                <div className={`font-semibold text-sm ${isSelected ? (isDark ? 'text-white' : 'text-violet-900') : (isDark ? 'text-gray-300' : 'text-gray-700')}`}>
                  {p.label}
                </div>
                <div className="text-xs text-gray-500">{p.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
