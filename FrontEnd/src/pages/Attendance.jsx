import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import {
  FaCheck,
  FaTimes,
  FaCalendarDay,
  FaSyncAlt,
  FaUsers,
  FaUserCheck,
  FaUserTimes,
  FaClock,
  FaFileAlt,
} from "react-icons/fa";

function Attendance() {
  const [activeTab, setActiveTab] = useState("record");
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [students, setStudents] = useState([]);
  const [dailyReport, setDailyReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);

  const selectedMonth = Number(selectedDate.split("-")[1]);
  const selectedYear = Number(selectedDate.split("-")[0]);

  function getToday() {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().split("T")[0];
  }

  function formatDateForApi(dateValue) {
    const [year, month, day] = dateValue.split("-");
    return `${Number(day)}-${Number(month)}-${year}`;
  }

  function apiError(error, fallback = "حدث خطأ غير متوقع") {
    return error.response?.data || fallback;
  }

  const loadGroups = async () => {
    try {
      const response = await api.get("/Group");
      const data = Array.isArray(response.data) ? response.data : [];
      setGroups(data);

      if (data.length > 0 && !selectedGroupId) {
        setSelectedGroupId(data[0].id);
      }
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "تعذر تحميل المجموعات"), "error");
    }
  };

  const loadAttendance = async () => {
    if (!selectedGroupId) return;

    try {
      setLoading(true);

      const response = await api.get(
        `/Attendance/group/${selectedGroupId}/date/${formatDateForApi(selectedDate)}`
      );

      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "تعذر تحميل الحضور"), "error");
    } finally {
      setLoading(false);
    }
  };

  const loadDailyReport = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        `/Attendance/daily-report/${formatDateForApi(selectedDate)}`
      );

      setDailyReport(response.data);
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "تعذر تحميل التقرير اليومي"), "error");
    } finally {
      setLoading(false);
    }
  };

  const loadMonthlyReport = async () => {
    if (!selectedGroupId) return;

    try {
      setLoading(true);

      const response = await api.get(
        `/Attendance/monthly-absence-report?groupId=${selectedGroupId}&month=${selectedMonth}&year=${selectedYear}`
      );

      setMonthlyReport(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "تعذر تحميل التقرير الشهري"), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  useEffect(() => {
    if (!selectedGroupId) return;

    if (activeTab === "record") loadAttendance();
    if (activeTab === "daily") loadDailyReport();
    if (activeTab === "monthly") loadMonthlyReport();
  }, [selectedGroupId, selectedDate, activeTab]);

  const counts = useMemo(() => {
    const present = students.filter((s) => s.status === "Present").length;
    const absent = students.filter((s) => s.status === "Absent").length;
    const pending = students.filter((s) => s.status === "Pending").length;

    return {
      total: students.length,
      present,
      absent,
      pending,
    };
  }, [students]);

  const bulkAttendance = async (isPresent) => {
    if (!selectedGroupId) {
      Swal.fire("اختر المجموعة", "يرجى اختيار مجموعة أولاً", "warning");
      return;
    }

    try {
      setLoading(true);

      await api.post("/Attendance/bulk", {
        groupId: Number(selectedGroupId),
        date: `${selectedDate}T00:00:00`,
        isPresent,
      });

      Swal.fire({
        icon: "success",
        title: isPresent ? "تم تسجيل الجميع حضور" : "تم تسجيل الجميع غياب",
        timer: 1200,
        showConfirmButton: false,
      });

      await loadAttendance();
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "فشل تسجيل الحضور الجماعي"), "error");
    } finally {
      setLoading(false);
    }
  };

  const updateStudentAttendance = async (student, isPresent) => {
    try {
      setSavingId(student.studentId);

      if (student.attendanceId) {
        await api.put(`/Attendance/${student.attendanceId}`, {
          id: student.attendanceId,
          studentId: student.studentId,
          date: `${selectedDate}T00:00:00`,
          isPresent,
        });
      } else {
        await api.post("/Attendance", {
          studentId: student.studentId,
          date: `${selectedDate}T00:00:00`,
          isPresent,
        });
      }

      await loadAttendance();
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "تعذر حفظ الحضور"), "error");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div dir="rtl" className="space-y-6">
      <Header
        groups={groups}
        selectedGroupId={selectedGroupId}
        setSelectedGroupId={setSelectedGroupId}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        refresh={() => {
          if (activeTab === "record") loadAttendance();
          if (activeTab === "daily") loadDailyReport();
          if (activeTab === "monthly") loadMonthlyReport();
        }}
      />

      <div className="flex flex-wrap gap-3">
        <TabButton active={activeTab === "record"} onClick={() => setActiveTab("record")}>
          تسجيل الحضور
        </TabButton>

        <TabButton active={activeTab === "daily"} onClick={() => setActiveTab("daily")}>
          التقرير اليومي
        </TabButton>

        <TabButton active={activeTab === "monthly"} onClick={() => setActiveTab("monthly")}>
          التقرير الشهري
        </TabButton>
      </div>

      {activeTab === "record" && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Stat title="إجمالي الطلاب" value={counts.total} icon={<FaUsers />} />
            <Stat title="الحاضرون" value={counts.present} color="green" icon={<FaUserCheck />} />
            <Stat title="الغائبون" value={counts.absent} color="red" icon={<FaUserTimes />} />
            <Stat title="قيد الانتظار" value={counts.pending} color="yellow" icon={<FaClock />} />
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-white">تسجيل جماعي</h2>
              <p className="text-sm text-slate-400">
                سجّل حالة المجموعة كاملة، ثم عدّل حالة أي طالب بشكل منفصل.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => bulkAttendance(true)}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl bg-green-500 px-4 py-3 font-semibold text-white transition hover:bg-green-600 disabled:opacity-50"
              >
                <FaCheck />
                الجميع حاضر
              </button>

              <button
                onClick={() => bulkAttendance(false)}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-3 font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                <FaTimes />
                الجميع غائب
              </button>
            </div>
          </div>

          <AttendanceTable
            loading={loading}
            students={students}
            savingId={savingId}
            onUpdate={updateStudentAttendance}
          />
        </>
      )}

      {activeTab === "daily" && <DailyReport loading={loading} report={dailyReport} />}

      {activeTab === "monthly" && <MonthlyReport loading={loading} report={monthlyReport} />}
    </div>
  );
}

