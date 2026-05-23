import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Bus,
  ClipboardCheck,
  Users,
  MapPin,
  BarChart3,
  Shield,
  ChevronRight,
  CheckCircle,
  Globe,
  Zap,
} from "lucide-react";

// ─── Animated counter ────────────────────────────────────────────────────────
function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      setCount((c) => {
        if (c + step >= target) { clearInterval(timer); return target; }
        return c + step;
      });
    }, 20);
    return () => clearInterval(timer);
  }, [target]);
  return <>{count.toLocaleString("vi-VN")}{suffix}</>;
}

// ─── Feature card ─────────────────────────────────────────────────────────────
function FeatureCard({
  icon: Icon, title, desc, accent, lightBg,
}: {
  icon: React.ElementType; title: string; desc: string; accent: string; lightBg: string;
}) {
  return (
    <div className="group bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-default">
      <div className={`w-12 h-12 rounded-xl ${lightBg} flex items-center justify-center mb-4`}>
        <Icon className={`w-6 h-6 ${accent}`} />
      </div>
      <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
    </div>
  );
}

// ─── Main ────────────────────────────────────────────────────────────────────
export function Landing() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-purple-50/40 overflow-x-hidden">

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/90 backdrop-blur-xl border-b border-gray-200/60 shadow-lg shadow-indigo-100/40"
          : "bg-transparent"
      }`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-300/50">
              <Bus className="w-4 h-4 text-white" />
            </div>
            <span className={`font-bold text-lg tracking-tight transition-colors ${scrolled ? "text-gray-900" : "text-white"}`}>
              TourBus <span className="text-indigo-500">Admin</span>
            </span>
          </div>
          <Link
            to="/login"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold transition-all shadow-lg shadow-indigo-300/50 hover:scale-105"
          >
            Đăng nhập
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-16 overflow-hidden">
        {/* Background photo with light overlay */}
        <img
          src="https://images.unsplash.com/photo-1741243413320-466eb3bc99e2?w=1920&h=1080&fit=crop&auto=format"
          alt="Bus trên đường phố"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Bright gradient overlay — indigo/purple matching the app header */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/90 via-purple-600/85 to-pink-600/80" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-indigo-50" />

        {/* Decorative blobs */}
        <div className="absolute top-20 -left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-32 -right-20 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/30 bg-white/15 backdrop-blur-sm text-white text-xs font-semibold mb-8 tracking-wide">
            <Zap className="w-3.5 h-3.5 text-yellow-300" />
            Hệ thống quản lý điểm danh thế hệ mới
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6 text-white drop-shadow-lg">
            Quản lý đoàn xe
            <br />
            <span className="text-yellow-300 drop-shadow-md">thông minh hơn</span>
          </h1>

          <p className="text-lg sm:text-xl text-white/80 leading-relaxed max-w-2xl mx-auto mb-10">
            Nền tảng điểm danh và quản lý xe bus du lịch toàn diện — theo dõi hành khách, phân công xe, giám sát lịch trình theo thời gian thực.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login"
              className="group flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-white text-indigo-700 text-base font-bold hover:bg-indigo-50 transition-all shadow-2xl shadow-indigo-900/30 hover:scale-105"
            >
              Đăng nhập hệ thống
              <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#features"
              className="flex items-center gap-2 px-8 py-4 rounded-2xl border-2 border-white/40 hover:border-white/70 text-base font-semibold text-white hover:bg-white/10 transition-all"
            >
              Xem tính năng
            </a>
          </div>

          <p className="mt-8 text-xs text-white/50 font-medium tracking-wide">
            Được tin dùng bởi các công ty du lịch hàng đầu Việt Nam
          </p>
        </div>

        {/* Dashboard mockup */}
        <div className="relative mt-20 w-full max-w-5xl mx-auto">
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-indigo-50 to-transparent pointer-events-none z-10" />
          <div className="relative rounded-2xl border border-white/40 bg-white/20 backdrop-blur-md overflow-hidden shadow-2xl shadow-indigo-900/30 ring-1 ring-white/30">
            {/* Browser bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/20 bg-white/10">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400/80" />
                <div className="w-3 h-3 rounded-full bg-amber-400/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
              </div>
              <div className="flex-1 mx-4">
                <div className="bg-white/20 rounded-md px-3 py-1 text-xs text-white/60 font-mono w-64 mx-auto text-center backdrop-blur-sm">
                  tourbus.admin.vn/app
                </div>
              </div>
            </div>
            {/* Fake header bar */}
            <div className="h-10 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 flex items-center px-4 gap-3">
              <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center">
                <Bus className="w-3 h-3 text-white" />
              </div>
              <span className="text-white text-xs font-bold">TourBus Admin</span>
            </div>
            {/* Fake dashboard */}
            <div className="bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30 p-5 grid grid-cols-4 gap-3">
              {[
                { label: "Chuyến hôm nay", value: "8", gradient: "from-indigo-500 to-purple-600", bg: "bg-indigo-50" },
                { label: "Đang di chuyển", value: "3", gradient: "from-blue-500 to-cyan-500", bg: "bg-blue-50" },
                { label: "Hành khách", value: "247", gradient: "from-emerald-500 to-teal-500", bg: "bg-emerald-50" },
                { label: "Đúng giờ", value: "96%", gradient: "from-amber-500 to-orange-500", bg: "bg-amber-50" },
              ].map((card) => (
                <div key={card.label} className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">{card.label}</p>
                  <p className={`text-xl font-black bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent`}>
                    {card.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30 px-5 pb-5 grid grid-cols-3 gap-3">
              <div className="col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-4 h-28 flex items-end gap-1">
                {[40, 65, 50, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
                  <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-indigo-500 to-purple-400 transition-all"
                    style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-2.5">
                {[
                  { plate: "29B-123.45", color: "bg-emerald-400" },
                  { plate: "30A-456.78", color: "bg-blue-400" },
                  { plate: "29C-789.01", color: "bg-amber-400" },
                ].map(({ plate, color }) => (
                  <div key={plate} className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${color}`} />
                    <span className="text-xs text-gray-500 font-mono">{plate}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="relative py-20 px-6 bg-white border-y border-gray-100 shadow-sm">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: 1200, suffix: "+", label: "Chuyến đã quản lý" },
            { value: 48, suffix: " xe", label: "Xe bus đang hoạt động" },
            { value: 15000, suffix: "+", label: "Hành khách phục vụ" },
            { value: 99, suffix: "%", label: "Uptime hệ thống" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-4xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                <Counter target={s.value} suffix={s.suffix} />
              </p>
              <p className="text-sm text-gray-500 mt-1.5 font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 px-6 bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold tracking-widest uppercase mb-4">
              Tính năng
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
              Mọi thứ bạn cần để{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                vận hành hiệu quả
              </span>
            </h2>
            <p className="text-gray-500 mt-4 max-w-xl mx-auto text-base leading-relaxed">
              Từ điểm danh hành khách đến quản lý lịch trình — tất cả trong một nền tảng duy nhất.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard icon={ClipboardCheck} title="Điểm danh thời gian thực"
              desc="Ghi nhận điểm danh hành khách ngay lập tức. Cảnh báo khi khách ngồi sai xe, đảm bảo không ai bị bỏ lại."
              accent="text-indigo-600" lightBg="bg-indigo-100" />
            <FeatureCard icon={Bus} title="Quản lý xe & tài xế"
              desc="Phân công xe bus và hướng dẫn viên cho từng chuyến. Theo dõi trạng thái xe theo thời gian thực."
              accent="text-blue-600" lightBg="bg-blue-100" />
            <FeatureCard icon={MapPin} title="Quản lý lộ trình"
              desc="Thiết lập các vòng đi với điểm đón, điểm trả. Xem tiến độ từng vòng qua thanh progress trực quan."
              accent="text-teal-600" lightBg="bg-teal-100" />
            <FeatureCard icon={Users} title="Quản lý hành khách"
              desc="Cơ sở dữ liệu hành khách đầy đủ. Phát hiện và highlight hành khách ở sai xe ngay lập tức."
              accent="text-rose-600" lightBg="bg-rose-100" />
            <FeatureCard icon={BarChart3} title="Báo cáo & thống kê"
              desc="Dashboard trực quan với số liệu tổng hợp. Export báo cáo Excel chỉ bằng một cú nhấp."
              accent="text-amber-600" lightBg="bg-amber-100" />
            <FeatureCard icon={Shield} title="Phân quyền linh hoạt"
              desc="Admin, Tour Guide, Driver với quyền riêng biệt. Tour guide chỉ điểm danh xe được phân công."
              accent="text-purple-600" lightBg="bg-purple-100" />
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 px-6 bg-white border-t border-gray-100">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold tracking-widest uppercase mb-4">
              Quy trình
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">Đơn giản từ ngày đầu</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden sm:block absolute top-9 left-[22%] right-[22%] h-px bg-gradient-to-r from-indigo-200 via-purple-300 to-pink-200" />
            {[
              { step: "01", title: "Tạo chuyến đi", desc: "Nhập thông tin chuyến, phân công xe bus và hướng dẫn viên cho từng vòng.", color: "from-indigo-500 to-purple-600" },
              { step: "02", title: "Lên danh sách khách", desc: "Thêm hành khách và phân bổ vào từng xe. Hệ thống ghi nhận vị trí mặc định.", color: "from-purple-500 to-pink-500" },
              { step: "03", title: "Điểm danh & giám sát", desc: "Hướng dẫn viên điểm danh trực tiếp, admin theo dõi toàn bộ trên dashboard.", color: "from-pink-500 to-rose-500" },
            ].map(({ step, title, desc, color }) => (
              <div key={step} className="relative flex flex-col items-center text-center">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 shadow-lg shadow-indigo-200 ring-4 ring-white`}>
                  <span className="text-lg font-black text-white font-mono">{step}</span>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Benefits strip ── */}
      <section className="py-14 px-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-t border-indigo-100">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-5">
          {[
            "Không cần cài đặt thêm",
            "Dữ liệu an toàn, mã hóa",
            "Hỗ trợ đa thiết bị",
            "Cập nhật liên tục miễn phí",
          ].map((text) => (
            <div key={text} className="flex items-center gap-2.5 text-sm text-gray-700 font-medium">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
              {text}
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA banner ── */}
      <section className="py-24 px-6 bg-white border-t border-gray-100">
        <div className="max-w-3xl mx-auto relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-2xl shadow-indigo-300/50">
          {/* Decorative elements */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white/10 rounded-full" />
          <div className="absolute top-0 left-0 right-0 h-px bg-white/20" />

          <div className="relative px-8 py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-5 ring-2 ring-white/30">
              <Globe className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-4">
              Sẵn sàng trải nghiệm?
            </h2>
            <p className="text-white/75 text-base mb-8 max-w-md mx-auto leading-relaxed">
              Đăng nhập ngay để bắt đầu quản lý đoàn xe du lịch của bạn một cách thông minh và hiệu quả hơn.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-white text-indigo-700 text-base font-bold hover:bg-indigo-50 transition-all shadow-xl hover:scale-105"
            >
              Đăng nhập ngay
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-50 border-t border-gray-100 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
              <Bus className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-gray-700">TourBus Admin</span>
          </div>
          <p className="text-xs text-gray-400">© 2026 TourBus Admin. Hệ thống quản lý xe bus du lịch.</p>
          <Link to="/login" className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold transition-colors">
            Đăng nhập →
          </Link>
        </div>
      </footer>
    </div>
  );
}
