import { useMemo, useState } from "react";
import api from "../services/api";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import {
  FaSearch,
  FaUserGraduate,
  FaPhone,
  FaUsers,
  FaLayerGroup,
  FaCheckCircle,
  FaTimesCircle,
  FaPercent,
  FaMoneyBillWave,
  FaCalendarAlt,
  FaClock,
} from "react-icons/fa";

function StudentProfile() {
  const [query, setQuery] = useState("");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  const months = [
    { value: 8, name: "أغسطس" },
    { value: 9, name: "سبتمبر" },
    { value: 10, name: "أكتوبر" },
    { value: 11, name: "نوفمبر" },
    { value: 12, name: "ديسمبر" },
    { value: 1, name: "يناير" },
    { value: 2, name: "فبراير" },
    { value: 3, name: "مارس" },
    { value: 4, name: "أبريل" },
    { value: 5, name: "مايو" },
    { value: 6, name: "يونيو" },
    { value: 7, name: "يوليو" },
  ];

  const getMonthName = (monthValue) => {
    return months.find((month) => month.value === Number(monthValue))?.name || monthValue;
  };

  const formatDateTime = (value) => {
    if (!value) return "غير متوفر";

    return new Date(value).toLocaleString("ar", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const loadStudentById = async (id) => {
    const response = await api.get(`/Student/details/${id}`);
    setProfile(response.data);
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!query.trim()) {
      Swal.fire("تنبيه", "اكتب اسم الطالب أو رقمه", "warning");
      return;
    }

    try {
      setLoading(true);
      const value = query.trim();

      if (/^\d+$/.test(value)) {
        await loadStudentById(value);
        return;
      }

      const studentsResponse = await api.get("/Student");
      const students = Array.isArray(studentsResponse.data)
        ? studentsResponse.data
        : [];

      const student = students.find((item) =>
        item.name?.toLowerCase().includes(value.toLowerCase())
      );

      if (!student) {
        setProfile(null);
        Swal.fire("غير موجود", "لم يتم العثور على طالب بهذا الاسم", "info");
        return;
      }

      await loadStudentById(student.id);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: error.response?.data || "تعذر تحميل بيانات الطالب",
      });
    } finally {
      setLoading(false);
    }
  };

  const attendance = profile?.attendance || [];
  const payments = profile?.payments || [];

  const attendanceSummary = useMemo(() => {
    const present = attendance.filter((item) => item.isPresent).length;
    const absent = attendance.filter((item) => !item.isPresent).length;
    const total = present + absent;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

    return { present, absent, percentage };
  }, [attendance]);

  const paidMonths = payments.filter((payment) => payment.isPaid);
  const unpaidMonths = payments.filter((payment) => !payment.isPaid);

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">ملف الطالب</h1>
          <p className="mt-2 text-slate-400">
            ابحث عن الطالب واعرض الحضور والمدفوعات والتفاصيل.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex w-full gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3 lg:max-w-xl"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم أو رقم الطالب"
            className="min-w-0 flex-1 bg-transparent px-2 text-white outline-none placeholder:text-slate-500"
          />

          <button
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <FaSearch />
            بحث
          </button>
        </form>
      </div>

      {loading && <Panel>جاري تحميل بيانات الطالب...</Panel>}

      {!loading && !profile && (
        <Panel>
          <FaUserGraduate className="mx-auto mb-4 text-5xl text-slate-600" />
          <p>ابحث عن طالب لعرض ملفه الكامل.</p>
        </Panel>
      )}

      {!loading && profile && (
        <>
          <div className="grid gap-4 lg:grid-cols-4">
            <InfoCard icon={<FaUserGraduate />} label="الاسم" value={profile.name} />
            <InfoCard icon={<FaPhone />} label="الهاتف" value={profile.phone || "لا يوجد"} />
            <InfoCard icon={<FaUsers />} label="المجموعة" value={profile.groupName || profile.groupId} />
            <InfoCard icon={<FaLayerGroup />} label="الصف" value={profile.gradeName || profile.gradeId} />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <StatCard title="أيام الحضور" value={attendanceSummary.present} color="green" icon={<FaCheckCircle />} />
            <StatCard title="أيام الغياب" value={attendanceSummary.absent} color="red" icon={<FaTimesCircle />} />
            <StatCard title="نسبة الحضور" value={`${attendanceSummary.percentage}%`} color="blue" icon={<FaPercent />} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
            <AttendanceCalendar attendance={attendance} formatDateTime={formatDateTime} />
            <PaymentInfo
              paidMonths={paidMonths}
              unpaidMonths={unpaidMonths}
              getMonthName={getMonthName}
              formatDateTime={formatDateTime}
            />
          </div>
        </>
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

function InfoCard({ icon, label, value }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-blue-500/40"
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-300">
        {icon}
      </div>

      <p className="text-sm text-slate-400">{label}</p>
      <h2 className="mt-1 text-xl font-bold text-white">{value || "غير متوفر"}</h2>
    </motion.div>
  );
}

function StatCard({ title, value, icon, color }) {
  const styles = {
    green: "border-green-500/30 bg-green-500/10 text-green-300",
    red: "border-red-500/30 bg-red-500/10 text-red-300",
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`rounded-2xl border p-6 transition ${styles[color]}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-slate-400">{title}</span>
        <span className="text-xl">{icon}</span>
      </div>

      <h2 className="text-4xl font-bold text-white">{value}</h2>
    </motion.div>
  );
}

function AttendanceCalendar({ attendance, formatDateTime }) {
  const sortedAttendance = [...attendance].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900">
      <div className="flex items-center gap-3 border-b border-slate-800 p-5">
        <FaCalendarAlt className="text-blue-400" />
        <h2 className="font-semibold text-white">تقويم الحضور</h2>
      </div>

      {sortedAttendance.length === 0 ? (
        <div className="p-10 text-center text-slate-400">
          لا توجد سجلات حضور.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {sortedAttendance.map((item) => (
            <motion.div
              key={item.id || `${item.studentId}-${item.date}`}
              whileHover={{ scale: 1.04 }}
              className={`rounded-2xl border p-4 transition ${
                item.isPresent
                  ? "border-green-500/30 bg-green-500/10"
                  : "border-red-500/30 bg-red-500/10"
              }`}
            >
              <p className="text-sm text-slate-400">{formatDateTime(item.date)}</p>

              <p
                className={`mt-2 font-bold ${
                  item.isPresent ? "text-green-300" : "text-red-300"
                }`}
              >
                {item.isPresent ? "حاضر" : "غائب"}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function PaymentInfo({ paidMonths, unpaidMonths, getMonthName, formatDateTime }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900">
      <div className="flex items-center gap-3 border-b border-slate-800 p-5">
        <FaMoneyBillWave className="text-green-400" />
        <h2 className="font-semibold text-white">معلومات الدفع</h2>
      </div>

      <div className="space-y-6 p-5">
        <div>
          <h3 className="mb-3 font-semibold text-green-300">
            الشهور المدفوعة ({paidMonths.length})
          </h3>

          {paidMonths.length === 0 ? (
            <p className="text-sm text-slate-500">لا توجد شهور مدفوعة.</p>
          ) : (
            <div className="space-y-3">
              {paidMonths.map((payment) => (
                <motion.div
                  key={payment.month}
                  whileHover={{ y: -2 }}
                  className="rounded-2xl border border-green-500/20 bg-green-500/10 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-green-300">
                      {getMonthName(payment.month)}
                    </span>

                    <span className="rounded-xl bg-green-500/15 px-3 py-1 text-sm font-semibold text-green-300">
                      {payment.amount} $
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                    <FaClock className="text-green-400" />
                    <span>تاريخ الدفع: {formatDateTime(payment.paidAt)}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-red-300">
            الشهور غير المدفوعة ({unpaidMonths.length})
          </h3>

          {unpaidMonths.length === 0 ? (
            <p className="text-sm text-slate-500">لا توجد شهور غير مدفوعة.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {unpaidMonths.map((payment) => (
                <span
                  key={payment.month}
                  className="rounded-xl border border-red-500/20 bg-red-500/15 px-3 py-2 text-sm font-semibold text-red-300"
                >
                  {getMonthName(payment.month)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;