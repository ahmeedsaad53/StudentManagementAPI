import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaLayerGroup,
  FaUsers,
  FaCalendarDay,
  FaSearch,
  FaTimes,
  FaCheckCircle,
} from "react-icons/fa";

function Group() {
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    gradeId: "",
    days: [],
  });

  const days = [
    { value: "Saturday", label: "السبت" },
    { value: "Sunday", label: "الأحد" },
    { value: "Monday", label: "الإثنين" },
    { value: "Tuesday", label: "الثلاثاء" },
    { value: "Wednesday", label: "الأربعاء" },
    { value: "Thursday", label: "الخميس" },
    { value: "Friday", label: "الجمعة" },
  ];

  const todayName = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

  const todayArabic = days.find((day) => day.value === todayName)?.label || todayName;

  const fetchData = async () => {
    try {
      setLoading(true);

      const [groupsRes, studentsRes] = await Promise.all([
        api.get("/Group"),
        api.get("/Student").catch(() => ({ data: [] })),
      ]);

      setGroups(Array.isArray(groupsRes.data) ? groupsRes.data : []);
      setStudents(Array.isArray(studentsRes.data) ? studentsRes.data : []);
    } catch (error) {
      Swal.fire("خطأ", "تعذر تحميل بيانات المجموعات", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const grades = useMemo(() => {
    return [...new Set(groups.map((group) => group.gradeId).filter(Boolean))];
  }, [groups]);

  const getGroupDays = (group) => {
    return String(group.days || group.Days || "")
      .split(",")
      .map((day) => day.trim())
      .filter(Boolean);
  };

  const getDayLabel = (value) => {
    return days.find((day) => day.value === value)?.label || value;
  };

  const getStudentCount = (groupId) => {
    return students.filter((student) => Number(student.groupId) === Number(groupId)).length;
  };

  const filteredGroups = useMemo(() => {
    return groups.filter((group) => {
      const groupDays = getGroupDays(group).map(getDayLabel).join(" ");
      const text = `${group.name} ${group.gradeId} ${groupDays}`.toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());
      const matchesGrade =
        gradeFilter === "all" || Number(group.gradeId) === Number(gradeFilter);

      return matchesSearch && matchesGrade;
    });
  }, [groups, search, gradeFilter]);

  const todayGroups = useMemo(() => {
    return groups.filter((group) => getGroupDays(group).includes(todayName)).length;
  }, [groups, todayName]);

  const resetForm = () => {
    setFormData({
      name: "",
      gradeId: "",
      days: [],
    });

    setEditingId(null);
  };

  const handleDayToggle = (dayValue) => {
    const selected = formData.days.includes(dayValue);

    if (selected) {
      setFormData({
        ...formData,
        days: formData.days.filter((day) => day !== dayValue),
      });
      return;
    }

    if (formData.days.length >= 2) {
      Swal.fire("تنبيه", "يجب اختيار يومين فقط لكل مجموعة", "warning");
      return;
    }

    setFormData({
      ...formData,
      days: [...formData.days, dayValue],
    });
  };

  const validateForm = () => {
    if (!formData.name.trim()) return "اسم المجموعة مطلوب";
    if (!formData.gradeId) return "الصف مطلوب";
    if (formData.days.length !== 2) return "يجب اختيار يومين للمجموعة";

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errorMessage = validateForm();

    if (errorMessage) {
      Swal.fire("تنبيه", errorMessage, "warning");
      return;
    }

    const payload = {
      name: formData.name,
      gradeId: Number(formData.gradeId),
      days: formData.days.join(","),
    };

    try {
      if (editingId) {
        await api.put(`/Group/${editingId}`, payload);

        Swal.fire({
          icon: "success",
          title: "تم تعديل المجموعة",
          timer: 1200,
          showConfirmButton: false,
        });
      } else {
        await api.post("/Group", payload);

        Swal.fire({
          icon: "success",
          title: "تم إنشاء المجموعة",
          timer: 1200,
          showConfirmButton: false,
        });
      }

      resetForm();
      fetchData();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: error.response?.data || "تعذر حفظ المجموعة",
      });
    }
  };

  const handleEdit = (group) => {
    setEditingId(group.id);

    setFormData({
      name: group.name || "",
      gradeId: group.gradeId || "",
      days: getGroupDays(group),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const groupStudents = getStudentCount(id);

    if (groupStudents > 0) {
      Swal.fire(
        "لا يمكن الحذف",
        "هذه المجموعة تحتوي على طلاب. انقل الطلاب أولاً ثم احذف المجموعة.",
        "warning"
      );
      return;
    }

    const result = await Swal.fire({
      title: "حذف المجموعة؟",
      text: "لا يمكن التراجع عن هذه العملية",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
      confirmButtonColor: "#ef4444",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/Group/${id}`);

      Swal.fire({
        icon: "success",
        title: "تم حذف المجموعة",
        timer: 1200,
        showConfirmButton: false,
      });

      fetchData();
    } catch (error) {
      Swal.fire("خطأ", error.response?.data || "تعذر حذف المجموعة", "error");
    }
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">المجموعات</h1>
          <p className="mt-2 text-slate-400">
            إدارة مجموعات الطلاب، أيام الحصص، وعدد الطلاب داخل كل مجموعة.
          </p>
        </div>

        <label className="flex w-full items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 lg:max-w-sm">
          <FaSearch className="text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المجموعة أو الصف أو اليوم"
            className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="إجمالي المجموعات" value={groups.length} icon={<FaLayerGroup />} />
        <StatCard title="مجموعات اليوم" value={todayGroups} icon={<FaCalendarDay />} color="green" />
        <StatCard title="إجمالي الطلاب" value={students.length} icon={<FaUsers />} color="blue" />
      </div>

      <motion.form
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white">
              {editingId ? "تعديل المجموعة" : "إنشاء مجموعة جديدة"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              يجب اختيار يومين فقط للمجموعة.
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <FaTimes />
              إلغاء التعديل
            </button>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.7fr]">
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="اسم المجموعة"
            className="rounded-xl bg-slate-800 p-3 text-white outline-none placeholder:text-slate-400"
          />

          <input
            type="number"
            value={formData.gradeId}
            onChange={(e) => setFormData({ ...formData, gradeId: e.target.value })}
            placeholder="الصف"
            className="rounded-xl bg-slate-800 p-3 text-white outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {days.map((day) => {
            const selected = formData.days.includes(day.value);

            return (
              <button
                key={day.value}
                type="button"
                onClick={() => handleDayToggle(day.value)}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  selected
                    ? "border-blue-500 bg-blue-600 text-white"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>

        <button className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700">
          <FaPlus />
          {editingId ? "حفظ التعديل" : "إضافة المجموعة"}
        </button>
      </motion.form>

      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none"
        >
          <option value="all">كل الصفوف</option>
          {grades.map((grade) => (
            <option key={grade} value={grade}>
              الصف {grade}
            </option>
          ))}
        </select>

        <button
          onClick={() => {
            setSearch("");
            setGradeFilter("all");
          }}
          className="rounded-xl border border-slate-700 px-5 py-3 font-semibold text-slate-300 transition hover:bg-slate-800"
        >
          مسح الفلاتر
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
          جاري تحميل المجموعات...
        </div>
      ) : filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
          لا توجد مجموعات مطابقة.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredGroups.map((group) => {
            const groupDays = getGroupDays(group);
            const hasTodayClass = groupDays.includes(todayName);
            const studentCount = getStudentCount(group.id);

            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                className={`rounded-2xl border bg-slate-900 p-5 transition ${
                  hasTodayClass
                    ? "border-green-500/30"
                    : "border-slate-800 hover:border-blue-500/30"
                }`}
              >
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
                    <FaLayerGroup />
                  </div>

                  {hasTodayClass && (
                    <span className="inline-flex items-center gap-2 rounded-xl bg-green-500/15 px-3 py-2 text-sm font-semibold text-green-300">
                      <FaCheckCircle />
                      حصة اليوم
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-white">{group.name}</h3>

                <div className="mt-3 grid gap-3 text-sm text-slate-400">
                  <div>الصف: {group.gradeId}</div>
                  <div>عدد الطلاب: {studentCount}</div>
                  <div>اليوم: {todayArabic}</div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {groupDays.map((day) => (
                    <span
                      key={day}
                      className="rounded-xl bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-300"
                    >
                      {getDayLabel(day)}
                    </span>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleEdit(group)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-yellow-500 px-4 py-3 font-semibold text-white transition hover:bg-yellow-600"
                  >
                    <FaEdit />
                    تعديل
                  </button>

                  <button
                    onClick={() => handleDelete(group.id)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 font-semibold text-white transition hover:bg-red-600"
                  >
                    <FaTrash />
                    حذف
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color = "slate" }) {
  const styles = {
    slate: "border-slate-800 bg-slate-900 text-blue-300",
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    green: "border-green-500/30 bg-green-500/10 text-green-300",
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`rounded-2xl border p-5 transition ${styles[color]}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-slate-400">{title}</span>
        <span>{icon}</span>
      </div>

      <h2 className="text-3xl font-bold text-white">{value}</h2>
    </motion.div>
  );
}

export default Group;