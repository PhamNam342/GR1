import type { CalendarEvent } from "./ScheduleData";
import { STATUS_CONFIG } from "./ScheduleData";
import { format, parseISO } from "date-fns";
type Props = {
  event: CalendarEvent;
};
export function CalendarEventCard({ event }: Props) {
  const cfg = STATUS_CONFIG[event.status];

  return (
    <div className="p-3 rounded-xl border bg-white shadow-sm">
      <div className="flex justify-between items-start gap-2">
        <p className="font-semibold text-sm truncate">
          {event.tripName}
        </p>

        <span className={`text-xs px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
          {cfg.label}
        </span>
      </div>

      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
        {event.description}
      </p>

      <p className="text-[11px] text-gray-400 mt-2">
        {format(parseISO(event.startDate), "dd/MM")} → {format(parseISO(event.endDate), "dd/MM")}
      </p>
    </div>
  );
}