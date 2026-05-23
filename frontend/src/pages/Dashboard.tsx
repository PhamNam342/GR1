import { Bus, MapPin, TrendingUp, Users } from "lucide-react";
import { Button } from "../components/button";
import { Calendar, MapIcon, Navigation, CheckCircle2 } from "lucide-react";
import { ImageWithFallback } from "../components/ImageWithFallback";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
export function Dashboard() {
  // Giá trị thử 
  const authContext = useContext(AuthContext);
  if (!authContext) {
    return <div>Loading...</div>; // Hoặc bạn có thể hiển thị một thông báo lỗi nếu context không được cung cấp
  }
  const { user } = authContext;
    const stats = [
    {
      title: "Total Trips",
      value: "24",
      icon: MapPin,
      gradient: "from-indigo-500 to-purple-500",
      bgGradient: "from-indigo-50 to-purple-50",
      trend: "+12%",
      trendLabel: "from last month",
    },
    {
      title: "Total Rounds",
      value: "156",
      icon: Bus,
      gradient: "from-emerald-500 to-teal-500",
      bgGradient: "from-emerald-50 to-teal-50",
      trend: "+8%",
      trendLabel: "from last month",
    },
    {
      title: "Total Passengers",
      value: "1,842",
      icon: Users,
      gradient: "from-rose-500 to-pink-500",
      bgGradient: "from-rose-50 to-pink-50",
      trend: "+23%",
      trendLabel: "from last month",
    },
  ];

  return (
   <div>
      {/* Welcome Hero with Image */}
      <div className="mb-6 relative overflow-hidden rounded-3xl shadow-2xl group">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1557223563-8db8e5e7d90b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2FjaCUyMGJ1cyUyMGx1eHVyeSUyMGV4dGVyaW9yfGVufDF8fHx8MTc3NDgwMDcyOHww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Luxury tour bus"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/95 via-purple-900/90 to-pink-900/95"></div>
        </div>
        <div className="relative z-10 p-8">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full mb-4 border border-white/30">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
            <span className="text-white text-xs font-semibold">System Online</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 drop-shadow-lg">Welcome back, {user?.name || "User"}! 👋</h1>
          <p className="text-white/90 text-sm">Here's your overview for today - {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 right-20 w-40 h-40 bg-white/5 rounded-full"></div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className={`relative bg-gradient-to-br ${stat.bgGradient} rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all cursor-pointer border border-white/50 hover:scale-[1.03] overflow-hidden group`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/30 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${stat.gradient} rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 shadow-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs font-bold">{stat.trend}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs font-bold uppercase tracking-wider">{stat.title}</p>
                  <p className="text-4xl font-black text-gray-900 mb-1">{stat.value}</p>
                  <p className="text-xs text-gray-500 font-medium">{stat.trendLabel}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity with Map Button */}
      <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-gray-200/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-xl">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">Recent Activity</h2>
              <p className="text-xs text-gray-500 font-medium">Latest updates and events</p>
            </div>
          </div>
          <Button className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 h-11 px-5 rounded-xl text-sm text-white shadow-xl shadow-teal-300 hover:scale-105 transition-all">
            <MapIcon className="w-4 h-4 mr-2" />
            View Route Map
          </Button>
        </div>
        
        {/* Map Preview Section */}
        <div className="mb-6 relative rounded-2xl overflow-hidden bg-gradient-to-br from-teal-50 to-emerald-50 border-2 border-dashed border-teal-300 group hover:border-teal-500 transition-all cursor-pointer shadow-lg hover:shadow-xl">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1759802524049-2421ddaee0fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwbWFwJTIwbmF2aWdhdGlvbnxlbnwxfHx8fDE3NzQ3NjQ0MDV8MA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Route map"
            className="w-full h-56 object-cover opacity-40 group-hover:opacity-60 group-hover:scale-105 transition-all duration-500"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-teal-900/60 to-transparent">
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-3 border-2 border-white/40 group-hover:scale-110 transition-transform">
                <Navigation className="w-8 h-8 text-white" />
              </div>
              <p className="text-white font-black text-xl mb-1 drop-shadow-lg">Track Real-Time Routes</p>
              <p className="text-white/90 text-sm font-medium">Monitor all active bus locations and routes</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { action: "New trip created", trip: "Hanoi - Ha Long Bay", time: "2 hours ago", color: "indigo", icon: MapPin },
            { action: "Attendance completed", trip: "Saigon City Tour", time: "4 hours ago", color: "emerald", icon: CheckCircle2 },
            { action: "Bus assigned", trip: "Da Nang Beach Trip", time: "5 hours ago", color: "purple", icon: Bus },
            { action: "New passenger added", trip: "Hue Heritage Tour", time: "1 day ago", color: "rose", icon: Users },
          ].map((activity, index) => {
            const ActivityIcon = activity.icon;
            return (
              <div key={index} className="flex items-center gap-4 p-4 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all border-2 border-transparent hover:border-indigo-200 group cursor-pointer shadow-sm hover:shadow-md">
                <div className={`w-12 h-12 bg-gradient-to-br from-${activity.color}-100 to-${activity.color}-50 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all shadow-md border border-${activity.color}-200`}>
                  <ActivityIcon className={`w-6 h-6 text-${activity.color}-600`} />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-900 text-sm">{activity.action}</p>
                  <p className="text-xs text-gray-600 font-medium">{activity.trip}</p>
                </div>
                <span className="text-xs text-gray-500 font-semibold bg-gray-100 px-3 py-1.5 rounded-full">{activity.time}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
    