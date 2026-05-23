import { Clock, MapPin, Bus } from "lucide-react";
import {
  STATUS_CONFIG,
} from "./ScheduleData";

import type {
  ScheduleEvent,
} from "./ScheduleData";
type EventCardProps = {
  event: ScheduleEvent;
  compact?: boolean;
};

export function EventCard({
  event,
  compact = false,
}: EventCardProps) {
  const cfg = STATUS_CONFIG[event.status];

  return (
    <div
      className={`bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all group ${
        compact ? "p-2.5" : "p-4"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p
            className={`font-semibold text-gray-900 truncate ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            {event.tripName}
          </p>

          {!compact && (
            <p className="text-xs text-gray-500 mt-0.5">
              {event.roundName}
            </p>
          )}
        </div>

        <span
          className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}
          />

          {compact
            ? cfg.label.split(" ")[0]
            : cfg.label}
        </span>
      </div>

      {!compact && (
        <div className="mt-3 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-3.5 h-3.5 shrink-0" />

            <span>
              {event.startTime} – {event.endTime}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 shrink-0" />

            <span className="truncate">
              {event.pickup} → {event.dropoff}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Bus className="w-3.5 h-3.5 shrink-0" />

            <span>{event.busPlate}</span>

            <span className="ml-auto text-gray-400">
              {event.passengerCount} khách
            </span>
          </div>
        </div>
      )}

      {compact && (
        <p className="text-xs text-gray-400 mt-1 truncate">
          {event.startTime} – {event.endTime}
        </p>
      )}
    </div>
  );
}