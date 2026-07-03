import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  serverTimestamp,
  addDoc,
  writeBatch,
} from "firebase/firestore";
import { db, resetFirebase, auth, signInAnonymously, signOut, onAuthStateChanged } from "./firebase";
import { SUBJECTS, Player, Tier, TIER_ORDER } from "./types";
import { SubjectTabs } from "./components/SubjectTabs";
import { RankingTable } from "./components/RankingTable";
import { PlayerModal } from "./components/PlayerModal";
import { AddPlayerForm } from "./components/AddPlayerForm";
import {
  RefreshCw,
  Lock,
  LogOut,
  Trash2,
  Plus,
  Search,
  ChevronDown,
  SlidersHorizontal,
  Check,
} from "lucide-react";

export default function App() {
  const [activeSubjectId, setActiveSubjectId] = useState(SUBJECTS[0].id);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [playerToEdit, setPlayerToEdit] = useState<Player | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [selectedTierFilter, setSelectedTierFilter] = useState("all");
  const [copyToast, setCopyToast] = useState<string | null>(null);

  useEffect(() => {
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener("online", handleStatusChange);
    window.addEventListener("offline", handleStatusChange);
    return () => {
      window.removeEventListener("online", handleStatusChange);
      window.removeEventListener("offline", handleStatusChange);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAdmin(!!user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setLoading(true);
    const path = `subjects/${activeSubjectId}/players`;
    const q = query(collection(db, path), orderBy("rank", "asc"));

    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        const playersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Player[];

        const sorted = [...playersData].sort((a, b) => {
          const pointsA = a.points || 0;
          const pointsB = b.points || 0;
          if (pointsA !== pointsB) return pointsB - pointsA;

          const tierA = TIER_ORDER.indexOf(a.tier);
          const tierB = TIER_ORDER.indexOf(b.tier);
          if (tierA !== tierB) return tierA - tierB;

          const timeA = a.updatedAt?.toMillis?.() || 0;
          const timeB = b.updatedAt?.toMillis?.() || 0;
          return timeB - timeA;
        });

        const ranked = sorted.map((p, index) => ({
          ...p,
          rank: index + 1,
        }));

        setPlayers(ranked);
        setLoading(false);
      },
      (error) => {
        console.error(error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [activeSubjectId]);

  const filteredPlayers = players.filter((player) => {
    const matchesSearch = player.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (selectedTierFilter === "all") return matchesSearch;
    
    const activeTier = activeSubjectId === "overall" 
      ? player.tier 
      : (player.subjectTiers?.[activeSubjectId] || "None");
      
    const filterDigit = selectedTierFilter.replace("Tier ", "");
    return matchesSearch && activeTier.includes(filterDigit);
  });

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (data.success) {
        await signInAnonymously(auth);
        setShowLogin(false);
        setPassword("");
        setLoginError("");
      } else {
        setLoginError(data.message || "Sai mật khẩu");
      }
    } catch (err) {
      setLoginError("Lỗi kết nối máy chủ");
    }
  };

  const handleLogout = async () => {
    if (confirm("Thoát chế độ Admin?")) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const calculateOverallTier = (subjectTiers: Record<string, Tier>): Tier => {
    const activeTiers = Object.entries(subjectTiers)
      .filter(([sid, t]) => sid !== "overall" && t !== "None")
      .map(([_, t]) => t);

    if (activeTiers.length === 0) return "LT5";

    const tierValues: Record<string, number> = {
      HT1: 10, LT1: 9, HT2: 8, LT2: 7, HT3: 6, LT3: 5, HT4: 4, LT4: 3, HT5: 2, LT5: 1,
    };

    const total = activeTiers.reduce((acc, t) => acc + (tierValues[t as string] || 1), 0);
    const avg = Math.round(total / activeTiers.length);

    const valueToTier: Record<number, Tier> = {
      10: "HT1", 9: "LT1", 8: "HT2", 7: "LT2", 6: "HT3", 5: "LT3", 4: "HT4", 3: "LT4", 2: "HT5", 1: "LT5",
    };

    return valueToTier[Math.max(1, Math.min(10, avg))] || "LT5";
  };

  const handleAddPlayer = async (
    name: string,
    _tier: Tier,
    rank: number,
    subjectTiers?: Record<string, Tier>,
    _points?: number,
    subjectPoints?: Record<string, number>,
    avatarUrl?: string,
    playerId?: string,
  ) => {
    const finalSubjectTiers = subjectTiers || {};
    const finalSubjectPoints = subjectPoints || {};
    const overallTier = calculateOverallTier(finalSubjectTiers);
    const overallPoints = Object.entries(finalSubjectPoints)
      .filter(([sid]) => sid !== "overall")
      .reduce((acc, [_, p]) => acc + (p || 0), 0);

    const playerData = {
      name,
      avatarUrl: avatarUrl || null,
      tier: overallTier,
      points: overallPoints,
      rank,
      subjectTiers: finalSubjectTiers,
      subjectPoints: finalSubjectPoints,
      updatedAt: serverTimestamp(),
    };

    const idToUse = playerId || doc(collection(db, "players")).id;
    const batch = writeBatch(db);

    batch.set(doc(db, "subjects/overall/players", idToUse), playerData, { merge: true });

    if (playerId) {
      SUBJECTS.forEach((s) => {
        if (s.id !== "overall") batch.delete(doc(db, `subjects/${s.id}/players`, idToUse));
      });
    }

    Object.entries(finalSubjectTiers)
      .filter(([sid, t]) => sid !== "overall" && t !== "None")
      .forEach(([sid, t]) => {
        batch.set(doc(db, `subjects/${sid}/players`, idToUse), {
          ...playerData,
          tier: t,
          points: finalSubjectPoints[sid] || 0,
        }, { merge: true });
      });

    batch.set(doc(db, "players", idToUse), playerData, { merge: true });

    try {
      await batch.commit();
      const logMsg = playerId ? `Cập nhật: ${name}` : `Thêm mới: ${name}`;
      await addDoc(collection(db, "logs"), { message: logMsg, timestamp: serverTimestamp() });
    } catch (err) {
      alert("Lỗi đồng bộ dữ liệu. Kiểm tra kết nối.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId || !isAdmin) return;
    const playerId = deleteConfirmId;
    const playerToDelete = players.find(p => p.id === playerId);
    setDeleteConfirmId(null);

    try {
      const batch = writeBatch(db);
      SUBJECTS.forEach((s) => batch.delete(doc(db, `subjects/${s.id}/players`, playerId)));
      batch.delete(doc(db, "players", playerId));
      await batch.commit();
      await addDoc(collection(db, "logs"), { 
        message: `Xóa: ${playerToDelete?.name || "Người chơi"}`, 
        timestamp: serverTimestamp() 
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#09090b] text-[#fafafa] font-sans overflow-hidden">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-[#0c0c0e] shrink-0">
        <h1 className="text-2xl font-black italic tracking-tighter uppercase text-white">
          TM<span className="text-indigo-500">Tiers</span>
        </h1>
        <div className="flex items-center gap-4">
          {isAdmin ? (
            <>
              <button
                onClick={() => { setPlayerToEdit(null); setShowAddForm(true); }}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black rounded border border-indigo-400/30 transition-all uppercase tracking-widest shadow-lg shadow-indigo-500/20"
              >
                <Plus className="w-4 h-4" /> Add Player
              </button>
              <div className="flex items-center gap-4 bg-indigo-500/10 border border-indigo-500/30 px-4 py-2 rounded-lg">
                <div className="flex flex-col items-start">
                  <div className="flex items-center gap-2 text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                    ADMIN ACTIVE
                  </div>
                  <span className="text-[12px] font-black text-white italic tracking-tight">TMkingreal</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 bg-zinc-900/50 text-white/40 rounded border border-white/10 hover:bg-red-500 hover:text-white transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={() => setShowLogin(true)}
              className="px-6 py-2 bg-indigo-600 text-white text-[11px] font-black rounded border border-indigo-400/30 hover:bg-indigo-500 transition-all uppercase tracking-widest shadow-lg shadow-indigo-500/20"
            >
              Quản lý (Admin)
            </button>
          )}
        </div>
      </nav>

      <SubjectTabs activeSubjectId={activeSubjectId} onSubjectChange={setActiveSubjectId} />

      <main className="flex-1 p-6 overflow-hidden flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative max-w-xs w-full group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/20 group-focus-within:text-indigo-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search players..."
                className="block w-full bg-black/40 border border-white/5 rounded-lg py-2 pl-10 pr-3 text-[11px] font-bold text-white focus:outline-none focus:border-indigo-500/50 transition-all uppercase tracking-wider"
              />
            </div>
            <div className="relative">
              <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20" />
              <select
                value={selectedTierFilter}
                onChange={(e) => setSelectedTierFilter(e.target.value)}
                className="bg-black/40 border border-white/5 rounded-lg py-2 pl-9 pr-8 text-[11px] font-bold text-white focus:outline-none focus:border-indigo-500/50 appearance-none uppercase tracking-wider cursor-pointer"
              >
                <option value="all" className="bg-[#111114]">All Tiers</option>
                <option value="Tier 1" className="bg-[#111114]">Tier 1</option>
                <option value="Tier 2" className="bg-[#111114]">Tier 2</option>
                <option value="Tier 3" className="bg-[#111114]">Tier 3</option>
                <option value="Tier 4" className="bg-[#111114]">Tier 4</option>
                <option value="Tier 5" className="bg-[#111114]">Tier 5</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isOnline && (
              <div className="px-3 py-1 bg-red-500/20 text-red-400 text-[10px] font-black uppercase tracking-widest rounded border border-red-500/30 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                Offline
              </div>
            )}
            {isAdmin && (
              <button
                onClick={resetFirebase}
                className="p-2 bg-[#161619] text-white/40 rounded border border-white/5 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                <RefreshCw className="w-4 h-4 rotate-90" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 bg-zinc-900/10 border border-white/5 rounded-xl overflow-hidden flex flex-col">
          <RankingTable
            players={filteredPlayers}
            loading={loading}
            isAdmin={isAdmin}
            activeSubjectId={activeSubjectId}
            onDelete={(id) => { setDeleteConfirmId(id); return Promise.resolve(); }}
            onEdit={(p) => { setPlayerToEdit(p); setShowAddForm(true); }}
            onSelectPlayer={setSelectedPlayer}
          />
        </div>
      </main>

      {showLogin && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="w-full max-w-sm bg-[#111114] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
            <div className="p-8">
              <div className="w-14 h-14 bg-indigo-600/10 rounded-full flex items-center justify-center border border-indigo-500/20 mx-auto mb-6">
                <Lock className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-2xl font-black text-center uppercase mb-8">Admin Access</h3>
              <form onSubmit={handleLogin} className="space-y-4">
                <input
                  type="password"
                  placeholder="Enter Passkey"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-4 text-sm text-center tracking-[0.5em] focus:outline-none focus:border-indigo-500"
                  autoFocus
                />
                {loginError && <p className="text-red-500 text-[10px] font-bold uppercase text-center mt-2 tracking-widest">{loginError}</p>}
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-lg text-xs font-black uppercase tracking-widest transition-all">Verify Identity</button>
                <button type="button" onClick={() => { setShowLogin(false); setLoginError(""); setPassword(""); }} className="w-full text-white/20 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors py-4">Return</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddForm && (
        <AddPlayerForm
          activeSubjectId={activeSubjectId}
          onAdd={handleAddPlayer}
          onClose={() => { setShowAddForm(false); setPlayerToEdit(null); }}
          playerToEdit={playerToEdit}
        />
      )}

      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteConfirmId(null)} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="relative w-full max-w-sm bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-8 text-center space-y-6">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto"><Trash2 className="w-8 h-8 text-red-500" /></div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-white uppercase">Xác nhận xóa?</h3>
                <p className="text-sm text-white/50">Hành động này không thể hoàn tác.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirmId(null)} className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 text-white text-xs font-black rounded-xl uppercase tracking-widest">Hủy</button>
                <button onClick={confirmDelete} className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white text-xs font-black rounded-xl uppercase tracking-widest shadow-lg shadow-red-500/20">Xóa Ngay</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {selectedPlayer && <PlayerModal player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />}

      <AnimatePresence>
        {copyToast && (
          <motion.div initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.95 }} className="fixed top-6 right-6 z-[250] bg-zinc-950/95 border border-indigo-500/30 text-white px-5 py-3.5 rounded-xl shadow-2xl flex flex-col gap-1.5 max-w-sm backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-xs font-black uppercase"><Check className="w-4 h-4 text-indigo-400" /><span>Thành công</span></div>
            <p className="text-[11px] text-white/60 font-semibold">{copyToast}</p>
            <div className="w-full h-0.5 bg-white/5 rounded-full overflow-hidden mt-1">
              <motion.div initial={{ width: "100%" }} animate={{ width: "0%" }} transition={{ duration: 2.5, ease: "linear" }} className="h-full bg-indigo-500" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
