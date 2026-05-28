import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import {
  FaMoneyBillWave,
  FaTrash,
  FaCheckCircle,
  FaTimesCircle,
  FaSyncAlt,
  FaUsers,
  FaWallet,
  FaExclamationTriangle,
} from "react-icons/fa";

function Payments() {
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [defaultAmount, setDefaultAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingStudentId, setSavingStudentId] = useState(null);
  const [showUnpaidPreviousMonths, setShowUnpaidPreviousMonths] = useState(false);

  const currentMonth = new Date().getMonth() + 1;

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
    { value: 5, name: "مايو" }
    
  ];

  const currentMonthIndex = months.findIndex(
    (month) => month.value === currentMonth
  );

  const visibleMonths = months.slice(0, currentMonthIndex + 1);

  const apiError = (error, fallback) => error.response?.data || fallback;

  const fetchGroups = async () => {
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

  const fetchStudents = async () => {
    const response = await api.get("/Student");
    setStudents(Array.isArray(response.data) ? response.data : []);
  };

  const fetchPayments = async () => {
    const response = await api.get("/Payment");
    setPayments(Array.isArray(response.data) ? response.data : []);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([fetchStudents(), fetchPayments()]);
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "تعذر تحميل بيانات الدفع"), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
    loadData();
  }, []);

  useEffect(() => {
    if (!visibleMonths.some((month) => Number(month.value) === Number(selectedMonth))) {
      setSelectedMonth(visibleMonths[visibleMonths.length - 1]?.value || currentMonth);
    }
  }, [visibleMonths, selectedMonth, currentMonth]);

  const groupStudents = useMemo(() => {
    return students.filter(
      (student) => String(student.groupId) === String(selectedGroupId)
    );
  }, [students, selectedGroupId]);

  const monthPayments = useMemo(() => {
    return payments.filter(
      (payment) => Number(payment.month) === Number(selectedMonth)
    );
  }, [payments, selectedMonth]);

  const paymentByStudent = useMemo(() => {
    return monthPayments.reduce((map, payment) => {
      map[payment.studentId] = payment;
      return map;
    }, {});
  }, [monthPayments]);

  const paidStudents = useMemo(() => {
    return groupStudents
      .filter((student) => paymentByStudent[student.id])
      .map((student) => ({
        ...student,
        payment: paymentByStudent[student.id],
      }));
  }, [groupStudents, paymentByStudent]);

  const unpaidStudents = useMemo(() => {
    return groupStudents.filter((student) => !paymentByStudent[student.id]);
  }, [groupStudents, paymentByStudent]);

  const unpaidPreviousMonths = useMemo(() => {
    return groupStudents
      .map((student) => {
        const unpaidMonths = visibleMonths.filter((month) => {
          const hasPaid = payments.some(
            (payment) =>
              Number(payment.studentId) === Number(student.id) &&
              Number(payment.month) === Number(month.value)
          );

          return !hasPaid;
        });

        return {
          ...student,
          unpaidMonths,
        };
      })
      .filter((student) => student.unpaidMonths.length > 0);
  }, [groupStudents, payments, visibleMonths]);

  const totalAmount = paidStudents.reduce(
    (total, student) => total + Number(student.payment?.amount || 0),
    0
  );

  const selectedMonthName =
    months.find((month) => Number(month.value) === Number(selectedMonth))?.name || "";

  const addPayment = async (studentId, amount) => {
    if (!amount || Number(amount) <= 0) {
      Swal.fire("تنبيه", "يرجى إدخال مبلغ صحيح", "warning");
      return;
    }

    try {
      setSavingStudentId(studentId);

      await api.post("/Payment", {
        studentId,
        month: Number(selectedMonth),
        amount: Number(amount),
      });

      Swal.fire({
        icon: "success",
        title: "تم تسجيل الدفع",
        timer: 1200,
        showConfirmButton: false,
      });

      await fetchPayments();
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "تم تسجيل الدفع مسبقاً لهذا الشهر"), "error");
    } finally {
      setSavingStudentId(null);
    }
  };

  const deletePayment = async (paymentId) => {
    const result = await Swal.fire({
      title: "حذف الدفع؟",
      text: "سيتم نقل الطالب إلى قائمة غير المدفوعين.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
      confirmButtonColor: "#ef4444",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/Payment/${paymentId}`);

      Swal.fire({
        icon: "success",
        title: "تم الحذف بنجاح",
        timer: 1200,
        showConfirmButton: false,
      });

      await fetchPayments();
    } catch (error) {
      Swal.fire("خطأ", apiError(error, "تعذر حذف الدفع"), "error");
    }
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">المدفوعات</h1>
          <p className="mt-2 text-slate-400">
            إدارة مدفوعات الطلاب حسب المجموعة والشهر.
          </p>
        </div>

        <div className="rounded-2xl border border-green-500/30 bg-green-500/10 px-6 py-4">
          <h3 className="text-sm text-green-300">إجمالي مدفوعات هذا الشهر</h3>
          <h2 className="mt-1 text-3xl font-bold text-green-400">
            {totalAmount} $
          </h2>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat title="طلاب المجموعة" value={groupStudents.length} icon={<FaUsers />} />
        <Stat title="دفعوا" value={paidStudents.length} color="green" icon={<FaCheckCircle />} />
        <Stat title="لم يدفعوا" value={unpaidStudents.length} color="red" icon={<FaTimesCircle />} />
        <Stat title="الشهر" value={selectedMonthName} color="blue" icon={<FaWallet />} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
      >
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto_auto]">
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            className="rounded-xl bg-slate-800 p-3 text-white outline-none"
          >
            <option value="">اختر المجموعة</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name || group.groupName || `المجموعة ${group.id}`}
              </option>
            ))}
          </select>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl bg-slate-800 p-3 text-white outline-none"
          >
            {visibleMonths.map((month) => (
              <option key={month.value} value={month.value}>
                {month.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={defaultAmount}
            onChange={(e) => setDefaultAmount(e.target.value)}
            placeholder="المبلغ الافتراضي"
            className="rounded-xl bg-slate-800 p-3 text-white outline-none"
          />

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <FaSyncAlt />
            تحديث
          </button>

          <button
            onClick={() => setShowUnpaidPreviousMonths(!showUnpaidPreviousMonths)}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700"
          >
            <FaExclamationTriangle />
            {showUnpaidPreviousMonths ? "إخفاء المتأخرين" : "عرض المتأخرين"}
          </button>
        </div>
      </motion.div>

      {showUnpaidPreviousMonths && (
        <PreviousUnpaidSection students={unpaidPreviousMonths} />
      )}

      <PaymentSection
        title={`الطلاب الذين دفعوا - ${selectedMonthName}`}
        type="paid"
        loading={loading}
        students={paidStudents}
        savingStudentId={savingStudentId}
        onAddPayment={addPayment}
        onDeletePayment={deletePayment}
      />

      <PaymentSection
        title={`الطلاب الذين لم يدفعوا - ${selectedMonthName}`}
        type="unpaid"
        loading={loading}
        students={unpaidStudents}
        defaultAmount={defaultAmount}
        savingStudentId={savingStudentId}
        onAddPayment={addPayment}
        onDeletePayment={deletePayment}
      />
    </div>
  );
}

function Stat({ title, value, icon, color = "slate" }) {
  const colors = {
    slate: "border-slate-800 bg-slate-900 text-white",
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    green: "border-green-500/30 bg-green-500/10 text-green-300",
    red: "border-red-500/30 bg-red-500/10 text-red-300",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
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

function PreviousUnpaidSection({ students }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-orange-500/30 bg-slate-900">
      <div className="border-b border-slate-800 p-5">
        <h2 className="font-semibold text-white">
          الطلاب المتأخرون عن دفع الشهور السابقة
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          يتم عرض الشهور من بداية السنة الدراسية حتى الشهر الحالي فقط.
        </p>
      </div>

      {students.length === 0 ? (
        <div className="p-10 text-center text-slate-400">
          لا يوجد طلاب متأخرون عن الدفع.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="bg-slate-800 text-sm text-slate-300">
              <tr>
                <th className="p-4 text-right">الطالب</th>
                <th className="p-4 text-right">الهاتف</th>
                <th className="p-4 text-center">عدد الشهور غير المدفوعة</th>
                <th className="p-4 text-right">الشهور غير المدفوعة</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="border-t border-slate-800 hover:bg-slate-800/50"
                >
                  <td className="p-4 font-semibold text-white">{student.name}</td>

                  <td className="p-4 text-slate-400">
                    {student.phone || "لا يوجد هاتف"}
                  </td>

                  <td className="p-4 text-center">
                    <span className="rounded-xl bg-orange-500/15 px-4 py-2 font-semibold text-orange-300">
                      {student.unpaidMonths.length}
                    </span>
                  </td>

                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      {student.unpaidMonths.map((month) => (
                        <span
                          key={month.value}
                          className="rounded-xl bg-red-500/15 px-3 py-2 text-sm font-semibold text-red-300"
                        >
                          {month.name}
                        </span>
                      ))}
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

function PaymentSection({
  title,
  type,
  loading,
  students,
  defaultAmount,
  savingStudentId,
  onAddPayment,
  onDeletePayment,
}) {
  const isPaid = type === "paid";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 p-5">
        <h2 className="font-semibold text-white">{title}</h2>

        <span
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            isPaid
              ? "bg-green-500/15 text-green-300"
              : "bg-red-500/15 text-red-300"
          }`}
        >
          {students.length} طالب
        </span>
      </div>

      {loading ? (
        <div className="p-10 text-center text-slate-400">جاري تحميل البيانات...</div>
      ) : students.length === 0 ? (
        <div className="p-10 text-center text-slate-400">لا توجد بيانات.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="bg-slate-800 text-sm text-slate-300">
              <tr>
                <th className="p-4 text-right">الطالب</th>
                <th className="p-4 text-right">الهاتف</th>
                <th className="p-4 text-center">الحالة</th>
                <th className="p-4 text-center">المبلغ</th>
                <th className="p-4 text-center">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => (
                <PaymentRow
                  key={student.id}
                  student={student}
                  isPaid={isPaid}
                  defaultAmount={defaultAmount}
                  savingStudentId={savingStudentId}
                  onAddPayment={onAddPayment}
                  onDeletePayment={onDeletePayment}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PaymentRow({
  student,
  isPaid,
  defaultAmount,
  savingStudentId,
  onAddPayment,
  onDeletePayment,
}) {
  const [amount, setAmount] = useState(defaultAmount || "");

  useEffect(() => {
    if (!isPaid) setAmount(defaultAmount || "");
  }, [defaultAmount, isPaid]);

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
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

          <span className="font-semibold text-white">{student.name}</span>
        </div>
      </td>

      <td className="p-4 text-slate-400">{student.phone || "لا يوجد هاتف"}</td>

      <td className="p-4 text-center">
        {isPaid ? (
          <span className="inline-flex items-center gap-2 rounded-xl bg-green-500/15 px-4 py-2 font-semibold text-green-300">
            <FaCheckCircle />
            مدفوع
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-xl bg-red-500/15 px-4 py-2 font-semibold text-red-300">
            <FaTimesCircle />
            غير مدفوع
          </span>
        )}
      </td>

      <td className="p-4 text-center">
        {isPaid ? (
          <span className="font-bold text-green-400">
            {student.payment?.amount} $
          </span>
        ) : (
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="المبلغ"
            className="w-32 rounded-xl bg-slate-800 p-3 text-center text-white outline-none"
          />
        )}
      </td>

      <td className="p-4">
        <div className="flex justify-center">
          {isPaid ? (
            <button
              onClick={() => onDeletePayment(student.payment.id)}
              className="rounded-xl bg-red-500 p-3 text-white transition hover:bg-red-600"
              title="حذف الدفع"
            >
              <FaTrash />
            </button>
          ) : (
            <button
              disabled={savingStudentId === student.id}
              onClick={() => onAddPayment(student.id, amount)}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
            >
              <FaMoneyBillWave />
              تسجيل الدفع
            </button>
          )}
        </div>
      </td>
    </motion.tr>
  );
}

export default Payments;