import { SUBJECTS, Subject } from "../types";
import { 
  Sigma, BookOpen, Languages, Dna, Atom, FlaskConical, Globe, History, Code, Trophy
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

interface SubjectTabsProps {
  activeSubjectId: string;
  onSubjectChange: (id: string) => void;
}

export const SubjectTabs = ({ activeSubjectId, onSubjectChange }: SubjectTabsProps) => {
  return (
    <div className="flex gap-1 p-2 bg-[#0c0c0e] overflow-x-auto no-scrollbar border-b border-white/5 shrink-0 justify-center">
      {SUBJECTS.map((subject) => {
        const Icon = SUBJECT_ICONS[subject.id] || BookOpen;
        const isActive = activeSubjectId === subject.id;
        return (
          <button
            key={subject.id}
            onClick={() => onSubjectChange(subject.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded transition-all duration-200 border-b-2 ${
              isActive
                ? "bg-[#1c1c20] text-white"
                : "bg-transparent border-transparent text-white/30 hover:text-white/60"
            }`}
            style={isActive ? { borderColor: subject.color } : {}}
          >
            <Icon 
              className={`w-5 h-5`} 
              style={isActive ? { color: subject.color } : {}}
            />
            <span className="text-[11px] font-bold uppercase tracking-widest whitespace-nowrap">
              {subject.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};