function Header({
  groups,
  selectedGroupId,
  setSelectedGroupId,
  selectedDate,
  setSelectedDate,
  refresh,
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-3xl font-bold text-white">الحضور والغياب</h1>
        <p className="mt-2 text-slate-400">
          إدارة حضور الطلاب حسب المجموعة والتاريخ والتقارير.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <select
          value={selectedGroupId}
          onChange={(e) => setSelectedGroupId(e.target.value)}
          className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none"
        >
          <option value="">اختر المجموعة</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name || group.groupName || `المجموعة ${group.id}`}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-white">
          <FaCalendarDay className="text-blue-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent outline-none"
          />
        </label>

        <button
          onClick={refresh}
          className="flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 font-semibold text-white transition hover:bg-slate-700"
        >
          <FaSyncAlt />
          تحديث
        </button>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl px-5 py-3 font-semibold transition ${
        active
          ? "bg-blue-500 text-white"
          : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
      }`}
    >
      {children}
    </button>
  );
}

function Stat({ title, value, icon, color = "blue" }) {
  const colors = {
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    green: "border-green-500/30 bg-green-500/10 text-green-300",
    red: "border-red-500/30 bg-red-500/10 text-red-300",
    yellow: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border p-5 ${colors[color]}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-slate-400">{title}</span>
        <span>{icon}</span>
      </div>

      <h2 className="text-3xl font-bold text-white">{value}</h2>
    </motion.div>
  );
}

function AttendanceTable({ loading, students, savingId, onUpdate }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      {loading ? (
        <div className="p-10 text-center text-slate-400">جاري تحميل الطلاب...</div>
      ) : students.length === 0 ? (
        <div className="p-10 text-center text-slate-400">
          لا يوجد طلاب في هذه المجموعة.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="bg-slate-800 text-sm text-slate-300">
              <tr>
                <th className="p-4 text-right">الطالب</th>
                <th className="p-4 text-right">الهاتف</th>
                <th className="p-4 text-center">الحالة</th>
                <th className="p-4 text-center">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => (
                <tr
                  key={student.studentId}
                  className="border-t border-slate-800 hover:bg-slate-800/50"
                >
                  <td className="p-4 font-semibold text-white">
                    {student.studentName}
                  </td>

                  <td className="p-4 text-slate-400">
                    {student.phone || "لا يوجد هاتف"}
                  </td>

                  <td className="p-4 text-center">
                    <StatusBadge status={student.status} />
                  </td>

                  <td className="p-4">
                    <div className="flex justify-center gap-3">
                      <button
                        disabled={savingId === student.studentId}
                        onClick={() => onUpdate(student, true)}
                        className="rounded-xl bg-green-500 p-3 text-white transition hover:bg-green-600 disabled:opacity-50"
                        title="تسجيل حضور"
                      >
                        <FaCheck />
                      </button>

                      <button
                        disabled={savingId === student.studentId}
                        onClick={() => onUpdate(student, false)}
                        className="rounded-xl bg-red-500 p-3 text-white transition hover:bg-red-600 disabled:opacity-50"
                        title="تسجيل غياب"
                      >
                        <FaTimes />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const arabicStatus = {
    Present: "حاضر",
    Absent: "غائب",
    Pending: "قيد الانتظار",
  };

  const styles = {
    Present: "bg-green-500/15 text-green-300",
    Absent: "bg-red-500/15 text-red-300",
    Pending: "bg-yellow-500/15 text-yellow-300",
  };

  return (
    <span
      className={`inline-flex min-w-28 justify-center rounded-xl px-4 py-2 text-sm font-semibold ${
        styles[status] || styles.Pending
      }`}
    >
      {arabicStatus[status] || "قيد الانتظار"}
    </span>
  );
}

function DailyReport({ loading, report }) {
  if (loading) return <Panel>جاري تحميل التقرير اليومي...</Panel>;
  if (!report) return <Panel>لا يوجد تقرير معروض.</Panel>;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ReportList
        title={`الطلاب الحاضرون (${report.presentCount || 0})`}
        color="green"
        items={report.present || []}
      />

      <ReportList
        title={`الطلاب الغائبون (${report.absentCount || 0})`}
        color="red"
        items={report.absent || []}
      />
    </div>
  );
}

function ReportList({ title, items, color }) {
  const borderColor = color === "green" ? "border-green-500/30" : "border-red-500/30";

  return (
    <div className={`rounded-2xl border ${borderColor} bg-slate-900`}>
      <div className="border-b border-slate-800 p-5">
        <h2 className="font-semibold text-white">{title}</h2>
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center text-slate-400">لا توجد بيانات.</div>
      ) : (
        <div className="divide-y divide-slate-800">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4">
              <span className="font-medium text-white">{item.studentName}</span>
              <span className="text-sm text-slate-400">رقم الطالب: {item.studentId}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MonthlyReport({ loading, report }) {
  if (loading) return <Panel>جاري تحميل التقرير الشهري...</Panel>;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div className="flex items-center gap-3 border-b border-slate-800 p-5">
        <FaFileAlt className="text-blue-400" />
        <h2 className="font-semibold text-white">تقرير الغياب الشهري</h2>
      </div>

      {report.length === 0 ? (
        <div className="p-10 text-center text-slate-400">
          لا توجد سجلات غياب لهذا الشهر.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="bg-slate-800 text-sm text-slate-300">
              <tr>
                <th className="p-4 text-right">الطالب</th>
                <th className="p-4 text-center">إجمالي أيام الغياب</th>
                <th className="p-4 text-right">تواريخ الغياب</th>
              </tr>
            </thead>

            <tbody>
              {report.map((item) => (
                <tr key={item.studentId} className="border-t border-slate-800">
                  <td className="p-4 font-semibold text-white">{item.studentName}</td>

                  <td className="p-4 text-center">
                    <span className="rounded-xl bg-red-500/15 px-4 py-2 font-semibold text-red-300">
                      {item.totalAbsentDays}
                    </span>
                  </td>

                  <td className="p-4 text-slate-400">
                    {item.absentDates?.length
                      ? item.absentDates
                          .map((date) => new Date(date).toLocaleDateString("ar"))
                          .join("، ")
                      : "لا يوجد غياب"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Panel({ children }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
      {children}
    </div>
  );
}

export default Attendance;