import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  Bell,
  Award,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await apiRequest('/student/dashboard');
        setData(response);
      } catch (err) {
        setError(err.message || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-500 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Loading your academic records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto mt-8 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <p className="text-sm font-medium">{error}</p>
      </div>
    );
  }

  const { summary, courses, recentAttendance, announcements } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your enrolled courses, attendance standing, and campus announcements.
          </p>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 self-start">
          Semester Active • Student Portal
        </span>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Enrolled Courses
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">
              {summary.enrolledCount}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Total Credits
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">
              {summary.totalCredits}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div
            className={`h-11 w-11 rounded-xl flex items-center justify-center ${
              summary.overallAttendance >= 75
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-amber-50 text-amber-600'
            }`}
          >
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Overall Attendance
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">
              {summary.overallAttendance}%
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Campus Notices
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">
              {summary.announcementsCount}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Enrolled Courses & Attendance Bars (2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-indigo-600" />
                Enrolled Courses & Attendance
              </h2>
              <span className="text-xs text-slate-400">Minimum required: 75%</span>
            </div>

            <div className="space-y-4">
              {courses.map((course) => {
                const healthy = course.attendancePercentage >= 75;
                return (
                  <div
                    key={course.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-indigo-100 text-indigo-700">
                            {course.code}
                          </span>
                          <h3 className="font-semibold text-slate-900 text-sm">
                            {course.title}
                          </h3>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {course.facultyName} • {course.department} • {course.credits} Credits
                        </p>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <span className="text-xs text-slate-500">
                          {course.attendedClasses}/{course.totalClasses} classes
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            healthy
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {course.attendancePercentage}%
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          healthy ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${course.attendancePercentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Attendance Log */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
              <CalendarCheck className="h-4 w-4 text-indigo-600" />
              Recent Attendance Activity
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 px-4">Course</th>
                    <th className="py-2.5 pl-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentAttendance.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">
                        {log.date}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-800 mr-2">
                          {log.course_code}
                        </span>
                        <span className="text-slate-600">{log.course_title}</span>
                      </td>
                      <td className="py-3 pl-4 text-right">
                        {log.status === 'present' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Present
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                            <XCircle className="h-3.5 w-3.5" />
                            Absent
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Campus Announcements (1 Column) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-fit">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-5">
            <Bell className="h-4 w-4 text-indigo-600" />
            Campus Announcements
          </h2>

          <div className="space-y-4">
            {announcements.map((notice) => (
              <div
                key={notice.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-violet-100 text-violet-700">
                    {notice.category}
                  </span>
                  <span className="text-xs text-slate-400">{notice.created_at}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{notice.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {notice.content}
                </p>
                <p className="text-[11px] font-medium text-slate-400 pt-1">
                  Posted by {notice.author_name || 'Faculty'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}