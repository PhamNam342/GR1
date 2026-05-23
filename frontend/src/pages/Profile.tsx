import { useState, useEffect, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  Mail,
  MapPin,
  Calendar,
  Shield,
  Camera,
  Edit2,
  Check,
  X,
  Lock,
  Eye,
  EyeOff,
  Bus,
  Clock,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { AuthContext } from "../context/AuthContext";

// ─── Types & Data ────────────────────────────────────────────────────────────
type ProfileData = {
  id: number;
  username: string;
  name: string;
  role_id: number;
  roleLabel: string;
  dateOfBirth: string;
  hometown: string;
  joinDate: string;
  avatar: string;
  employeeId: string;
};

type ScheduleTrip = {
  id: number;
  name: string;
  status: string;
  start_date: string;
  end_date: string;
  rounds: { id: number; name: string; departure_time: string; status: string }[];
};

const TRIP_STATUS = {
  completed: { label: "Hoàn thành", bg: "bg-emerald-100", text: "text-emerald-700" },
  ongoing: { label: "Đang chạy", bg: "bg-blue-100", text: "text-blue-700" },
  upcoming: { label: "Sắp tới", bg: "bg-amber-100", text: "text-amber-700" },
};

type RecentTrip = {
  id: string;
  name: string;
  date: string;
  round: string;
  status: keyof typeof TRIP_STATUS;
};

const STAT_CONFIG = [
  { key: "trips" as const, label: "Chuyến đang phụ trách", gradient: "from-indigo-500 to-purple-600", bg: "from-indigo-50 to-purple-50" },
  { key: "rounds" as const, label: "Tổng vòng đi", gradient: "from-emerald-500 to-teal-500", bg: "from-emerald-50 to-teal-50" },
  { key: "doing" as const, label: "Đang thực hiện", gradient: "from-rose-500 to-pink-500", bg: "from-rose-50 to-pink-50" },
  { key: "upcoming" as const, label: "Sắp tới", gradient: "from-amber-500 to-orange-500", bg: "from-amber-50 to-orange-50" },
];

// ─── Sub-components ──────────────────────────────────────────────────────────
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</span>
      <span className="text-sm font-semibold text-gray-800">{value}</span>
    </div>
  );
}

function EditField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all bg-gray-50 hover:bg-white"
      />
    </div>
  );
}

