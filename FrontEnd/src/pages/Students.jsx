import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaSearch,
  FaUsers,
  FaLayerGroup,
  FaUserGraduate,
  FaEye,
  FaTimes,
} from "react-icons/fa";

function Students() {
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    parentphone: "",
    gradeId: "",
    groupId: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);

      const [studentsRes, groupsRes] = await Promise.all([
        api.get("/Student"),
        api.get("/Group").catch(() => ({ data: [] })),
      ]);

      setStudents(Array.isArray(studentsRes.data) ? studentsRes.data : []);
      setGroups(Array.isArray(groupsRes.data) ? groupsRes.data : []);
    } catch (error) {
      Swal.fire("خطأ", "تعذر تحميل بيانات الطلاب", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const groupName = (groupId) => {
    const group = groups.find((item) => Number(item.id) === Number(groupId));
    return group?.name || group?.groupName || `المجموعة ${groupId}`;
  };

  const grades = useMemo(() => {
    return [...new Set(students.map((student) => student.gradeId).filter(Boolean))];
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchText = `${student.id} ${student.name} ${student.phone} ${student.parentphone}`
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesGroup =
        groupFilter === "all" || Number(student.groupId) === Number(groupFilter);

      const matchesGrade =
        gradeFilter === "all" || Number(student.gradeId) === Number(gradeFilter);

      return matchesSearch && matchesGroup && matchesGrade;
    });
  }, [students, search, groupFilter, gradeFilter]);

  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      parentphone: "",
      gradeId: "",
      groupId: "",
    });

    setEditingId(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (!formData.name.trim()) return "اسم الطالب مطلوب";
    if (!formData.phone.trim()) return "رقم الهاتف مطلوب";
    if (!formData.parentphone.trim()) return "رقم ولي الأمر مطلوب";
    if (!formData.gradeId) return "الصف مطلوب";
    if (!formData.groupId) return "المجموعة مطلوبة";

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
      phone: formData.phone,
      parentphone: formData.parentphone,
      gradeId: Number(formData.gradeId),
      groupId: Number(formData.groupId),
    };

    try {
      if (editingId) {
        await api.put(`/Student/${editingId}`, payload);

        Swal.fire({
          icon: "success",
          title: "تم تعديل بيانات الطالب",
          timer: 1300,
          showConfirmButton: false,
        });
      } else {
        await api.post("/Student", payload);

        Swal.fire({
          icon: "success",
          title: "تم إضافة الطالب",
          timer: 1300,
          showConfirmButton: false,
        });
      }

      resetForm();
      fetchData();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: error.response?.data || "تعذر حفظ بيانات الطالب",
      });
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);

    setFormData({
      name: student.name || "",
      phone: student.phone || "",
      parentphone: student.parentphone || "",
      gradeId: student.gradeId || "",
      groupId: student.groupId || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "حذف الطالب؟",
      text: "لا يمكن التراجع عن هذه العملية",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
      confirmButtonColor: "#ef4444",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/Student/${id}`);

      Swal.fire({
        icon: "success",
        title: "تم حذف الطالب",
        timer: 1200,
        showConfirmButton: false,
      });

      fetchData();
    } catch (error) {
      Swal.fire("خطأ", error.response?.data || "تعذر حذف الطالب", "error");
    }
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">الطلاب</h1>
          <p className="mt-2 text-slate-400">
            إدارة الطلاب، المجموعات، وأرقام التواصل بسهولة.
          </p>
        </div>

        <label className="flex w-full items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 lg:max-w-sm">
          <FaSearch className="text-slate-500" />
          <input
            type="text"
            placeholder="ابحث بالاسم أو الهاتف أو رقم الطالب"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="إجمالي الطلاب" value={students.length} icon={<FaUsers />} />
        <StatCard title="المجموعات" value={groups.length} icon={<FaLayerGroup />} color="blue" />
        <StatCard title="النتائج المعروضة" value={filteredStudents.length} icon={<FaUserGraduate />} color="green" />
      </div>

      <motion.form
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-semibold text-white">
            {editingId ? "تعديل بيانات الطالب" : "إضافة طالب جديد"}
          </h2>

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

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <input
            type="text"
            name="name"
            placeholder="اسم الطالب"
            value={formData.name}
            onChange={handleChange}
            className="rounded-xl bg-slate-800 p-3 text-white outline-none placeholder:text-slate-400"
          />

          <input
            type="text"
            name="phone"
            placeholder="رقم الهاتف"
            value={formData.phone}
            onChange={handleChange}
            className="rounded-xl bg-slate-800 p-3 text-white outline-none placeholder:text-slate-400"
          />

          <input
            type="text"
            name="parentphone"
            placeholder="رقم ولي الأمر"
            value={formData.parentphone}
            onChange={handleChange}
            className="rounded-xl bg-slate-800 p-3 text-white outline-none placeholder:text-slate-400"
          />

          <input
            type="number"
            name="gradeId"
            placeholder="الصف"
            value={formData.gradeId}
            onChange={handleChange}
            className="rounded-xl bg-slate-800 p-3 text-white outline-none placeholder:text-slate-400"
          />

          <select
            name="groupId"
            value={formData.groupId}
            onChange={handleChange}
            className="rounded-xl bg-slate-800 p-3 text-white outline-none"
          >
            <option value="">اختر المجموعة</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name || group.groupName || `المجموعة ${group.id}`}
              </option>
            ))}
          </select>
        </div>

        <button className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700">
          <FaPlus />
          {editingId ? "حفظ التعديل" : "إضافة الطالب"}
        </button>
      </motion.form>

      <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none"
        >
          <option value="all">كل المجموعات</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name || group.groupName || `المجموعة ${group.id}`}
            </option>
          ))}
        </select>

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
            setGroupFilter("all");
            setGradeFilter("all");
          }}
          className="rounded-xl border border-slate-700 px-5 py-3 font-semibold text-slate-300 transition hover:bg-slate-800"
        >
          مسح الفلاتر
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        {loading ? (
          <div className="p-10 text-center text-slate-400">جاري تحميل الطلاب...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-10 text-center text-slate-400">لا توجد نتائج مطابقة.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="bg-slate-800 text-sm text-slate-300">
                <tr>
                  <th className="p-4 text-right">الطالب</th>
                  <th className="p-4 text-right">الهاتف</th>
                  <th className="p-4 text-right">ولي الأمر</th>
                  <th className="p-4 text-center">الصف</th>
                  <th className="p-4 text-center">المجموعة</th>
                  <th className="p-4 text-center">الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={student.id}
                    className="border-t border-slate-800 transition hover:bg-slate-800/50"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                            student.name || "Student"
                          )}`}
                          alt={student.name || "طالب"}
                          className="h-12 w-12 rounded-full bg-white"
                        />

                        <div>
                          <h3 className="font-semibold text-white">{student.name}</h3>
                          <p className="text-xs text-slate-500">رقم الطالب: {student.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-slate-300">{student.phone || "غير متوفر"}</td>
                    <td className="p-4 text-slate-300">{student.parentphone || "غير متوفر"}</td>
                    <td className="p-4 text-center text-slate-300">{student.gradeId}</td>
                    <td className="p-4 text-center text-slate-300">{groupName(student.groupId)}</td>

                    <td className="p-4">
                      <div className="flex items-center justify-center gap-3">
                        <Link
                          to={`/student-profile?studentId=${student.id}`}
                          className="rounded-xl bg-blue-600 p-3 text-white transition hover:bg-blue-700"
                          title="عرض ملف الطالب"
                        >
                          <FaEye />
                        </Link>

                        <button
                          onClick={() => handleEdit(student)}
                          className="rounded-xl bg-yellow-500 p-3 text-white transition hover:bg-yellow-600"
                          title="تعديل"
                        >
                          <FaEdit />
                        </button>

                        <button
                          onClick={() => handleDelete(student.id)}
                          className="rounded-xl bg-red-500 p-3 text-white transition hover:bg-red-600"
                          title="حذف"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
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

export default Students;