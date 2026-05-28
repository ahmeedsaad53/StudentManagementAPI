import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  FaUsers,
  FaLayerGroup,
  FaClipboardCheck,
  FaUserPlus,
  FaPlus,
  FaSearch,
  FaFileExport,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaChartLine,
} from "react-icons/fa";

function Dashboard() {
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [studentDetails, setStudentDetails] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
const [suggestedAbsentees, setSuggestedAbsentees] = useState([]);
const [payments, setPayments] = useState([]);
  const todayKey = new Date().toISOString().split("T")[0];

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(`dashboard_absentees_${selectedGroupId}`);
    setSuggestedAbsentees(saved ? JSON.parse(saved) : []);
  }, [selectedGroupId]);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const [studentsRes, groupsRes, attendanceRes, paymentsRes] = await Promise.all([
        api.get("/Student"),
       api.get("/Group"),
       api.get("/Attendance/today"),
       api.get("/Payment"),
       ]);

      const studentsData = Array.isArray(studentsRes.data) ? studentsRes.data : [];

      setStudents(studentsData);
      setGroups(Array.isArray(groupsRes.data) ? groupsRes.data : []);
      setTodayAttendance(Array.isArray(attendanceRes.data) ? attendanceRes.data : []);
      setPayments(Array.isArray(paymentsRes.data) ? paymentsRes.data : []);
      const details = await Promise.all(
        studentsData.map((student) =>
          api
            .get(`/Student/details/${student.id}`)
            .then((res) => res.data)
            .catch(() => null)
        )
      );

      setStudentDetails(details.filter(Boolean));
    } finally {
      setLoading(false);
    }
  };

  const groupName = (groupId) => {
    const group = groups.find((item) => Number(item.id) === Number(groupId));
    return group?.name || group?.groupName || `المجموعة ${groupId}`;
  };

  const todayByStudent = useMemo(() => {
    return todayAttendance.reduce((map, record) => {
      map[record.studentId] = record;
      return map;
    }, {});
  }, [todayAttendance]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesGroup =
        selectedGroupId === "all" || Number(student.groupId) === Number(selectedGroupId);

      const text = `${student.id} ${student.name}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());

      const record = todayByStudent[student.id];
      const status = !record ? "pending" : record.isPresent ? "present" : "absent";
      const matchesStatus = statusFilter === "all" || status === statusFilter;

      return matchesGroup && matchesSearch && matchesStatus;
    });
  }, [students, selectedGroupId, search, statusFilter, todayByStudent]);
      const currentDate = new Date();

const monthlyMoney = payments
  .filter((payment) => {
    const date = new Date(payment.paidAt);

    return (
      date.getMonth() === currentDate.getMonth() &&
      date.getFullYear() === currentDate.getFullYear()
    );
  })
  .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

const schoolYearMoney = payments.reduce(
  (sum, payment) => sum + Number(payment.amount || 0),
  0
);

  const presentCount = todayAttendance.filter((item) => item.isPresent).length;
  const absentCount = todayAttendance.filter((item) => !item.isPresent).length;

  const todayRate =
    presentCount + absentCount > 0
      ? Math.round((presentCount / (presentCount + absentCount)) * 100)
      : 0;

  const monthlyRate = useMemo(() => {
    const now = new Date();
    let present = 0;
    let total = 0;

    studentDetails.forEach((student) => {
      (student.attendance || []).forEach((record) => {
        const date = new Date(record.date);

        if (date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()) {
          total += 1;
          if (record.isPresent) present += 1;
        }
      });
    });

    return total > 0 ? Math.round((present / total) * 100) : 0;
  }, [studentDetails]);

  const trendData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));

      return {
        key: date.toISOString().split("T")[0],
        label: date.toLocaleDateString("ar", { weekday: "short" }),
        present: 0,
        absent: 0,
      };
    });

    studentDetails.forEach((student) => {
      (student.attendance || []).forEach((record) => {
        const key = new Date(record.date).toISOString().split("T")[0];
        const day = days.find((item) => item.key === key);

        if (!day) return;

        if (record.isPresent) day.present += 1;
        else day.absent += 1;
      });
    });

    return days;
  }, [studentDetails]);

  const recentActivity = useMemo(() => {
    return studentDetails
      .flatMap((student) =>
        (student.attendance || []).map((record) => ({
          ...record,
          studentName: student.name,
          groupId: student.groupId,
        }))
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);
  }, [studentDetails]);

  const absenceAlerts = useMemo(() => {
    return studentDetails
      .map((student) => {
        const records = student.attendance || [];
        const absent = records.filter((record) => !record.isPresent).length;
        const rate = records.length > 0 ? Math.round((absent / records.length) * 100) : 0;

        return {
          ...student,
          absent,
          total: records.length,
          absenceRate: rate,
        };
      })
      .filter((student) => student.total >= 3 && student.absenceRate > 20)
      .sort((a, b) => b.absenceRate - a.absenceRate)
      .slice(0, 5);
  }, [studentDetails]);

  const selectedGroupStudents = students.filter(
    (student) => selectedGroupId !== "all" && Number(student.groupId) === Number(selectedGroupId)
  );

  const toggleSuggestedAbsentee = (studentId) => {
    const next = suggestedAbsentees.includes(studentId)
      ? suggestedAbsentees.filter((id) => id !== studentId)
      : [...suggestedAbsentees, studentId];

    setSuggestedAbsentees(next);
    localStorage.setItem(`dashboard_absentees_${selectedGroupId}`, JSON.stringify(next));
  };

  const exportCsv = () => {
    const rows = [
      ["رقم الطالب", "اسم الطالب", "المجموعة", "حالة اليوم"],
      ...filteredStudents.map((student) => {
        const record = todayByStudent[student.id];
        const status = !record ? "قيد الانتظار" : record.isPresent ? "حاضر" : "غائب";

        return [student.id, student.name, groupName(student.groupId), status];
      }),
    ];

    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `attendance-${todayKey}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const pieData = [
    { name: "الحاضرون", value: presentCount },
    { name: "الغائبون", value: absentCount },
  ];

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">لوحة التحكم</h1>
          <p className="mt-2 text-slate-400">
            نظرة عامة على الحضور، التنبيهات الذكية، التقارير، والإجراءات السريعة.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <QuickAction to="/attendance" icon={<FaClipboardCheck />} label="تسجيل الحضور" />
          <QuickAction to="/student-profile" icon={<FaChartLine />} label="عرض التقارير" />
          <QuickAction to="/students" icon={<FaUserPlus />} label="إضافة طالب" />
          <QuickAction to="/group" icon={<FaPlus />} label="إنشاء مجموعة" />
        </div>
      </div>

         <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          <StatCard
  title="إجمالي الطلاب"
  value={students.length}
  icon={<FaUsers />}
/>

<StatCard
  title="المجموعات"
  value={groups.length}
  icon={<FaLayerGroup />}
  color="purple"
/>

<StatCard
  title="نسبة حضور اليوم"
  value={`${todayRate}%`}
  icon={<FaCheckCircle />}
  color="green"
/>

<StatCard
  title="نسبة حضور الشهر"
  value={`${monthlyRate}%`}
  icon={<FaChartLine />}
  color="blue"
/>

<StatCard
  title="دخل الشهر"
  value={`${monthlyMoney.toLocaleString()} EGP`}
  icon={<FaChartLine />}
  color="green"
/>

<StatCard
  title="إجمالي السنة"
  value={`${schoolYearMoney.toLocaleString()} EGP`}
  icon={<FaChartLine />}
  color="purple"
/>  
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel title="اتجاهات الحضور">
          <div className="mb-4 flex flex-wrap gap-3">
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none"
            >
              <option value="all">كل المجموعات</option>

              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name || group.groupName || `المجموعة ${group.id}`}
                </option>
              ))}
            </select>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="label" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b" }} />
                <Line type="monotone" dataKey="present" name="الحاضرون" stroke="#22c55e" strokeWidth={3} />
                <Line type="monotone" dataKey="absent" name="الغائبون" stroke="#ef4444" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="ملخص حضور اليوم">
          <div className="grid gap-4 sm:grid-cols-2">
            <MiniStat label="الحاضرون" value={presentCount} color="green" icon={<FaCheckCircle />} />
            <MiniStat label="الغائبون" value={absentCount} color="red" icon={<FaTimesCircle />} />
          </div>

          <div className="mt-5 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={55} outerRadius={82}>
                  <Cell fill="#22c55e" />
                  <Cell fill="#ef4444" />
                </Pie>

                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel title="اقتراحات الحضور الذكية">
          {selectedGroupId === "all" ? (
            <EmptyText>اختر مجموعة لعرض اقتراحات الحضور الذكية.</EmptyText>
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-400">
                الاقتراح الافتراضي: تسجيل كل الطلاب حضور، ثم تحديد الغائبين فقط.
                يتم حفظ الاختيارات لهذه المجموعة لتسريع التسجيل لاحقًا.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {selectedGroupStudents.slice(0, 10).map((student) => {
                  const isAbsent = suggestedAbsentees.includes(student.id);

                  return (
                    <button
                      key={student.id}
                      onClick={() => toggleSuggestedAbsentee(student.id)}
                      className={`rounded-2xl border p-4 text-right transition hover:-translate-y-0.5 ${
                        isAbsent
                          ? "border-red-500/30 bg-red-500/10 text-red-300"
                          : "border-green-500/30 bg-green-500/10 text-green-300"
                      }`}
                    >
                      <div className="font-semibold">{student.name}</div>
                      <div className="mt-1 text-xs text-slate-400">
                        {isAbsent ? "سيتم تسجيله غائب" : "سيتم تسجيله حاضر"}
                      </div>
                    </button>
                  );
                })}
              </div>

              <Link
                to="/attendance"
                className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                المتابعة في صفحة الحضور
              </Link>
            </>
          )}
        </Panel>

        <Panel title="تنبيهات الغياب">
          {absenceAlerts.length === 0 ? (
            <EmptyText>لا توجد تنبيهات غياب عالية.</EmptyText>
          ) : (
            <div className="space-y-3">
              {absenceAlerts.map((student) => (
                <div
                  key={student.id}
                  className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">{student.name}</h3>
                      <p className="text-sm text-slate-400">
                        {groupName(student.groupId)} • غاب {student.absent} من {student.total}
                      </p>
                    </div>

                    <span className="rounded-xl bg-red-500/15 px-3 py-2 font-bold text-red-300">
                      {student.absenceRate}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="البحث والفلاتر">
        <div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <label className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
            <FaSearch className="text-slate-500" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالاسم أو رقم الطالب"
              className="w-full bg-transparent text-white outline-none"
            />
          </label>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none"
          >
            <option value="all">كل الحالات</option>
            <option value="present">حاضر</option>
            <option value="absent">غائب</option>
            <option value="pending">قيد الانتظار</option>
          </select>

          <button
            onClick={exportCsv}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            <FaFileExport />
            تصدير CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="bg-slate-800 text-sm text-slate-300">
              <tr>
                <th className="p-4 text-right">الطالب</th>
                <th className="p-4 text-right">المجموعة</th>
                <th className="p-4 text-center">حالة اليوم</th>
                <th className="p-4 text-center">الصف</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => {
                const record = todayByStudent[student.id];
                const status = !record ? "Pending" : record.isPresent ? "Present" : "Absent";

                return (
                  <tr key={student.id} className="border-t border-slate-800 hover:bg-slate-800/50">
                    <td className="p-4 font-semibold text-white">{student.name}</td>
                    <td className="p-4 text-slate-400">{groupName(student.groupId)}</td>
                    <td className="p-4 text-center">
                      <StatusBadge status={status} />
                    </td>
                    <td className="p-4 text-center text-slate-400">{student.gradeId}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel title="آخر النشاطات">
          {recentActivity.length === 0 ? (
            <EmptyText>لا توجد سجلات حضور حديثة.</EmptyText>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((item) => (
                <div
                  key={`${item.studentId}-${item.date}-${item.id}`}
                  className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <h3 className="font-semibold text-white">{item.studentName}</h3>
                    <p className="text-sm text-slate-400">
                      {groupName(item.groupId)} • {new Date(item.date).toLocaleString("ar")}
                    </p>
                  </div>

                  <StatusBadge status={item.isPresent ? "Present" : "Absent"} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="مخطط الأسبوع">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="label" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b" }} />
                <Bar dataKey="present" name="الحاضرون" fill="#22c55e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="absent" name="الغائبون" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {loading && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 px-6 py-4 text-slate-300">
            جاري تحميل لوحة التحكم...
          </div>
        </div>
      )}
    </div>
  );
}

function QuickAction({ to, icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-blue-500/40 hover:bg-slate-800"
    >
      {icon}
      {label}
    </Link>
  );
}

function StatCard({ title, value, icon, color = "slate" }) {
  const colors = {
    slate: "border-slate-800 bg-slate-900 text-blue-300",
    purple: "border-purple-500/30 bg-purple-500/10 text-purple-300",
    green: "border-green-500/30 bg-green-500/10 text-green-300",
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`rounded-2xl border p-5 transition ${colors[color]}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-slate-400">{title}</span>
        <span className="text-xl">{icon}</span>
      </div>

      <h2 className="text-4xl font-bold text-white">{value}</h2>
    </motion.div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900">
      <div className="border-b border-slate-800 p-5">
        <h2 className="font-semibold text-white">{title}</h2>
      </div>

      <div className="p-5">{children}</div>
    </div>
  );
}

function MiniStat({ label, value, color, icon }) {
  const styles = {
    green: "border-green-500/30 bg-green-500/10 text-green-300",
    red: "border-red-500/30 bg-red-500/10 text-red-300",
  };

  return (
    <div className={`rounded-2xl border p-4 ${styles[color]}`}>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-slate-400">{label}</span>
        {icon}
      </div>

      <div className="text-3xl font-bold text-white">{value}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const text = {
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
      className={`inline-flex min-w-28 justify-center rounded-xl px-3 py-2 text-sm font-semibold ${styles[status]}`}
    >
      {text[status]}
    </span>
  );
}

function EmptyText({ children }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8 text-center text-slate-400">
      <FaExclamationTriangle className="mx-auto mb-3 text-2xl text-slate-600" />
      {children}
    </div>
  );
}

export default Dashboard;
