import { Outlet, Link, useLocation } from "react-router";
import { Bus,  LogOut, ChevronDown, ChevronRight, User, Settings,  PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState } from "react"; // useState de quan ly trang thai mo rong cua menu trip va trang thai dropdown profile
import { ImageWithFallback } from "./ImageWithFallback";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";

export function DashboardLayout() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("AuthContext is not provided");
  }
  const { user } = context;
  if (!user) {
    throw new Error("User is not authenticated");
  }
  const location = useLocation();
  const [tripExpanded, setTripExpanded] = useState(true);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const menuItems = [
    { path: "/home", label: "Dashboard", roles: [1, 2, 3] },
    { path: "/passengers", label: "Passengers", roles: [1, 2] },
    { path: "/attendance", label: "Attendance", roles: [1, 2] },
    { path: "/users", label: "Users", roles: [1] },
    { path: "/schedule", label: "Schedule", roles: [2, 3] },
  ];

  const tripSubItems = [
    { path: "/trips", label: "All Trips" , roles: [1, 2] },
    { path: "/rounds", label: "Rounds", roles: [1, 2] },
    { path: "/buses", label: "Buses", roles: [1, 2] },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  const isTripSection = () => {
    return location.pathname.startsWith("/trips") || 
           location.pathname.startsWith("/rounds") || 
           location.pathname.startsWith("/buses");
  };
  const filteredMenu = menuItems.filter(item =>
  item.roles.includes(user.role_id)
);
const filteredTripSubItems = tripSubItems.filter(item =>
  item.roles.includes(user.role_id)
);
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30">
      {/* Header with Gradient & Bus Image */}
      <header className="fixed top-0 left-0 right-0 h-16 z-20 shadow-xl">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"></div>
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1683898107917-5e7bd1633aa9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b3VyJTIwYnVzJTIwc2lkZSUyMHZpZXclMjBtb2Rlcm58ZW58MXx8fHwxNzc0ODAwNzI4fDA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Tour bus"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/80 via-purple-900/70 to-pink-900/80 backdrop-blur-sm"></div>
        </div>

        <div className="relative h-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Sidebar Toggle Button */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 rounded-xl hover:bg-white/20 transition-all group mr-2 backdrop-blur-sm"
              title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
              ) : (
                <PanelLeftClose className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
              )}
            </button>
            
            <div className="w-10 h-10 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center shadow-2xl shadow-indigo-900/50 ring-2 ring-white/30 group-hover:scale-110 transition-transform">
              <Bus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white !text-lg font-bold drop-shadow-lg !text-white brightness-125">TourBus Admin</h1>
              <p className="text-white/80 text-xs">Management Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Profile Dropdown */}
            <div className="relative z-50">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-3 hover:bg-white/20 rounded-xl px-3 py-2 transition-all group backdrop-blur-sm"
              >
                <div className="text-right">
                  <div className="text-sm font-semibold text-white drop-shadow">{user?.name || "Admin"}</div>
                  <div className="text-xs text-white/80">admin@tourbus.com</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-semibold text-sm shadow-xl ring-2 ring-white/40 group-hover:ring-white/60 transition-all group-hover:scale-110">
                  AD
                </div>
                <ChevronDown className={`w-4 h-4 text-white/80 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {/* Dropdown Menu */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-[100]">
                  <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-100">
                    <p className="text-sm font-bold text-gray-900">Admin User</p>
                    <p className="text-xs text-gray-600">admin@tourbus.com</p>
                  </div>
                  <div className="p-2">
                    <Link
                      to="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-all text-sm text-gray-700 font-medium"
                    >
                      <User className="w-4 h-4" />
                      View Profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-all text-sm text-gray-700 font-medium"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                  </div>
                  <div className="p-2 border-t border-gray-100">
                    <Link
                      to="/"
                      onClick={() => {
                        localStorage.removeItem("token");
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-rose-50 transition-all text-sm text-rose-600 font-semibold"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar - Collapsible */}
      <aside 
        className={`fixed left-0 top-16 bottom-0 bg-white/80 backdrop-blur-xl shadow-sm border-r border-gray-200/50 transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'w-0 -translate-x-full opacity-0' : 'w-56 translate-x-0 opacity-100'
        }`}
      >
        <nav className="p-3 h-full overflow-y-auto">
          <ul className="space-y-1">
            {filteredMenu.map((item) => {
              const active = isActive(item.path);
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center px-4 py-2.5 rounded-lg transition-all text-sm font-medium ${
                      active
                        ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-200"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            
            {/* Trip Dropdown */}
            <li>
              <button
                onClick={() => setTripExpanded(!tripExpanded)}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition-all text-sm font-medium ${
                  isTripSection()
                    ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-200"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span>Trips</span>
                {tripExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
              {tripExpanded && (
                <ul className="mt-1 ml-4 space-y-1">
                  {filteredTripSubItems.map((item) => {
                    const active = isActive(item.path);
                    return (
                      <li key={item.path}>
                        <Link
                          to={item.path}
                          className={`flex items-center px-4 py-2 rounded-lg transition-all text-sm ${
                            active
                              ? "bg-indigo-100 text-indigo-700 font-semibold"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main 
        className={`mt-16 p-6 transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'ml-0' : 'ml-56'
        }`}
      >
        <Outlet /> {/* Đây là nơi các component con sẽ được render dựa trên route */}
      </main>
    </div>
  );
}