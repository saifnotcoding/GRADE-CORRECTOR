import React, { useState } from 'react';
import { Trash2, ChevronRight, Trophy, Search, User, Medal } from 'lucide-react';
import { Student } from '../types';

interface StudentListProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
}

export const StudentList: React.FC<StudentListProps> = ({ students, onSelectStudent, onDeleteStudent }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredStudents = students
    .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.includes(searchTerm))
    .sort((a, b) => b.totalScore - a.totalScore); // Sort by total score descending

  const handleDeleteConfirm = () => {
    if (deleteId) {
      onDeleteStudent(deleteId);
      setDeleteId(null);
    }
  };

  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-zinc-500 space-y-6 animate-fade-in">
        <div className="w-24 h-24 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800">
            <User size={32} className="opacity-20" />
        </div>
        <p className="text-sm font-medium tracking-wide uppercase">No students recorded</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-28 animate-fade-in">
      <div className="sticky top-0 z-20 bg-black/80 backdrop-blur-xl py-4 space-y-4 -mx-6 px-6 border-b border-white/5">
        <h2 className="text-2xl font-bold text-white tracking-tight mt-2">Leaderboard</h2>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-white transition-colors" size={18} />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3.5 glass-input rounded-xl text-zinc-200 placeholder-zinc-600 outline-none text-sm font-medium"
          />
        </div>
      </div>

      <div className="grid gap-3">
        {filteredStudents.map((student, index) => {
            let rankColor = "text-zinc-500 bg-zinc-900 border-zinc-800";
            let rankIcon = <span className="text-xs font-bold font-mono">#{index + 1}</span>;

            // Metallic Gradients for Ranks
            if (index === 0) {
                rankColor = "text-amber-200 bg-gradient-to-br from-amber-500/20 to-amber-900/20 border-amber-500/30";
                rankIcon = <Trophy size={16} fill="currentColor" className="text-amber-200" />;
            } else if (index === 1) {
                rankColor = "text-slate-200 bg-gradient-to-br from-slate-400/20 to-slate-800/20 border-slate-400/30";
                rankIcon = <Medal size={16} className="text-slate-300" />;
            } else if (index === 2) {
                rankColor = "text-orange-200 bg-gradient-to-br from-orange-700/20 to-orange-900/20 border-orange-600/30";
                rankIcon = <Medal size={16} className="text-orange-300" />;
            }

            return (
              <div
                key={student.id}
                style={{ animationDelay: `${index * 50}ms` }}
                className="group relative glass-panel rounded-xl p-4 transition-all duration-300 hover:bg-zinc-800/40 active:scale-[0.99] animate-slide-up border border-white/5 hover:border-white/10"
              >
                <div className="flex items-center gap-4" onClick={() => onSelectStudent(student)}>
                  <div className={`
                    flex items-center justify-center w-10 h-10 rounded-full border ${rankColor}
                  `}>
                    {rankIcon}
                  </div>
                  
                  <div className="flex-1 min-w-0 py-1">
                    <h3 className="text-zinc-100 font-semibold truncate tracking-tight">{student.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium mt-0.5">
                      <span className="bg-zinc-900 px-1.5 py-0.5 rounded text-[10px] border border-zinc-800">ID: {student.id}</span>
                      <span className="w-1 h-1 rounded-full bg-zinc-700"></span>
                      <span>{student.examsTaken} {student.examsTaken === 1 ? 'Scan' : 'Scans'}</span>
                    </div>
                  </div>

                  <div className="text-right mr-2 flex flex-col items-end">
                    <div className="text-lg font-bold text-white tracking-tight">{student.totalScore}</div>
                    <div className="text-[10px] text-zinc-600 uppercase font-bold tracking-wider">Points</div>
                  </div>

                  <ChevronRight className="text-zinc-700 group-hover:text-white transition-colors" size={18} />
                </div>

                <button
                   onClick={(e) => { e.stopPropagation(); setDeleteId(student.id); }}
                   className="absolute -top-2 -right-2 p-2 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-500 hover:text-red-400 hover:border-red-500/30 opacity-0 group-hover:opacity-100 transition-all shadow-lg scale-75 group-hover:scale-100"
                >
                    <Trash2 size={14} />
                </button>
              </div>
            );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6 animate-fade-in">
            <div className="bg-zinc-900 p-6 rounded-3xl max-w-xs w-full space-y-6 shadow-2xl animate-slide-up border border-white/10">
                <div className="space-y-2 text-center">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 text-white">
                        <Trash2 size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-white">Delete Student?</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                        This will permanently remove the student and their entire exam history.
                    </p>
                </div>
                <div className="flex flex-col gap-3">
                    <button 
                        onClick={handleDeleteConfirm}
                        className="w-full py-3.5 rounded-xl bg-white text-black font-bold hover:bg-zinc-200 transition-colors"
                    >
                        Delete Forever
                    </button>
                    <button 
                        onClick={() => setDeleteId(null)}
                        className="w-full py-3.5 rounded-xl bg-transparent hover:bg-zinc-800 text-zinc-400 font-medium transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};