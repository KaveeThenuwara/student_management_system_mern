import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import { GraduationCap, BookOpen, Plus, ClipboardList, RefreshCw } from 'lucide-react';

interface Student {
  _id: string;
  firstName: string;
  lastName: string;
}

interface Subject {
  _id: string;
  code: string;
  name: string;
}

interface Exam {
  _id: string;
  title: string;
  totalMarks: number;
}

const MarksInput: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  // Selected State
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedExam, setSelectedExam] = useState('');

  // Exam Creator State
  const [examTitle, setExamTitle] = useState('');
  const [examType, setExamType] = useState('midterm');
  const [totalMarks, setTotalMarks] = useState(100);
  const [weightage, setWeightage] = useState(30);

  // Marks sheets state
  const [marksSheet, setMarksSheet] = useState<{ [studentId: string]: { marks: number; remarks: string } }>({});
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const subjectsRes = await api.get('/academic/subjects');
      setSubjects(subjectsRes.data || []);

      const usersRes = await api.get('/notice/users/all');
      setStudents(usersRes.data?.filter((u: any) => u.role === 'student') || []);
    } catch (err) {
      toast.error('Failed to load subjects and student rosters');
    }
  };

  const fetchExams = async (subId: string) => {
    if (!subId) return;
    try {
      const res = await api.get(`/academic/exams/subject/${subId}`);
      setExams(res.data || []);
    } catch (err) {
      toast.error('Failed to load exam structures');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      fetchExams(selectedSubject);
    }
  }, [selectedSubject]);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject) {
      toast.error('Select a subject first');
      return;
    }

    try {
      await api.post('/academic/exams', {
        subjectId: selectedSubject,
        title: examTitle,
        type: examType,
        date: new Date(),
        totalMarks,
        weightage,
      });
      toast.success('Exam structure created successfully!');
      setExamTitle('');
      fetchExams(selectedSubject);
    } catch (err) {
      toast.error('Failed to create exam');
    }
  };

  const handleMarkChange = (studentId: string, value: string, field: 'marks' | 'remarks') => {
    setMarksSheet((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: field === 'marks' ? Number(value) : value,
      },
    }));
  };

  const handlePublishGrades = async () => {
    if (!selectedSubject || !selectedExam) {
      toast.error('Please select both Subject and Exam structure');
      return;
    }

    const unEvaluated = students.filter((s) => !marksSheet[s._id] || typeof marksSheet[s._id].marks !== 'number');
    if (unEvaluated.length > 0) {
      toast.error(`Please input marks for all students (${unEvaluated.length} left)`);
      return;
    }

    setLoading(true);
    try {
      for (const student of students) {
        await api.post('/academic/marks/publish', {
          studentId: student._id,
          examId: selectedExam,
          subjectId: selectedSubject,
          marksObtained: marksSheet[student._id].marks,
          remarks: marksSheet[student._id].remarks || 'Graded successfully',
        });
      }
      toast.success('Grades calculated and published successfully!');
    } catch (err) {
      toast.error('Failed to publish grades');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Academic Grading Center</h1>
        <p className="text-sm text-slate-500">Create quiz/exam headers, evaluate class sheets, and post results.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Exam Creator Form */}
        <div className="glass-card rounded-2xl p-6 border border-slate-100/60 bg-white space-y-4 shadow-sm h-fit">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Plus className="h-5 w-5 text-indigo-650" />
            <h3 className="font-semibold text-slate-800 text-sm">Add Exam Structure</h3>
          </div>

          <form onSubmit={handleCreateExam} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Subject</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
              >
                <option value="">-- Choose Subject --</option>
                {subjects.map((sub) => (
                  <option key={sub._id} value={sub._id}>
                    {sub.code} - {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Exam Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Midterm 1"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Total Marks</label>
                <input
                  type="number"
                  required
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Weightage (%)</label>
                <input
                  type="number"
                  required
                  value={weightage}
                  onChange={(e) => setWeightage(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white py-2.5 rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Build Exam Header
            </button>
          </form>
        </div>

        {/* Input Grades Table */}
        <div className="glass-card rounded-2xl p-6 border border-slate-100/60 bg-white space-y-4 lg:col-span-2 shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-semibold text-slate-800 text-sm">Grading Worksheet</h3>
            <div className="flex gap-2">
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                disabled={!selectedSubject}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-1.5 text-xs focus:outline-none focus:border-sky-500"
              >
                <option value="">-- Select Exam structure --</option>
                {exams.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    {ex.title} (Max: {ex.totalMarks})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold uppercase border-b border-slate-100">
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3 w-32">Marks Obtained</th>
                  <th className="px-4 py-3">Remarks / Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {students.map((stud) => (
                  <tr key={stud._id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-semibold text-slate-850">
                      {stud.firstName} {stud.lastName}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        placeholder="0"
                        min="0"
                        value={marksSheet[stud._id]?.marks ?? ''}
                        onChange={(e) => handleMarkChange(stud._id, e.target.value, 'marks')}
                        className="w-24 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        placeholder="Good effort"
                        value={marksSheet[stud._id]?.remarks ?? ''}
                        onChange={(e) => handleMarkChange(stud._id, e.target.value, 'remarks')}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handlePublishGrades}
              disabled={loading || !selectedExam}
              className="bg-slate-900 hover:bg-black disabled:bg-slate-300 text-white px-6 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <GraduationCap className="h-4 w-4" />
              Publish Exam Results
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MarksInput;
