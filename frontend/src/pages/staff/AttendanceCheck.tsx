import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import { ClipboardCheck, Calendar, UserCheck, RefreshCw } from 'lucide-react';

interface Student {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface Subject {
  _id: string;
  code: string;
  name: string;
}

const AttendanceCheck: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceSheet, setAttendanceSheet] = useState<{ [studentId: string]: 'present' | 'absent' | 'late' }>({});
  const [loading, setLoading] = useState(false);

  const fetchRosters = async () => {
    try {
      const subjectsRes = await api.get('/academic/subjects');
      setSubjects(subjectsRes.data || []);
      
      const usersRes = await api.get('/notice/users/all');
      setStudents(usersRes.data?.filter((u: any) => u.role === 'student') || []);
    } catch (err) {
      toast.error('Failed to load subject and student rosters');
    }
  };

  useEffect(() => {
    fetchRosters();
  }, []);

  const handleStatusChange = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setAttendanceSheet((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleSubmitAttendance = async () => {
    if (!selectedSubject) {
      toast.error('Please select a subject first');
      return;
    }

    const unMarked = students.filter((s) => !attendanceSheet[s._id]);
    if (unMarked.length > 0) {
      toast.error(`Please mark attendance for all students (${unMarked.length} left)`);
      return;
    }

    setLoading(true);
    try {
      // Loop and submit to backend (logAttendance handles upserts)
      for (const student of students) {
        await api.post('/academic/attendance', {
          studentId: student._id,
          subjectId: selectedSubject,
          date: selectedDate,
          status: attendanceSheet[student._id],
        });
      }
      toast.success('Daily attendance submitted successfully!');
    } catch (err) {
      toast.error('Failed to log attendance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Attendance Roster Check</h1>
        <p className="text-sm text-slate-500">Record classroom presence and track student compliance details.</p>
      </div>

      {/* Select Subject and Date Bar */}
      <div className="glass-card rounded-2xl p-6 border border-slate-100/60 bg-white grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm items-end">
        <div>
          <label className="text-[10px] font-bold text-slate-450 uppercase mb-1.5 block">Select Subject</label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-slate-800"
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
          <label className="text-[10px] font-bold text-slate-450 uppercase mb-1.5 block">Date of Lecture</label>
          <div className="relative">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-slate-850"
            />
          </div>
        </div>

        <button
          onClick={handleSubmitAttendance}
          disabled={loading || !selectedSubject}
          className="bg-slate-900 hover:bg-black disabled:bg-slate-300 text-white py-2.5 rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer h-[42px]"
        >
          <ClipboardCheck className="h-4 w-4" />
          Submit Attendance
        </button>
      </div>

      {/* Students List */}
      <div className="glass-card rounded-2xl p-6 border border-slate-100/60 bg-white space-y-4 shadow-sm">
        <h3 className="font-semibold text-slate-800 text-sm">Classroom Students</h3>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-semibold uppercase border-b border-slate-100">
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3 text-center">Present</th>
                <th className="px-4 py-3 text-center">Late</th>
                <th className="px-4 py-3 text-center">Absent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-slate-400">
                    No students found.
                  </td>
                </tr>
              ) : (
                students.map((stud) => (
                  <tr key={stud._id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-semibold text-slate-850">
                      {stud.firstName} {stud.lastName}
                    </td>
                    <td className="px-4 py-3">{stud.email}</td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="radio"
                        name={`att-${stud._id}`}
                        checked={attendanceSheet[stud._id] === 'present'}
                        onChange={() => handleStatusChange(stud._id, 'present')}
                        className="h-4 w-4 text-emerald-600 border-slate-300 focus:ring-emerald-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="radio"
                        name={`att-${stud._id}`}
                        checked={attendanceSheet[stud._id] === 'late'}
                        onChange={() => handleStatusChange(stud._id, 'late')}
                        className="h-4 w-4 text-amber-500 border-slate-300 focus:ring-amber-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="radio"
                        name={`att-${stud._id}`}
                        checked={attendanceSheet[stud._id] === 'absent'}
                        onChange={() => handleStatusChange(stud._id, 'absent')}
                        className="h-4 w-4 text-rose-600 border-slate-300 focus:ring-rose-500 cursor-pointer"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceCheck;
