import { format, isToday, parseISO } from "date-fns";
import { vi } from "date-fns/locale";
import { MapPin, Bus, User } from "lucide-react";
import { type ScheduleEvent, STATUS_CONFIG } from "./ScheduleData";
type Props = {
  events: ScheduleEvent[];
};
export function TableView({ events }: Props) {
  const sorted = [...events].sort((a, b) => {
    const d = a.date.localeCompare(b.date);
    if (d !== 0) return d;
    return a.startTime.localeCompare(b.startTime);
  });

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-100">
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Ngày</th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Chuyến đi</th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Vòng</th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Giờ</th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Lộ trình</th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Xe bus</th>
            <th className="text-center px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Hành khách</th>
            <th className="text-center px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {sorted.map((ev, idx) => {
            const cfg = STATUS_CONFIG[ev.status];
            const date = parseISO(ev.date);
            const today = isToday(date);
            return (
              <tr
                key={ev.id}
                className={`transition-colors hover:bg-indigo-50/30 ${
                  today ? "bg-indigo-50/20" : idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                }`}
              >
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className={`font-semibold text-sm block ${today ? "text-indigo-700" : "text-gray-800"}`}>
                    {format(date, "dd/MM/yyyy")}
                  </span>
                  <span className="text-xs text-gray-400 capitalize block">
                    {format(date, "EEEE", { locale: vi })}
                  </span>
                  {today && (
                    <span className="text-xs font-semibold text-indigo-500">Hôm nay</span>
                  )}
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-gray-900 text-sm">{ev.tripName}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <User className="w-3 h-3" />
                    {ev.role}
                  </p>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{ev.roundName}</td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className="font-medium text-gray-800 text-sm block">{ev.startTime}</span>
                  <span className="text-xs text-gray-400">→ {ev.endTime}</span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    {ev.pickup} → {ev.dropoff}
                  </div>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Bus className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    {ev.busPlate}
                  </div>
                </td>
                <td className="px-5 py-4 text-center">
                  <span className="font-semibold text-gray-800">{ev.passengerCount}</span>
                  <span className="text-xs text-gray-400 ml-1">người</span>
                </td>
                <td className="px-5 py-4 text-center">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                    {cfg.label}
                  </span>
                </td>
              </tr>
            );
          })}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={8} className="px-5 py-16 text-center text-gray-400">
                Không có lịch trình nào.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
