import { useState } from "react";
import { Player, SUBJECTS, TIER_COLORS, TIER_STYLES, Tier, TIER_ORDER } from "../types";
import { 
  X, Trophy, Sigma, BookOpen, Languages, Dna, Atom, FlaskConical, Globe, History, Code, ExternalLink, Sword
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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

interface PlayerModalProps {
  player: Player | null;
  onClose: () => void;
}

export const PlayerModal = ({ player, onClose }: PlayerModalProps) => {
  if (!player) return null;

  const [activeTab, setActiveTab] = useState<"info" | "chart">("info");
  const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<{
    name: string;
    color: string;
    tier: string;
    tierStyle: any;
  } | null>(null);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="w-full max-w-sm bg-[#111114] border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors z-10"
          >
            <X className="w-5 h-5 text-white/40" />
          </button>

          <div className="p-6 flex flex-col items-center">
            <div className="relative mb-4">
              <div className="w-20 h-20 rounded-full bg-zinc-800 border-2 border-[#ffaa00] p-1 shadow-[0_0_15px_rgba(255,170,0,0.15)] overflow-hidden">
                <div className="w-full h-full rounded-full bg-zinc-900 flex items-center justify-center overflow-hidden">
                   {player.avatarUrl ? (
                     <img 
                       src={player.avatarUrl} 
                       alt={player.name} 
                       className="w-full h-full object-cover" 
                       referrerPolicy="no-referrer"
                     />
                   ) : (
                     <span className="text-3xl font-black text-white/10">{player.name.charAt(0).toUpperCase()}</span>
                   )}
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-black text-white tracking-tight mb-1 text-center leading-none">{player.name}</h2>
            
            <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4">
               <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse" />
               <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">TheMaster</span>
            </div>

            <p className="text-white/20 text-[9px] font-bold uppercase tracking-[0.2em] mb-4">Vietnam Region</p>

            <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 w-full mb-6">
              <button
                onClick={() => setActiveTab("info")}
                className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                  activeTab === "info"
                    ? "bg-indigo-600 text-white shadow-lg"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                Chỉ số
              </button>
              <button
                onClick={() => setActiveTab("chart")}
                className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                  activeTab === "chart"
                    ? "bg-indigo-600 text-white shadow-lg"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                Biểu đồ
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "info" ? (
                <motion.div
                  key="info-tab"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.15 }}
                  className="w-full space-y-6"
                >
                  <div className="w-full space-y-1.5">
                     <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] ml-1">Position</p>
                     <div className="relative h-12 bg-black/40 rounded-lg border border-white/5 flex items-center overflow-hidden">
                        <div className="w-12 h-full bg-[#ffaa00] flex items-center justify-center skew-x-[-12deg] -ml-2">
                           <span className="text-xl font-black italic text-black skew-x-[12deg]">{player.rank}.</span>
                        </div>
                        <div className="flex-1 px-4 flex items-center justify-between">
                           <div className="flex items-center gap-2">
                              <Trophy className="w-3.5 h-3.5 text-[#ffaa00]" />
                              <span className="text-xs font-black uppercase tracking-tight">OVERALL</span>
                           </div>
                           <span className="text-[11px] font-mono text-indigo-400 font-bold">({player.points || 0} pts)</span>
                        </div>
                     </div>
                  </div>

                  <div className="w-full space-y-3">
                     <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Subject Tiers</p>
                     <div className="bg-black/40 rounded-xl border border-white/5 p-4 flex flex-wrap justify-center gap-3">
                        {SUBJECTS.filter(s => s.id !== 'overall')
                          .map(subject => ({
                            subject,
                            tier: player.subjectTiers?.[subject.id] || "None"
                          }))
                          .filter(item => item.tier !== "None")
                          .sort((a, b) => {
                            const idxA = TIER_ORDER.indexOf(a.tier as Tier);
                            const idxB = TIER_ORDER.indexOf(b.tier as Tier);
                            return idxA - idxB;
                          })
                          .map(({ subject, tier }) => {
                            const Icon = SUBJECT_ICONS[subject.id] || Sword;
                            const tierStyle = TIER_STYLES[tier as Tier];

                            return (
                            <div 
                              key={subject.id} 
                              className="flex flex-col items-center gap-1.5 relative group"
                              onMouseEnter={() => setHoveredSubject(subject.id)}
                              onMouseLeave={() => setHoveredSubject(null)}
                            >
                              <AnimatePresence>
                                {hoveredSubject === subject.id && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 5, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                    transition={{ duration: 0.1 }}
                                    className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 px-2 py-1 bg-black border border-white/10 rounded text-[9px] font-black uppercase text-white tracking-wider whitespace-nowrap shadow-xl"
                                    style={{ borderColor: subject.color }}
                                  >
                                    {subject.name}
                                  </motion.div>
                                )}
                              </AnimatePresence>

                              <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-[#1c1c20] border-2 transition-all hover:scale-110 cursor-help`} style={{ borderColor: tierStyle.border }}>
                                 <Icon className="w-6 h-6" style={{ color: subject.color }} />
                              </div>
                              <span 
                                className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-md flex items-center gap-1 tracking-tighter leading-none shadow-lg border`}
                                style={{
                                  backgroundColor: "black",
                                  borderColor: tierStyle.border,
                                  color: tierStyle.text
                                }}
                              >
                                {tier}
                              </span>
                            </div>
                          );
                        })}
                     </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="chart-tab"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="w-full flex flex-col items-center"
                >
                  <div className="relative bg-black/30 border border-white/5 rounded-2xl p-2.5 w-full flex items-center justify-center">
                    <svg width="230" height="230" className="overflow-visible font-sans select-none">
                      <defs>
                        <filter id="radar-glow" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                      </defs>

                      {[1, 2, 3, 4, 5].map((level) => {
                        const r = (level / 5) * 80;
                        const gridPoints = SUBJECTS.filter(s => s.id !== 'overall').map((_, i) => {
                          const angle = (i * Math.PI * 2) / 9 - Math.PI / 2;
                          const x = 115 + r * Math.cos(angle);
                          const y = 115 + r * Math.sin(angle);
                          return `${x},${y}`;
                        }).join(" ");
                        return (
                          <polygon
                            key={level}
                            points={gridPoints}
                            fill="none"
                            stroke="rgba(255,255,255,0.03)"
                            strokeWidth="1"
                          />
                        );
                      })}

                      {SUBJECTS.filter(s => s.id !== 'overall').map((subj, i) => {
                        const angle = (i * Math.PI * 2) / 9 - Math.PI / 2;
                        const outerX = 115 + 80 * Math.cos(angle);
                        const outerY = 115 + 80 * Math.sin(angle);
                        return (
                          <line
                            key={subj.id}
                            x1="115"
                            y1="115"
                            x2={outerX}
                            y2={outerY}
                            stroke="rgba(255,255,255,0.05)"
                            strokeWidth="1"
                            strokeDasharray="2,2"
                          />
                        );
                      })}

                      {(() => {
                        const subjectsList = SUBJECTS.filter(s => s.id !== 'overall');
                        const getTierScore = (tier: string): number => {
                          if (tier === "HT1") return 10;
                          if (tier === "LT1") return 9;
                          if (tier === "HT2") return 8;
                          if (tier === "LT2") return 7;
                          if (tier === "HT3") return 6;
                          if (tier === "LT3") return 5;
                          if (tier === "HT4") return 4;
                          if (tier === "LT4") return 3;
                          if (tier === "HT5") return 2;
                          if (tier === "LT5") return 1;
                          return 0; // None
                        };

                        const points = subjectsList.map((subj, i) => {
                          const tier = player.subjectTiers?.[subj.id] || "None";
                          const score = getTierScore(tier);
                          const r = (score / 10) * 80;
                          const angle = (i * Math.PI * 2) / 9 - Math.PI / 2;
                          const x = 115 + r * Math.cos(angle);
                          const y = 115 + r * Math.sin(angle);
                          return `${x},${y}`;
                        }).join(" ");

                        return (
                          <polygon
                            points={points}
                            fill="rgba(99, 102, 241, 0.25)"
                            stroke="#6366f1"
                            strokeWidth="2.5"
                            filter="url(#radar-glow)"
                          />
                        );
                      })()}

                      {SUBJECTS.filter(s => s.id !== 'overall').map((subj, i) => {
                        const angle = (i * Math.PI * 2) / 9 - Math.PI / 2;
                        // Label placement (extended radius 98px)
                        const textX = 115 + 98 * Math.cos(angle);
                        const textY = 115 + 98 * Math.sin(angle) + 4; // slight vertical adjustment
                        
                        const tier = player.subjectTiers?.[subj.id] || "None";
                        const isRanked = tier !== "None";
                        
                        const getTierScore = (tier: string): number => {
                          if (tier === "HT1") return 10;
                          if (tier === "LT1") return 9;
                          if (tier === "HT2") return 8;
                          if (tier === "LT2") return 7;
                          if (tier === "HT3") return 6;
                          if (tier === "LT3") return 5;
                          if (tier === "HT4") return 4;
                          if (tier === "LT4") return 3;
                          if (tier === "HT5") return 2;
                          if (tier === "LT5") return 1;
                          return 0; // None
                        };

                        const score = getTierScore(tier);
                        const dotX = 115 + ((score / 10) * 80) * Math.cos(angle);
                        const dotY = 115 + ((score / 10) * 80) * Math.sin(angle);
                        const tierStyle = TIER_STYLES[tier as Tier] || { bg: "rgba(99,102,241,0.1)", border: "rgba(99,102,241,0.2)", text: "#fff" };
                        const isHovered = hoveredNode && hoveredNode.name === subj.name;

                        return (
                          <g key={subj.id}>
                            {/* Tiny active node dot */}
                            {isRanked && (
                              <circle
                                cx={dotX}
                                cy={dotY}
                                r={isHovered ? "7" : "4.5"}
                                fill={subj.color}
                                stroke="#000"
                                strokeWidth={isHovered ? "2" : "0"}
                                className="transition-all duration-150"
                              />
                            )}

                            {/* Invisible big hover target for better UX on both dots and labels */}
                            <circle
                              cx={dotX}
                              cy={dotY}
                              r="16"
                              fill="transparent"
                              className="cursor-pointer"
                              onMouseEnter={() => {
                                setHoveredNode({
                                  name: subj.name,
                                  color: subj.color,
                                  tier: tier,
                                  tierStyle: tierStyle,
                                });
                              }}
                              onMouseLeave={() => {
                                setHoveredNode(null);
                              }}
                            />

                            <text
                              x={textX}
                              y={textY}
                              fill={isHovered ? "#ffffff" : (isRanked ? subj.color : "rgba(255,255,255,0.15)")}
                              fontSize={isHovered ? "11" : "9"}
                              fontWeight="extrabold"
                              textAnchor="middle"
                              className="uppercase tracking-tight cursor-pointer transition-all hover:brightness-125 font-black"
                              onMouseEnter={() => {
                                setHoveredNode({
                                  name: subj.name,
                                  color: subj.color,
                                  tier: tier,
                                  tierStyle: tierStyle,
                                });
                              }}
                              onMouseLeave={() => {
                                setHoveredNode(null);
                              }}
                            >
                              {subj.name}
                            </text>

                            {/* Floating Tier badge right above dot / text */}
                            {isHovered && (
                              <g className="pointer-events-none filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                                <rect
                                  x={(isRanked ? dotX : textX) - 22}
                                  y={(isRanked ? dotY - 26 : textY - 28)}
                                  width="44"
                                  height="16"
                                  rx="4"
                                  fill="black"
                                  stroke={subj.color}
                                  strokeWidth="1.5"
                                />
                                <text
                                  x={isRanked ? dotX : textX}
                                  y={(isRanked ? dotY - 14 : textY - 16)}
                                  fill={subj.color}
                                  fontSize="9"
                                  fontWeight="black"
                                  textAnchor="middle"
                                  className="uppercase font-sans font-black"
                                >
                                  {tier}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="w-full mt-4 h-16 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-center px-4 relative overflow-hidden transition-all">
                    {hoveredNode ? (
                      <div className="flex items-center gap-3 w-full justify-center">
                        <div 
                          className="w-2.5 h-2.5 rounded-full animate-pulse" 
                          style={{ backgroundColor: hoveredNode.color }} 
                        />
                        <div className="flex flex-col text-left">
                          <span className="text-[8px] font-black text-white/30 uppercase tracking-widest leading-none">Môn học</span>
                          <span className="text-[13px] font-black uppercase tracking-tight mt-0.5" style={{ color: hoveredNode.color }}>
                            {hoveredNode.name}
                          </span>
                        </div>
                        <div className="h-6 w-px bg-white/10 mx-2" />
                        <div className="flex flex-col text-left">
                          <span className="text-[8px] font-black text-white/30 uppercase tracking-widest leading-none">Tier đạt được</span>
                          <span 
                            className="text-[11px] font-black px-2.5 py-0.5 rounded border mt-0.5 leading-none tracking-tight uppercase"
                            style={{
                              backgroundColor: "black",
                              borderColor: hoveredNode.tierStyle.border,
                              color: hoveredNode.tierStyle.text
                            }}
                          >
                            {hoveredNode.tier}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-white/25 text-[10px] font-black uppercase tracking-widest text-center">
                        <span className="animate-pulse">👉 Di chuột vào điểm hoặc chữ để xem Tier</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
