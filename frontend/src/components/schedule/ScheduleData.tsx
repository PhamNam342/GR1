export type Round = {
  id: number;
  name: string;
  departure_time: string;
  end_time: string;
  status: "Doing" | "Done" | "Upcoming";
};

export type TripSchedule = {
  id: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  rounds: Round[];
};

export type ScheduleEvent = {
  id: number;
  tripName: string;
  roundName: string;
  // ngày hiển thị trên calendar
  date: string;
  // giờ hiển thị
  startDate: string;
  endDate: string;
  // dùng cho round
  startTime: string;
  endTime: string;
  status: "Done" | "Doing" | "Upcoming";
  pickup: string;
  dropoff: string;
  busPlate: string;
  role: string;
  passengerCount: number;
};
export type CalendarEvent = {
  id: number;
  tripName: string;
  startDate: string;
  endDate: string;
  status: "Done" | "Doing" | "Upcoming";
  description: string;
};
export const STATUS_CONFIG = {
  Done: {
    label: "Hoàn thành",
    bg: "bg-emerald-100",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },

  Doing: {
    label: "Đang chạy",
    bg: "bg-blue-100",
    text: "text-blue-700",
    dot: "bg-blue-500",
  },

  Upcoming: {
    label: "Sắp tới",
    bg: "bg-amber-100",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
} as const;

export const WEEKDAYS_SHORT = [
  "CN",
  "T2",
  "T3",
  "T4",
  "T5",
  "T6",
  "T7",
];