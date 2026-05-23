import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Calendar, Table } from "lucide-react";
import {
  format,
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
} from "date-fns";
import { vi } from "date-fns/locale";
import {
  STATUS_CONFIG,
} from "../components/schedule/ScheduleData";

import type {
  ScheduleEvent,
  CalendarEvent,
  TripSchedule,
} from "../components/schedule/ScheduleData";
import { WeekView } from "../components/schedule/WeekView";
import { MonthView } from "../components/schedule/MonthView";
import { TableView } from "../components/schedule/TableView";
import { apiUrl } from "../lib/api";
type ViewMode = "week" | "month" | "table";
type StatusFilter = "all" | "Done" | "Doing" | "Upcoming";
const VIEW_LABELS: Record<ViewMode, string> = {
  week: "Tuần",
  month: "Tháng",
  table: "Bảng",
};

const STATUS_FILTER_LABELS: Record<StatusFilter, string> = {
  all: "Tất cả",
  Done: "Hoàn thành",
  Doing: "Đang chạy",
  Upcoming: "Sắp tới",
};
export function Schedule(){
    const [viewMode, setViewMode] = useState<ViewMode>("week");
    // Bo loc thoi gian
    const [statusFilter, setStatusFilter] = useState<"all" | "Done" | "Doing" | "Upcoming">("all");
    // Hien thi ngay
    const [currentDate, setCurrentDate] = useState(new Date());
    // Tao event cho schedule
    const [roundEvents, setRoundEvents] = useState<ScheduleEvent[]>([]);
    const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
    // Bien doi du lieu
    const transformScheduleData = (
        trips: TripSchedule[]
        ): ScheduleEvent[] => {
        return trips.flatMap((trip) =>
            trip.rounds.map((round) => ({
                id: round.id,
                tripName: trip.name,
                roundName: round.name,
                date: round.departure_time,
                // cho MONTH/WEEK
                startDate: trip.start_date,
                endDate: trip.end_date,
                startTime: format(
                     new Date(round.departure_time),
                     "HH:mm"
                ),

                endTime: format(
                    new Date(round.end_time),
                    "HH:mm"
                ),

                status:
                    round.status === "Done"
                    ? "Done"
                    : round.status === "Doing"
                    ? "Doing"
                    : "Upcoming",
                pickup: "Chưa cập nhật",
                dropoff: "Chưa cập nhật",
                busPlate: "Chưa cập nhật",
                role: "Tour Guide",          
                passengerCount: 0,
            }))
        );
    };
    // Hàm transform celandar
    const transformCalendarData = (
        trips: TripSchedule[]
        ): CalendarEvent[] => {
    return trips.map((trip) => ({
        id: trip.id,
        tripName: trip.name,
        startDate: trip.start_date,
        endDate: trip.end_date,

        status:
            new Date() > new Date(trip.end_date)
            ? "Done"
            : new Date() < new Date(trip.start_date)
            ? "Upcoming"
            : "Doing",
        description: trip.description,
        }));
        };
    const fetchSchedule = async () =>{
        try{
        const response = await fetch(apiUrl("/api/Schedule"), {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`,
            },
        });
        if (!response.ok) {
        throw new Error("Failed to fetch round details");
            }
        const result = await response.json();
        console.log(result);
        const transformedRounds =
        transformScheduleData(result.data);

        const transformedTrips =
        transformCalendarData(result.data);

        setRoundEvents(transformedRounds);
        setCalendarEvents(transformedTrips);
    }catch(error){
        console.log("Error: ", error);
    }
    }
    useEffect(()=>{
        fetchSchedule();
    },[])
    // Ham lui lich
    const navigatePrev = () => {
        if (viewMode === "week") setCurrentDate((d) => subWeeks(d, 1));
        else if (viewMode === "month") setCurrentDate((d) => subMonths(d, 1));
    };

    const navigateNext = () => {
        if (viewMode === "week") setCurrentDate((d) => addWeeks(d, 1));
        else if (viewMode === "month") setCurrentDate((d) => addMonths(d, 1));
     };

    const calendarTitle =
        viewMode === "week"
            ? `${format(startOfWeek(currentDate, { weekStartsOn: 1 }), "d/M")} – ${format(endOfWeek(currentDate, { weekStartsOn: 1 }), "d/M/yyyy")}`
            : format(currentDate, "MMMM yyyy", { locale: vi });

    const filteredTripEvents =
        statusFilter === "all"
        ? roundEvents
        : roundEvents.filter((e) => e.status === statusFilter);
    // Lấy số lượng trip của user
    const stats = {
        total: calendarEvents.length,
        Done: calendarEvents.filter(
        (e) => e.status === "Done"
        ).length,
        Doing: calendarEvents.filter(
            (e) => e.status === "Doing"
        ).length,
        Upcoming: calendarEvents.filter(
            (e) => e.status === "Upcoming"
        ).length,
        };
    const statCards = [
        {
            label: "Tổng lịch",
            value: stats.total,
            gradient: "from-indigo-500 to-purple-500",
        },

        {
            label: "Hoàn thành",
            value: stats.Done,
            gradient: "from-emerald-500 to-green-500",
        },

        {     
            label: "Đang chạy",
            value: stats.Doing,
            gradient: "from-blue-500 to-cyan-500",
        },

        {
            label: "Sắp tới",
            value: stats.Upcoming,
            gradient: "from-amber-500 to-orange-500",
        },
    ];
    return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lịch trình</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Xem lịch làm việc và các chuyến đi được phân công
          </p>
        </div>

        {/* View switcher */}
        <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 p-1 shadow-sm">
          {(["week", "month", "table"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === mode
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-200"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {mode === "table" ? <Table className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
              {VIEW_LABELS[mode]}
            </button>
          ))}
        </div>
      </div>
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs font-medium text-gray-500">{s.label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{s.value}</p>
            <div
              className={`mt-2 h-1 rounded-full bg-gradient-to-r ${s.gradient} opacity-70`}
              style={{ width: `${Math.max(10, (s.value / stats.total) * 100)}%` }}
            />
          </div>
        ))}
      </div>

      {/* Main calendar / table card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          {viewMode !== "table" ? (
            <div className="flex items-center gap-3">
              <button
                onClick={navigatePrev}
                className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <h2 className="text-base font-bold text-gray-800 min-w-[180px] text-center capitalize">
                {calendarTitle}
              </h2>
              <button
                onClick={navigateNext}
                className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
              >
                Hôm nay
              </button>
            </div>
          ) : (
            <h2 className="text-base font-bold text-gray-800">Tất cả lịch trình</h2>
          )}

          {/* Status filter (table view only) */}
          {viewMode === "table" && (
            <div className="flex items-center gap-2">
              {(["all", "Done", "Doing", "Upcoming"] as StatusFilter[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    statusFilter === s
                      ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-200"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {STATUS_FILTER_LABELS[s]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* View content */}
        {viewMode === "week" && <WeekView currentDate={currentDate} events={calendarEvents}/>}
        {viewMode === "month" && <MonthView currentDate={currentDate} events={calendarEvents} />}
        {viewMode === "table" && <TableView events={filteredTripEvents} />}
      </div>

      {/* Legend (calendar views only) */}
      {viewMode !== "table" && (
        <div className="flex items-center gap-6 flex-wrap">
          <p className="text-xs text-gray-400 font-medium">Trạng thái:</p>
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <div key={key} className="flex items-center gap-2 text-xs text-gray-600">
              <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
              {cfg.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
