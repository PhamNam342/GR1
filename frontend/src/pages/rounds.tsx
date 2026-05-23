import { useEffect, useState } from "react";
import { Eye, Trash2, Sparkles, Clock, CheckCircle2 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../components/button";
import { Badge } from "../components/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/select";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

interface round {
  id: number;
  name: string;
  description: string;
  buses: number;
  departure_time: string;
  end_time: string;
  status: "Doing " | "Done" | "Cancel" | "Upcoming";
  progress: number;
  checkedIn: number;
  total_passengers: number;
  trip_id: number;
}
interface trip {
  id: number;
  name: string;
  description: string;
  buses: number;
  total_rounds: number;
  total_passengers: number;
  status: "Doing " | "Done" | "Cancel" | "Upcoming";
}
export function RoundManagement() {
  const location = useLocation();
  const [rounds, setRounds] = useState<round[]>([]);
  const [trips, setTrips] = useState<trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<number | null>(null);
  const [fetchError, setFetchError] = useState("");

  const fetchRound = async () => {
    try {
      setFetchError("");
      const response = await fetch(`${API_BASE_URL}/api/rounds`);

      if (!response.ok) {
        throw new Error("Failed to fetch rounds");
      }

      const data = await response.json();
      setRounds(data.Rounddata ?? []);
      setTrips(data.Tripdata ?? []);
      console.log("Fetched rounds:", data);
      
      // Auto-select trip if passed from Trip page
      if (location.state?.tripId) {
        setSelectedTrip(location.state.tripId);
      }
    } catch (error) {
      console.error("Error fetching rounds:", error);
      setFetchError("Khong ket noi duoc du lieu rounds. Kiem tra backend localhost:3000 va endpoint /api/rounds.");
    }
  };

  useEffect(() => {
    fetchRound();
  }, []);

  const checktoken = localStorage.getItem("token");
   if(checktoken){
    console.log(checktoken);
  }

  const filteredRounds = rounds.filter((round) => {
    const matchesTrip = selectedTrip === null || round.trip_id === selectedTrip;

    return matchesTrip;
  });
  const getStatusConfig = (status: string) => {
  switch (status) {
    case "Doing":
      return {
        label: "Doing",
        badge: "bg-emerald-100 text-emerald-700",
        icon: Clock,
        border: "border-emerald-200",
      };
    case "Done":
      return {
        label: "Done",
        badge: "bg-blue-100 text-blue-700",
        icon: CheckCircle2,
        border: "border-blue-200",
      };
    case "Cancel":
      return {
        label: "Cancelled",
        badge: "bg-red-100 text-red-700",
        icon: Trash2,
        border: "border-red-200",
      };
    case "Upcoming":
      return {
        label: "Upcoming",
        badge: "bg-yellow-100 text-yellow-700",
        icon: Clock,
        border: "border-yellow-200",
    };
    default:
      return {
        label: "Unknown",
        badge: "bg-gray-100 text-gray-700",
        icon: Clock,
        border: "border-gray-200",
      };
  }
};
const getProgressBarColor = (progress: number) => {
    if (progress === 100) return "bg-gradient-to-r from-emerald-500 to-teal-500";
    if (progress >= 50) return "bg-gradient-to-r from-indigo-500 to-purple-500";
    if (progress > 0) return "bg-gradient-to-r from-amber-500 to-orange-500";
    return "bg-gray-300";
  };
  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };
  return (
    <div>
      <div className="mb-6 relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full mb-3 border border-white/30">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span className="text-white text-xs font-semibold">Attendance Tracking</span>
          </div>
          <h1 className="text-3xl font-black text-white mb-2 drop-shadow-lg">Round Management</h1>
          <p className="text-white/90 text-sm font-medium">Track attendance progress for each trip round</p>
        </div>
      </div>

      {/* Trip Selector */}
      <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg p-5 mb-5 border border-gray-200/50">
        <div className="flex items-center gap-4">
          <label className="font-bold text-gray-700 text-sm">Select Trip:</label>
          <Select value={selectedTrip?.toString() ?? "all"} onValueChange={(value) => setSelectedTrip(value === "all" ? null : Number(value))}>
            <SelectTrigger className="w-[400px] h-11 rounded-xl border-gray-200 text-sm bg-white shadow-sm">
              <SelectValue placeholder="Choose a trip" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All trips</SelectItem>
              {trips.map((trip) => (
                <SelectItem key={trip.id} value={trip.id.toString()}>
                  {trip.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {fetchError ? (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {fetchError}
        </div>
      ) : null}

      {/* Rounds List */}
      <div className="space-y-4">
        {filteredRounds.map((round) => {
          const statusConfig = getStatusConfig(round.status);
          const StatusIcon = statusConfig.icon;
          return (
            <div
              key={round.id}
              className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200/50 hover:shadow-2xl transition-all group hover:scale-[1.01]"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-base font-black text-gray-900">{round.name}</h3>
                    <Badge className={`${statusConfig.badge} ${statusConfig.border} font-semibold px-3 py-1 text-xs shadow-md border`}>
                      <StatusIcon className="w-3.5 h-3.5 mr-1.5 inline" />
                      {statusConfig.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                    <Clock className="w-4 h-4" />
                    <span>
                      {formatTime(round.departure_time)} - {formatTime(round.end_time)}
                    </span>
                  </div>
                </div>
                {round.status === "Upcoming" ? (
                  <Button
                    disabled
                    className="bg-gray-300 text-gray-500 rounded-xl text-sm h-10 px-5 cursor-not-allowed"
                  >
                  <Clock className="w-4 h-4 mr-2" />
                  Not Started
                </Button>
              ) : (
              <Link to={`/rounds/${round.id}`}>
                <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl text-sm h-10 px-5 shadow-xl shadow-indigo-300 transition-all hover:scale-105">
                <Eye className="w-4 h-4 mr-2" />
                View Details
                </Button>
                </Link>
              )}
              </div>

              {/* Progress Section */}
              <div className="space-y-3 bg-gradient-to-br from-gray-50 to-indigo-50/30 rounded-xl p-5 border-2 border-gray-100 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-700">Attendance Progress</span>
                  <div className="flex items-center gap-3">
                    <span className="font-black text-gray-900 text-base">
                      {round.checkedIn} / {round.total_passengers}
                    </span>
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-full font-black shadow-md border border-indigo-200">
                      {round.progress}%
                    </span>
                  </div>
                </div>
                <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                  <div
                    className={`h-full ${getProgressBarColor(round.progress)} transition-all duration-500 rounded-full shadow-lg`}
                    style={{ width: `${round.progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
