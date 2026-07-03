import { Player, SUBJECTS, TIER_STYLES, Tier, TIER_ORDER } from "../types";
import { motion } from "motion/react";
import { 
  Sigma, BookOpen, Languages, Dna, Atom, FlaskConical, Globe, History, Code, Trophy, Trash2, Sword, Pencil, ChevronUp, ChevronsUp
} from "lucide-react";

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

interface RankingTableProps {
  players: Player[];
  loading: boolean;
  isAdmin: boolean;
  activeSubjectId: string;
  onDelete?: (id: string) => Promise<void>;
  onEdit?: (player: Player) => void;
  onSelectPlayer: (player: Player) => void;
}

export const RankingTable = ({ players, loading, isAdmin, activeSubjectId, onDelete, onEdit, onSelectPlayer }: RankingTableProps) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (players.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-[#111114] border border-dashed border-white/5 rounded-lg space-y-4">
        <div className="w-16 h-16 bg-white/[0.02] rounded-full flex items-center justify-center border border-white/5">
          <span className="text-white/10 text-4xl font-black">?</span>
        </div>
        <div className="text-center">
          <p className="text-white/60 font-bold uppercase tracking-[0.2em] text-sm">No players ranked</p>
          <p className="text-white/20 text-xs mt-1">Be the first to claim a tier in this subject.</p>
        </div>
      </div>
    );
  }

  if (activeSubjectId !== "overall") {
    const columns = [
      { id: "Tier 1", label: "Tier 1", icon: Trophy, colorClass: "text-[#ffd700]", headerStyle: { bg: "bg-amber-950/20", border: "border-amber-500/20", text: "text-amber-500" } },
      { id: "Tier 2", label: "Tier 2", icon: Trophy, colorClass: "text-[#e5e7eb]", headerStyle: { bg: "bg-slate-900/30", border: "border-slate-500/20", text: "text-slate-300" } },
      { id: "Tier 3", label: "Tier 3", icon: Trophy, colorClass: "text-[#b45309]", headerStyle: { bg: "bg-orange-950/20", border: "border-orange-800/20", text: "text-orange-500" } },
      { id: "Tier 4", label: "Tier 4", icon: null, colorClass: "text-zinc-400", headerStyle: { bg: "bg-zinc-900/30", border: "border-zinc-700/20", text: "text-zinc-400" } },
      { id: "Tier 5", label: "Tier 5", icon: null, colorClass: "text-zinc-500", headerStyle: { bg: "bg-[#131316]/40", border: "border-zinc-800/20", text: "text-zinc-500" } },
    ];

    const tierColumns: Record<string, { player: Player, tier: Tier }[]> = {
      "Tier 1": [], "Tier 2": [], "Tier 3": [], "Tier 4": [], "Tier 5": []
    };

    players.forEach(player => {
      const tier = player.subjectTiers?.[activeSubjectId] || "None";
      if (tier.includes("1")) tierColumns["Tier 1"].push({ player, tier });
      else if (tier.includes("2")) tierColumns["Tier 2"].push({ player, tier });
      else if (tier.includes("3")) tierColumns["Tier 3"].push({ player, tier });
      else if (tier.includes("4")) tierColumns["Tier 4"].push({ player, tier });
      else if (tier.includes("5")) tierColumns["Tier 5"].push({ player, tier });
    });

    const getPlayerSubjectPoints = (p: Player) => p.subjectPoints?.[activeSubjectId] ?? 0;

    Object.keys(tierColumns).forEach(key => {
      tierColumns[key].sort((a, b) => {
        if (a.tier !== b.tier) {
          const isAHigh = a.tier.startsWith("HT");
          const isBHigh = b.tier.startsWith("HT");
          if (isAHigh && !isBHigh) return -1;
          if (!isAHigh && isBHigh) return 1;
        }
        const pointsA = getPlayerSubjectPoints(a.player);
        const pointsB = getPlayerSubjectPoints(b.player);
        return pointsB !== pointsA ? pointsB - pointsA : a.player.name.localeCompare(b.player.name);
      });
    });

    return (
      <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
        <div className="flex gap-4 min-w-[1050px] xl:min-w-0 xl:grid xl:grid-cols-5 p-1">
          {columns.map(col => {
            const HeaderIcon = col.icon;
            return (
              <div key={col.id} className="flex-1 flex flex-col min-w-[200px]">
                <div className={`p-3 rounded-lg border flex items-center justify-center gap-2 ${col.headerStyle.bg} ${col.headerStyle.border}`}>
                  {HeaderIcon && <HeaderIcon className={`w-4 h-4 ${col.colorClass}`} />}
                  <span className={`text-xs font-black uppercase tracking-widest ${col.headerStyle.text}`}>{col.label}</span>
                </div>
                <div className="flex flex-col gap-2 mt-3 min-h-[350px]">
                  {tierColumns[col.id].length === 0 ? (
                    <div className="flex-1 flex items-center justify-center border border-dashed border-white/[0.02] rounded-lg p-4 bg-zinc-900/10 min-h-[100px]">
                      <span className="text-[10px] font-black text-white/10 uppercase tracking-widest">No Players</span>
                    </div>
                  ) : (
                    tierColumns[col.id].map(({ player, tier }, index) => {
                      const isHighTier = tier.startsWith("HT");
                      const subTierStyle = TIER_STYLES[tier as Tier];
                      const subTierColor = subTierStyle?.border || "#ffffff";
                      return (
                        <motion.div
                          key={player.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          onClick={() => onSelectPlayer(player)}
                          className="group relative flex items-center bg-[#111114] hover:bg-[#161619] border border-white/[0.03] hover:border-white/10 p-2 pl-3 rounded-md transition-all duration-200 cursor-pointer overflow-hidden h-12"
                        >
                          <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: subTierColor }} />
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className="w-8 h-8 bg-zinc-800 rounded border border-white/5 overflow-hidden flex items-center justify-center shrink-0">
                              {player.avatarUrl ? (
                                <img src={player.avatarUrl} alt={player.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <span className="text-xs font-black text-white/20">{player.name.charAt(0).toUpperCase()}</span>
                              )}
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-xs font-black text-white tracking-tight group-hover:text-indigo-400 transition-colors truncate uppercase italic leading-none">{player.name}</span>
                              <span className="text-[9px] font-mono font-bold text-white/30 mt-0.5">{getPlayerSubjectPoints(player)} pts</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 ml-1">
                            {isAdmin && (
                              <div className="hidden group-hover:flex items-center gap-1 relative z-50">
                                {onEdit && (
                                  <button onClick={(e) => { e.stopPropagation(); onEdit(player); }} className="p-1 bg-white/5 hover:bg-white/10 hover:text-indigo-400 text-white/40 rounded transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                                )}
                                {onDelete && (
                                  <button onClick={(e) => { e.stopPropagation(); onDelete(player.id); }} className="p-1 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                                )}
                              </div>
                            )}
                            <div className={isAdmin ? "group-hover:hidden flex items-center" : "flex items-center"}>
                              {isHighTier ? <ChevronsUp className="w-4 h-4" style={{ color: subTierColor }} /> : <ChevronUp className="w-4 h-4" style={{ color: subTierColor }} />}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const currentSubject = SUBJECTS.find(s => s.id === activeSubjectId);
  const subjectColor = currentSubject?.color || "#6366f1";

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 p-1">
      {players.map((player, index) => (
        <motion.div
          key={player.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
          className={`group relative flex items-center bg-[#111114] hover:bg-[#161619] rounded-md transition-all duration-200 overflow-hidden cursor-pointer ${
            index === 0 ? 'border border-amber-500/40 hover:border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.05)]' :
            index === 1 ? 'border border-zinc-400/30 hover:border-zinc-400/50' :
            index === 2 ? 'border border-[#cd7f32]/40 hover:border-[#cd7f32]/60' :
            'border border-white/[0.03] hover:border-white/10'
          }`}
          onClick={() => onSelectPlayer(player)}
        >
          <div className="relative flex items-center self-stretch min-h-[4rem] pl-6 pr-10 shrink-0">
            {index < 3 && (
              <>
                <div className="absolute inset-y-0 left-0 right-0 bg-black/20" style={{ clipPath: 'polygon(0 0, 100% 0, calc(100% - 16px) 100%, 0 100%)' }} />
                <div 
                  className={`absolute inset-y-0 left-0 right-[4px] overflow-hidden ${index === 0 ? 'bg-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.3)]' : index === 1 ? 'bg-zinc-400 shadow-[0_0_30px_rgba(161,161,170,0.2)]' : 'bg-[#cd7f32] shadow-[0_0_30px_rgba(139,69,19,0.2)]'}`}
                  style={{ clipPath: 'polygon(0 0, 100% 0, calc(100% - 16px) 100%, 0 100%)' }}
                >
                  <motion.div className="absolute inset-y-0 -left-[100%] w-[200%] bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.45)_50%,transparent_70%)] pointer-events-none" animate={{ left: ['-100%', '100%'] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut", repeatDelay: 1.2 }} />
                </div>
              </>
            )}
            <div className="relative z-10 flex items-center gap-5">
              <span className={`text-3xl font-black italic tracking-tighter drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] ${index < 3 ? 'text-white' : 'text-white/20'}`}>{player.rank}.</span>
              <div className="relative shrink-0">
                <div className={`w-12 h-12 bg-zinc-800 rounded border overflow-hidden flex items-center justify-center transition-colors ${index < 3 ? 'border-white/30 shadow-xl' : 'border-white/5'}`}>
                  {player.avatarUrl ? <img src={player.avatarUrl} alt={player.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : <span className="text-xl font-black text-white/20">{player.name.charAt(0).toUpperCase()}</span>}
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 py-3 flex flex-col min-w-0 pr-4">
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-white tracking-tight group-hover:text-indigo-400 transition-colors truncate uppercase italic">{player.name}</span>
              {isAdmin && onEdit && (
                <button onClick={(e) => { e.stopPropagation(); onEdit(player); }} className="p-1 hover:bg-white/10 rounded transition-colors text-white/20 hover:text-indigo-400"><Pencil className="w-4 h-4" /></button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black text-white/20 uppercase tracking-[0.2em]">TheMaster</span>
              <span className="text-[12px] font-bold font-mono tracking-tighter ml-auto" style={{ color: subjectColor }}>({player.points || 0} pts)</span>
            </div>
          </div>

          <div className="px-6 flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-2">
              {(() => {
                const activeTiers = SUBJECTS.filter(s => s.id !== "overall")
                  .map(subject => ({ subject, tier: player.subjectTiers?.[subject.id] || (activeSubjectId === subject.id ? player.tier : "None") }))
                  .filter(item => item.tier !== "None")
                  .sort((a, b) => TIER_ORDER.indexOf(a.tier as Tier) - TIER_ORDER.indexOf(b.tier as Tier));

                return (
                  <>
                    {activeTiers.map(({ subject, tier }) => {
                      const Icon = SUBJECT_ICONS[subject.id] || Sword;
                      const tierStyle = TIER_STYLES[tier as Tier];
                      return (
                        <div key={subject.id} className="flex flex-col items-center group/tier relative shrink-0">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-[#09090b] shadow-2xl transition-transform hover:scale-110 hover:z-20 relative z-10 border-2 shrink-0`} style={{ borderColor: tierStyle.border }}>
                            <Icon className="w-6 h-6" style={{ color: subject.color }} />
                          </div>
                          <div className={`mt-1 px-2.5 py-0.5 rounded-md flex items-center gap-1 text-[11px] font-black uppercase tracking-tighter leading-none shadow-md border`} style={{ backgroundColor: "black", borderColor: tierStyle.border, color: tierStyle.text }}>{tier}</div>
                        </div>
                      );
                    })}
                  </>
                );
              })()}
            </div>
            {isAdmin && onDelete && (
              <button onClick={(e) => { e.stopPropagation(); onDelete(player.id); }} className="ml-4 p-3 bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all border border-red-500/30 flex items-center justify-center shrink-0 active:scale-95 relative z-[100] pointer-events-auto"><Trash2 className="w-5 h-5" /></button>
            )}
          </div>
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${index < 3 ? 'opacity-100' : 'opacity-0'}`} style={{ backgroundColor: index === 0 ? '#ffaa00' : index === 1 ? '#d1d5db' : index === 2 ? '#ff5555' : 'transparent' }}></div>
        </motion.div>
      ))}
    </div>
  );
};