// ─── Password Input Component ────────────────────────────────────────────────
function PasswordInput({
  field,
  label,
  placeholder,
  show,
  setShow,
  fields,
  setFields,
}: {
  field: "current" | "next" | "confirm";
  label: string;
  placeholder: string;
  show: { current: boolean; next: boolean; confirm: boolean };
  setShow: Dispatch<SetStateAction<{ current: boolean; next: boolean; confirm: boolean }>>;
  fields: { current: string; next: string; confirm: string };
  setFields: Dispatch<SetStateAction<{ current: string; next: string; confirm: string }>>;
}) {
  const toggle = () => setShow((s) => ({ ...s, [field]: !s[field] }));

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      <div className="relative">
        <input
          type={show[field] ? "text" : "password"}
          value={fields[field]}
          onChange={(e) => setFields((f) => ({ ...f, [field]: e.target.value }))}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-gray-200 text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all bg-gray-50 hover:bg-white"
        />
        <button
          type="button"
          onClick={toggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          {show[field] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

// ─── Change Password Panel ───────────────────────────────────────────────────
function ChangePasswordPanel() {
  const [fields, setFields] = useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [loading, setLoading] = useState(false);

  const strength = (() => {
    const p = fields.next;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();

  const strengthLabel = ["", "Yếu", "Trung bình", "Khá", "Mạnh"][strength];
  const strengthColor = ["", "bg-red-400", "bg-amber-400", "bg-blue-400", "bg-emerald-500"][strength];

  const handleSubmit = async () => {
  try {
    if (!fields.current || !fields.next || !fields.confirm) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (fields.next !== fields.confirm) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }

    if (strength < 2) {
      toast.error("Mật khẩu quá yếu, cần ít nhất 8 ký tự");
      return;
    }

    setLoading(true);

    const token = localStorage.getItem("token");
    const response = await fetch("http://localhost:3000/api/profile/password", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        oldPassword: fields.current,
        newPassword: fields.next,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Đổi mật khẩu thất bại");
    }

    toast.success("Đổi mật khẩu thành công");
    setFields({ current: "", next: "", confirm: "" });
  } catch (error) {
    console.log(error);
    toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra");
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="space-y-4">
      <PasswordInput field="current" label="Mật khẩu hiện tại" placeholder="••••••••" show={show} setShow={setShow} fields={fields} setFields={setFields} />
      <PasswordInput field="next" label="Mật khẩu mới" placeholder="••••••••" show={show} setShow={setShow} fields={fields} setFields={setFields} />

      {/* Strength bar */}
      {fields.next && (
        <div className="space-y-1.5">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : "bg-gray-100"}`}
              />
            ))}
          </div>
          <p className={`text-xs font-semibold ${["", "text-red-500", "text-amber-500", "text-blue-500", "text-emerald-600"][strength]}`}>
            Độ mạnh: {strengthLabel}
          </p>
        </div>
      )}

      <PasswordInput field="confirm" label="Xác nhận mật khẩu mới" placeholder="••••••••" show={show} setShow={setShow} fields={fields} setFields={setFields} />

      {fields.confirm && fields.next !== fields.confirm && (
        <p className="flex items-center gap-1.5 text-xs text-red-500 font-medium">
          <AlertCircle className="w-3.5 h-3.5" />
          Mật khẩu xác nhận không khớp
        </p>
      )}
      {fields.confirm && fields.next === fields.confirm && fields.next && (
        <p className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Mật khẩu khớp
        </p>
      )}

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg shadow-indigo-200 disabled:opacity-60 flex items-center justify-center gap-2"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <Lock className="w-4 h-4" />
        )}
        {loading ? "Đang lưu..." : "Cập nhật mật khẩu"}
      </button>
    </div>
  );
}

const emptyProfile: ProfileData = {
  id: 0,
  username: "",
  name: "",
  role_id: 0,
  roleLabel: "",
  dateOfBirth: "",
  hometown: "",
  joinDate: "",
  avatar: "U",
  employeeId: "",
};

function mapTripStatus(status: string): RecentTrip["status"] {
  if (status === "Done") return "completed";
  if (status === "Doing") return "ongoing";
  return "upcoming";
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export function Profile() {
  const auth = useContext(AuthContext);
  const [user, setUser] = useState<ProfileData>(emptyProfile);
  const [draft, setDraft] = useState<ProfileData>(emptyProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"info" | "password">("info");
  const [recentTrips, setRecentTrips] = useState<RecentTrip[]>([]);
  const [stats, setStats] = useState({ trips: 0, rounds: 0, doing: 0, upcoming: 0 });

  const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const scheduleRes = await fetch(`${API_BASE_URL}/api/Schedule`, {
          headers: authHeaders(),
        });

        if (scheduleRes.status === 401) return;
        if (!scheduleRes.ok) return;
        const scheduleJson = await scheduleRes.json();
        const trips: ScheduleTrip[] = scheduleJson.data ?? [];
        const roundCount = trips.reduce((sum, t) => sum + (t.rounds?.length ?? 0), 0);
        setStats({
          trips: trips.length,
          rounds: roundCount,
          doing: trips.filter((t) => t.status === "Doing").length,
          upcoming: trips.filter((t) => t.status === "Upcoming").length,
        });
        setRecentTrips(
          [...trips]
            .sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime())
            .slice(0, 3)
            .map((trip) => ({
              id: String(trip.id),
              name: trip.name,
              date: trip.start_date
                ? new Date(trip.start_date).toLocaleDateString("vi-VN")
                : "—",
              round: trip.rounds?.[0]?.name ?? "—",
              status: mapTripStatus(trip.status),
            }))
        );
      } catch (error) {
        console.error("Error fetching schedule:", error);
      }
    };

    const fetchUserProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        toast.error("Vui lòng đăng nhập lại");
        return;
      }

      try {
        const profileRes = await fetch(`${API_BASE_URL}/api/profile`, {
          headers: authHeaders(),
        });

        if (profileRes.status === 401) {
          localStorage.removeItem("token");
          auth?.logout();
          toast.error("Phiên đăng nhập hết hạn, vui lòng đăng nhập lại");
          return;
        }

        if (!profileRes.ok) {
          const err = await profileRes.json().catch(() => ({}));
          throw new Error(
            typeof err.message === "string" ? err.message : "Failed to fetch user profile"
          );
        }

        const profileJson = await profileRes.json();
        const profile: ProfileData = profileJson.data;
        if (profile) {
          setUser(profile);
          setDraft(profile);
        }

        await fetchSchedule();
      } catch (error) {
        console.error("Error fetching user profile:", error);
        const message =
          error instanceof Error ? error.message : "Không thể tải thông tin hồ sơ";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [API_BASE_URL]);

  if (!auth) return null;

  const startEdit = () => {
    setDraft(user);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(user);
    setIsEditing(false);
  };

  const saveEdit = async () => {
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/profile`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          name: draft.name,
          username: draft.username,
          dateOfBirth: draft.dateOfBirth || null,
          hometown: draft.hometown,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Update failed");
      }

      const updated: ProfileData = result.data;
      setUser(updated);
      setDraft(updated);
      setIsEditing(false);
      toast.success(result.message || "Cập nhật hồ sơ thành công");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Cập nhật thất bại";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const set = (field: "name" | "username" | "dateOfBirth" | "hometown") => (value: string) =>
    setDraft((d) => ({ ...d, [field]: value }));

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hồ sơ cá nhân</h1>
          <p className="text-sm text-gray-500 mt-0.5">Quản lý thông tin tài khoản của bạn</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-gray-600">Đang tải thông tin...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* ── Left column: avatar card ── */}
          <div className="space-y-4">
          {/* Avatar card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Banner */}
            <div className="h-24 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative">
              <div className="absolute inset-0 opacity-30"
                style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "30px 30px" }}
              />
            </div>

            <div className="px-6 pb-6">
              {/* Avatar */}
              <div className="relative -mt-12 mb-4 w-fit">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-2xl shadow-xl ring-4 ring-white">
                  {user.avatar}
                </div>
                <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-lg shadow-md flex items-center justify-center hover:bg-indigo-50 transition-all border border-gray-200">
                  <Camera className="w-3.5 h-3.5 text-indigo-600" />
                </button>
              </div>

              <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
              <p className="text-sm text-gray-500 mt-0.5">@{user.username}</p>

              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100">
                <Shield className="w-3.5 h-3.5 text-indigo-600" />
                <span className="text-xs font-semibold text-indigo-700">{user.roleLabel}</span>
              </div>

              {/* Quick info */}
              <div className="mt-5 space-y-2.5">
                {[
                  { icon: Mail, label: user.username, color: "text-indigo-500" },
                  { icon: MapPin, label: user.hometown || "Chưa cập nhật", color: "text-teal-500" },
                  { icon: Calendar, label: user.dateOfBirth ? `Sinh ${user.dateOfBirth}` : "Chưa có ngày sinh", color: "text-purple-500" },
                  { icon: Calendar, label: `Tham gia ${user.joinDate}`, color: "text-emerald-500" },
                ].map(({ icon: Icon, label, color }) => (
                  <div key={label} className="flex items-center gap-2.5 text-xs text-gray-600">
                    <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                    <span className="truncate">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-2 gap-3">
            {STAT_CONFIG.map((s) => (
              <div key={s.label} className={`bg-gradient-to-br ${s.bg} rounded-2xl p-4 border border-white shadow-sm`}>
                <p className={`text-2xl font-bold bg-gradient-to-br ${s.gradient} bg-clip-text text-transparent`}>
                  {stats[s.key]}
                </p>
                <p className="text-xs text-gray-500 mt-0.5 font-medium leading-tight">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right column: tabs ── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Tab bar */}
          <div className="flex gap-2 bg-white rounded-2xl border border-gray-100 p-1.5 shadow-sm">
            {(["info", "password"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === tab
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-200"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                {tab === "info" ? "Thông tin cá nhân" : "Bảo mật"}
              </button>
            ))}
          </div>

          {/* ── Tab: Info ── */}
          {activeTab === "info" && (
            <div className="space-y-4">
              {/* Personal info card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-bold text-gray-900">Thông tin cá nhân</h3>
                  {!isEditing ? (
                    <button
                      onClick={startEdit}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Chỉnh sửa
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={cancelEdit}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-all"
                      >
                        <X className="w-3.5 h-3.5" />
                        Huỷ
                      </button>
                      <button
                        onClick={saveEdit}
                        disabled={saving}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md shadow-indigo-200 transition-all disabled:opacity-60"
                      >
                        {saving ? (
                          <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        {saving ? "Đang lưu..." : "Lưu"}
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="grid grid-cols-2 gap-4">
                    <EditField label="Họ và tên" value={draft.name} onChange={set("name")} placeholder="Nguyễn Văn A" />
                    <EditField label="Tên đăng nhập" value={draft.username} onChange={set("username")} placeholder="nguyenvana" />
                    <EditField label="Ngày sinh" value={draft.dateOfBirth} onChange={set("dateOfBirth")} type="date" />
                    <EditField label="Quê quán" value={draft.hometown} onChange={set("hometown")} placeholder="Hà Nội, Việt Nam" />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    <InfoRow label="Họ và tên" value={user.name} />
                    <InfoRow label="Tên đăng nhập" value={user.username} />
                    <InfoRow label="Ngày sinh" value={user.dateOfBirth || "—"} />
                    <InfoRow label="Quê quán" value={user.hometown || "—"} />
                    <InfoRow label="Mã nhân viên" value={user.employeeId} />
                    <InfoRow label="Ngày tham gia" value={user.joinDate} />
                    <InfoRow label="Vai trò" value={user.roleLabel} />
                  </div>
                )}
              </div>

              {/* Account status */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-base font-bold text-gray-900 mb-4">Trạng thái tài khoản</h3>
                <div className="space-y-3">
                  {[
                    {
                      title: "Tài khoản",
                      desc: "Tài khoản đang hoạt động và đã xác minh",
                      badge: "Đang hoạt động",
                      badgeStyle: "bg-emerald-100 text-emerald-700",
                    },
                    {
                      title: "Xác thực 2 lớp",
                      desc: "Thêm lớp bảo mật cho tài khoản",
                      badge: "Chưa bật",
                      badgeStyle: "bg-gray-100 text-gray-500",
                    },
                    {
                      title: "Đăng nhập gần nhất",
                      desc: "23/05/2026 lúc 08:45 SA",
                      badge: "Hôm nay",
                      badgeStyle: "bg-indigo-100 text-indigo-700",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-indigo-100 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                      </div>
                      <span className={`text-xs font-semibold px-3 py-1.5 rounded-xl ${item.badgeStyle}`}>
                        {item.badge}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent trips */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-gray-900">Chuyến đi gần đây</h3>
                  <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors">
                    Xem tất cả <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-3">
                  {recentTrips.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-6">Chưa có chuyến đi nào được gán</p>
                  ) : (
                    recentTrips.map((trip) => {
                      const cfg = TRIP_STATUS[trip.status];
                      return (
                        <div
                          key={trip.id}
                          className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-indigo-100 transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center shrink-0">
                            <Bus className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{trip.name}</p>
                            <div className="flex items-center gap-3 mt-0.5">
                              <span className="text-xs text-gray-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {trip.date}
                              </span>
                              <span className="text-xs text-gray-400">{trip.round}</span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${cfg.bg} ${cfg.text}`}>
                              {cfg.label}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── Tab: Password / Security ── */}
          {activeTab === "password" && (
            <div className="space-y-4">
              {/* Change password */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Đổi mật khẩu</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Mật khẩu nên dài ít nhất 8 ký tự</p>
                  </div>
                </div>
                <ChangePasswordPanel />
              </div>

              {/* Security tips */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-base font-bold text-gray-900 mb-4">Lời khuyên bảo mật</h3>
                <div className="space-y-3">
                  {[
                    { done: true, text: "Sử dụng mật khẩu đủ mạnh (8+ ký tự, chữ hoa, số, ký tự đặc biệt)" },
                    { done: false, text: "Bật xác thực 2 lớp (2FA) để bảo vệ tài khoản" },
                    { done: true, text: "Không chia sẻ mật khẩu với người khác" },
                    { done: false, text: "Đổi mật khẩu định kỳ mỗi 3 tháng" },
                  ].map((tip, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${tip.done ? "bg-emerald-100" : "bg-gray-100"}`}>
                        {tip.done ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <AlertCircle className="w-3 h-3 text-gray-400" />
                        )}
                      </div>
                      <p className={`text-sm ${tip.done ? "text-gray-600" : "text-gray-400"}`}>{tip.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Login history */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-base font-bold text-gray-900 mb-4">Lịch sử đăng nhập</h3>
                <div className="space-y-3">
                  {[
                    { time: "23/05/2026 – 08:45", device: "Chrome · Windows 11", location: "Hà Nội, VN", current: true },
                    { time: "22/05/2026 – 17:10", device: "Safari · iPhone 15", location: "Hà Nội, VN", current: false },
                    { time: "21/05/2026 – 09:02", device: "Chrome · MacOS", location: "Hà Nội, VN", current: false },
                  ].map((log, i) => (
                    <div key={i} className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 border border-gray-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-gray-800">{log.device}</p>
                          {log.current && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              Hiện tại
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{log.time} · {log.location}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
