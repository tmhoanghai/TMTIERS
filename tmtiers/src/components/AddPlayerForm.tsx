import React, { useState, FormEvent, useRef } from "react";
import { Tier, TIER_ORDER, SUBJECTS } from "../types";
import { Plus, X, Trophy, User, Image as ImageIcon, Upload, Sigma, BookOpen, Languages, Dna, Atom, FlaskConical, Globe, History, Code } from "lucide-react";

interface AddPlayerFormProps {
  activeSubjectId: string;
  onAdd: (name: string, tier: Tier, rank: number, subjectTiers?: Record<string, Tier>, points?: number, subjectPoints?: Record<string, number>, avatarUrl?: string, playerId?: string) => Promise<void>;
  onClose: () => void;
  playerToEdit?: any;
}

const TIER_TO_POINTS: Record<Tier, number> = {
  HT1: 10, LT1: 9, HT2: 8, LT2: 7, HT3: 6, LT3: 5, HT4: 4, LT4: 3, HT5: 2, LT5: 1, None: 0
};

const SUBJECT_ICONS: Record<string, any> = {
  overall: Trophy,
  toan: Sigma,
  van: BookOpen,
  anh: Languages,
  sinh: Dna,
  ly: Atom,
  hoa: FlaskConical,
  dia: Globe,
  su: History,
  tin: Code,
};

