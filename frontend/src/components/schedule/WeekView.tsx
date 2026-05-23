import { format, startOfWeek, addDays,isToday, parseISO, getDay } from "date-fns";
import { WEEKDAYS_SHORT } from "./ScheduleData";
import type { CalendarEvent } from "./ScheduleData";
import { CalendarEventCard } from "./CalendarCard";
type Props ={
    currentDate : Date;
    events: CalendarEvent[];
};
export function WeekView ({currentDate, events}: Props){
    const weekStart = startOfWeek(currentDate,{weekStartsOn:1});
    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
// Lấy ngày 
  const getEventsForDay = (date: Date) =>
  events.filter((e) => {
    const start = parseISO(e.startDate);
    const end = parseISO(e.endDate);

    return start <= date && date <= end;
  });
  return (
    <div className="grid grid-cols-7 gap-3">
      {days.map((day, i) => {
        const dayEvents = getEventsForDay(day);
        const today = isToday(day);
        const hasEvents = dayEvents.length > 0;

        return (
          <div key={i} className="flex flex-col gap-2">
            {/* Day header */}
            <div
              className={`rounded-xl p-3 text-center border transition-all ${
                today
                  ? "bg-gradient-to-br from-indigo-500 to-purple-600 border-transparent shadow-lg shadow-indigo-200"
                  : hasEvents
                  ? "bg-white border-indigo-100 shadow-sm"
                  : "bg-white/60 border-gray-100"
              }`}
            >
              <p className={`text-xs font-medium mb-1 ${today ? "text-indigo-100" : "text-gray-400"}`}>
                {WEEKDAYS_SHORT[getDay(day)]}
              </p>
              <p className={`text-lg font-bold ${today ? "text-white" : "text-gray-800"}`}>
                {format(day, "d")}
              </p>
              <p className={`text-xs mt-0.5 ${today ? "text-indigo-100" : "text-gray-400"}`}>
                {format(day, "MM/yyyy")}
              </p>
              {dayEvents.length > 0 && (
                <div
                  className={`mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${
                    today ? "bg-white/20 text-white" : "bg-indigo-50 text-indigo-600"
                  }`}
                >
                  {dayEvents.length} chuyến
                </div>
              )}
            </div>

            {/* Events list */}
            <div className="space-y-2 min-h-[120px]">
              {dayEvents.length === 0 ? (
                <div className="h-20 rounded-xl border-2 border-dashed border-gray-100 flex items-center justify-center">
                  <span className="text-xs text-gray-300">Rảnh</span>
                </div>
              ) : (
                dayEvents.map((ev) => <CalendarEventCard key={ev.id} event={ev} />)
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
