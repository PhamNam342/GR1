import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isToday,
  parseISO,
  isWithinInterval,
} from "date-fns";
import { STATUS_CONFIG } from "./ScheduleData";
import type { CalendarEvent } from "./ScheduleData";

type Props = {
  currentDate: Date;
  events: CalendarEvent[],
};

export function MonthView({ currentDate, events }: Props) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  const getEventsForDay = (date: Date) =>
  events.filter((e) =>
    isWithinInterval(date, {
      start: parseISO(e.startDate),
      end: parseISO(e.endDate),
    })
  );

  const inMonth = (date: Date) =>
    date.getMonth() === currentDate.getMonth();

  return (
    <div>
      {/* Weekday labels */}
      <div className="grid grid-cols-7 mb-2">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-gray-400 py-2">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day, i) => {
          const dayEvents = getEventsForDay(day);
          const today = isToday(day);
          const outside = !inMonth(day);

          return (
            <div
              key={i}
              className={`rounded-xl p-2 min-h-[88px] border transition-all ${
                today
                  ? "bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 shadow-sm"
                  : outside
                  ? "bg-gray-50/50 border-gray-100/50"
                  : "bg-white border-gray-100 hover:border-indigo-200"
              }`}
            >
              <p
                className={`text-xs font-bold mb-1.5 w-6 h-6 flex items-center justify-center rounded-full ${
                  today
                    ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow"
                    : outside
                    ? "text-gray-300"
                    : "text-gray-700"
                }`}
              >
                {format(day, "d")}
              </p>

              <div className="space-y-1">
                {dayEvents.slice(0, 2).map((ev) => {
                  const cfg = STATUS_CONFIG[ev.status];
                  return (
                    <div
                      key={ev.id}
                      className={`rounded-md px-1.5 py-0.5 text-xs truncate font-medium ${cfg.bg} ${cfg.text}`}
                    >
                       {ev.tripName.split("–")[1]?.trim() ?? ev.tripName}
                    </div>
                  );
                })}
                {dayEvents.length > 2 && (
                  <p className="text-xs text-gray-400 pl-1">+{dayEvents.length - 2} thêm</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