export const AddPlayerForm = ({ activeSubjectId, onAdd, onClose, playerToEdit }: AddPlayerFormProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(playerToEdit?.name || "");
  const [avatarUrl, setAvatarUrl] = useState(playerToEdit?.avatarUrl || "");
  const [showAvatarInput, setShowAvatarInput] = useState(false);
  const [subjectTiers, setSubjectTiers] = useState<Record<string, Tier>>(() => {
    if (playerToEdit?.subjectTiers) return { ...playerToEdit.subjectTiers };
    const initial: Record<string, Tier> = {};
    SUBJECTS.forEach(s => {
      initial[s.id] = s.id === activeSubjectId ? "LT5" : "None";
    });
    return initial;
  });
  const [subjectPoints, setSubjectPoints] = useState<Record<string, number>>(() => {
    if (playerToEdit?.subjectPoints) return { ...playerToEdit.subjectPoints };
    const initial: Record<string, number> = {};
    SUBJECTS.forEach(s => {
      const initialTier = s.id === activeSubjectId ? "LT5" : "None";
      initial[s.id] = TIER_TO_POINTS[initialTier as Tier];
    });
    return initial;
  });
  const [loading, setLoading] = useState(false);

  const calculateOverallTier = (tiers: Record<string, Tier>): Tier => {
    const activeTiers = Object.entries(tiers)
      .filter(([sid, t]) => sid !== 'overall' && t !== 'None')
      .map(([_, t]) => t);
    if (activeTiers.length === 0) return 'LT5';
    const total = activeTiers.reduce((acc, t) => acc + TIER_TO_POINTS[t as Tier], 0);
    const avg = Math.round(total / activeTiers.length);
    const valueToTier: Record<number, Tier> = {
      10: 'HT1', 9: 'LT1', 8: 'HT2', 7: 'LT2', 6: 'HT3', 5: 'LT3', 4: 'HT4', 3: 'LT4', 2: 'HT5', 1: 'LT5'
    };
    return valueToTier[Math.max(1, Math.min(10, avg))] || 'LT5';
  };

  const currentOverallTier = calculateOverallTier(subjectTiers);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    onAdd(name, currentOverallTier, 999, subjectTiers, undefined, subjectPoints, avatarUrl, playerToEdit?.id);
    setTimeout(() => onClose(), 150);
  };

  const handleSubjectTierChange = (sid: string, val: Tier) => {
    setSubjectTiers(prev => ({ ...prev, [sid]: val }));
    setSubjectPoints(prev => ({ ...prev, [sid]: TIER_TO_POINTS[val] }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500 * 1024) {
        alert("Image too large. Please select a file under 500KB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setAvatarUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubjectPointsChange = (sid: string, val: string) => {
    setSubjectPoints(prev => ({ ...prev, [sid]: parseInt(val) || 0 }));
  };

  const subjectName = SUBJECTS.find(s => s.id === activeSubjectId)?.name;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-[#0e0e11] border border-white/10 rounded-2xl overflow-hidden shadow-2xl my-8">
        <div className="flex items-center justify-between px-8 py-5 border-b border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center border border-indigo-500/20"><Plus className="w-7 h-7 text-indigo-400" /></div>
            <h3 className="text-xl font-black uppercase tracking-tight">Ranking Entry</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-white"><X className="w-7 h-7" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-start gap-4">
            <div className="flex flex-col items-center gap-1 shrink-0">
               <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg" className="hidden" />
               <button type="button" onClick={() => fileInputRef.current?.click()} className={`w-16 h-16 bg-black/40 border border-white/10 rounded-xl flex items-center justify-center transition-all overflow-hidden relative group ${avatarUrl ? 'border-indigo-500/50' : 'hover:bg-white/5'}`}>
                 {avatarUrl ? <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : <User className="w-10 h-10 text-white/10" />}
                 <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Upload className="w-5 h-5 text-white" /></div>
               </button>
            </div>

            <div className="flex-1 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Player Identity</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter Username..." className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-indigo-500 placeholder:text-white/10" required />
              </div>
              <button type="button" onClick={() => setShowAvatarInput(!showAvatarInput)} className="text-[9px] font-black text-indigo-400/60 uppercase tracking-widest hover:text-indigo-400 flex items-center gap-2"><ImageIcon className="w-2.5 h-2.5" />{showAvatarInput ? "Hide URL" : "Or use URL"}</button>
              {showAvatarInput && <input type="url" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." className="w-full bg-black/60 border border-indigo-500/30 rounded px-2 py-1.5 text-[10px] font-mono focus:outline-none focus:border-indigo-500" />}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2"><div className="h-[1px] flex-1 bg-white/5" /><label className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] whitespace-nowrap">Subject Tiers</label><div className="h-[1px] flex-1 bg-white/5" /></div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {SUBJECTS.map(s => (
                <div key={s.id} className={`p-2 border rounded-lg flex flex-col gap-1.5 transition-all ${s.id === 'overall' ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-white/[0.01] border-white/5'}`} style={s.id !== 'overall' ? { borderColor: subjectTiers[s.id] !== 'None' ? s.color + '40' : 'rgba(255,255,255,0.05)' } : {}}>
                  <div className="flex items-center gap-2">
                    {(() => { const Icon = SUBJECT_ICONS[s.id] || Code; return <Icon className="w-3.5 h-3.5" style={s.id !== 'overall' && subjectTiers[s.id] !== 'None' ? { color: s.color } : { color: 'rgba(255,255,255,0.2)' }} />; })()}
                    <span className="text-[8px] font-black uppercase tracking-widest" style={s.id !== 'overall' && subjectTiers[s.id] !== 'None' ? { color: s.color } : { color: s.id === 'overall' ? '#818cf8' : 'rgba(255,255,255,0.3)' }}>{s.name}</span>
                  </div>
                  <select value={s.id === 'overall' ? currentOverallTier : subjectTiers[s.id]} onChange={(e) => handleSubjectTierChange(s.id, e.target.value as Tier)} disabled={s.id === 'overall'} className={`w-full bg-black border border-white/5 rounded px-1.5 py-1 text-[9px] font-bold focus:outline-none ${s.id === 'overall' ? 'text-indigo-400 opacity-100 cursor-not-allowed' : ''}`}>
                    {TIER_ORDER.map(t => <option key={t} value={t} className="bg-[#151518]">{t === "None" ? "NONE" : t}</option>)}
                  </select>
                  <div className="relative">
                    <input type="number" value={s.id === 'overall' ? Object.values(subjectPoints).reduce((a: number, b: number) => a + b, 0) : subjectPoints[s.id]} onChange={(e) => handleSubjectPointsChange(s.id, e.target.value)} disabled={s.id === 'overall'} className={`w-full bg-black border border-white/5 rounded px-1.5 py-1 text-[9px] font-mono focus:outline-none ${s.id === 'overall' ? 'text-indigo-400 opacity-100 cursor-not-allowed' : ''}`} />
                    <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[6px] font-black text-white/10 uppercase">pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-lg flex items-center justify-between gap-4">
             <div className="flex-1"><span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Active Placement</span><p className="text-[10px] text-white/30 italic">Primary ranking for <span className="text-white/60 font-bold">{subjectName}</span>.</p></div>
             <div className="flex flex-col items-end shrink-0"><span className="text-[8px] font-black text-white/10 uppercase tracking-widest">Total Power</span><div className="text-lg font-black text-white">{Object.values(subjectPoints).reduce((a: number, b: number) => a + b, 0)} <span className="text-[9px] text-indigo-400/60">PTS</span></div></div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-4 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3">
            {loading ? <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <><Plus className="w-3.5 h-3.5" />{playerToEdit ? 'Update Data' : 'Deploy Data'}</>}
          </button>
        </form>
      </div>
    </div>
  );
};
