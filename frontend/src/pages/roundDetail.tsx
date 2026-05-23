import { useState,useEffect } from "react";
import { useParams } from "react-router-dom";
import { Button } from "../components/button";
import { useNavigate} from "react-router-dom" ;
import { Badge } from "../components/badge";
import { FileSpreadsheet, MessageSquare, Printer, Phone } from "lucide-react";
import { Input } from "../components/input";
import { ArrowLeft, Bus, Clock, User } from "lucide-react";
import { socket } from "../lib/socket";
import { apiUrl } from "../lib/api";
interface round {
  id: number;
  round_name: string;
  trip_name:string;
  description: string;
  buses: number;
  departure_time: string;
  end_time: string;
  status: "Doing " | "Done" | "Cancel";
  progress: number;
  checkedIn: number;
  total_passengers: number;
  trip_id: number;
}
interface Passenger {
  id: number;
  name:string;
  checkedIn : boolean;
  phone : string | null;
  checkInTime: string | null;
  note: string;
}
interface buses{
  id: number;
  registration_number: string;
  bus_code: string;
  driver_name: string;
  //driver_phone: string;
  assigned: boolean;
  passengers: Passenger[];

}
interface CheckInSocketEvent {
  roundId: number;
  busId: number;
  passengerId: number;
  note?: string;
  checkedIn: boolean;
  checkInTime: string;
}
export function RoundDetail() {
  const { roundId } = useParams();
  const navigate = useNavigate();
  const [buses, setBuses] = useState<buses[]>([]);
  const [round, setRound] = useState<round | null>(null);
  const [fetchError, setFetchError] = useState("");
  const [selectedBus, setSelectedBus] = useState<number | null>(null);
  const [savingPassengerIds, setSavingPassengerIds] = useState<number[]>([]);
  const fetchRoundDetail = async () => {
    try {
      setFetchError("");
      const response = await fetch(apiUrl(`/api/rounds/${roundId}`), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch round details");
      }

      const data = await response.json();
      setRound(data.roundDetail.roundData);
      console.log(data.roundDetail);
      setBuses(data.roundDetail.busesData);
      console.log("Fetched round details:", data);
    } catch (error) {
      console.error("Error fetching round details:", error);
      setFetchError("Khong ket noi duoc du lieu round details. Kiem tra backend localhost:3000 va endpoint /api/rounds/:roundId.");
    }
  };

  useEffect(() => {
    fetchRoundDetail();
  }, [roundId]);
  const formatDate = (date?: string | Date) => {
  if (!date) return "N/A";

  const d = new Date(date); // OK cả string hoặc timestamp

  if (isNaN(d.getTime())) return "Invalid";

  return d.toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};
  const selectedBusData = buses.find((bus) => bus.id === selectedBus);
  // Hàm xử lý check-in cho từng hành khách
  const handleCheckBox = async (busId: number, passengerId: number, checked: boolean) => {
    try {
      setSavingPassengerIds((prev) => [...prev, passengerId]);

      const response = await fetch(apiUrl(`/api/rounds/${roundId}/check-in`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          roundId: Number(roundId),
          busId,
          passengerId: passengerId,
          checkedIn: checked,
          note:"",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update check-in status");
      }

      const data = await response.json();
      setBuses((prev) =>
      prev.map((bus) =>
        bus.id !== busId
          ? bus
          : {
              ...bus,
              passengers: bus.passengers.map((p) =>
                p.id !== passengerId
                  ? p
                  : {
                      ...p,
                      checkedIn: checked,
                      checkInTime: data.data?.checkInTime ?? (checked ? new Date().toISOString() : null),
                      note: data.data?.note ?? "",
                    }
              ),
            }
      )
    );
      console.log("Check-in updated:", data);
    } catch (error) {
      console.error("Error updating check-in status:", error);
    } finally {
      setSavingPassengerIds((prev) => prev.filter((id) => id !== passengerId)); // Bỏ ID khỏi danh sách đang lưu
    }
  };
  const handleNoteChange = (busId: number | null, passengerId: number, note: string) => {
  setBuses((prevBuses) =>
    prevBuses.map((bus) =>
      bus.id === busId
        ? {
            ...bus,
            passengers: bus.passengers.map((p) =>
              p.id === passengerId
                ? {
                    ...p,
                    note: note,
                  }
                : p
            ),
          }
        : bus
    )
  );
};
useEffect(() => {
  socket.on("passenger_checkin_updated", (event: CheckInSocketEvent) => {
    if (Number(roundId) !== event.roundId) return;

    setBuses((prev) =>
      prev.map((bus) =>
        bus.id !== event.busId
          ? bus
          : {
              ...bus,
              passengers: bus.passengers.map((p) =>
                p.id !== event.passengerId
                  ? p
                  : {
                      ...p,
                      checkedIn: event.checkedIn,
                      checkInTime: event.checkInTime,
                      note: event.note ?? "",
                    }
              ),
            }
      )
    );
  });

  return () => {
    socket.off("passenger_checkin_updated");
    socket.off();
  };
}, [roundId]);
return (
    <div>
      <div className="mb-6">
        <div className="flex justify-start">
          <Button
            variant="ghost"
            onClick={() => navigate("/rounds")}
            className="mb-3 text-indigo-600 hover:bg-indigo-50 rounded-lg"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Rounds
          </Button>
        </div>

        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-2 text-white/90 text-sm items-start">
              <h1 className="text-2xl font-bold !text-white mb-2">{round?.round_name}</h1>
              <p className="text-white/90 text-sm mb-3">{round?.trip_name}</p>
              <div className="flex items-center gap-4 text-white/90 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>
                    {formatDate(round?.departure_time)} - {formatDate(round?.end_time)}
                  </span>
                </div>
                <Badge className="bg-white/20 text-white font-medium px-3 py-1 text-xs backdrop-blur-sm">
                  {round?.status ?? "Unknown"}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {fetchError ? (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {fetchError}
        </div>
      ) : null}

      <div className="mb-6">
        <div className="bg-white/80 backdrop-blur-xl rounded-xl shadow-lg p-5 border border-gray-200/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Buses ({buses.length})</h2>
            <div className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
              <p className="text-xs text-amber-800 font-medium">
                <strong>Note:</strong> You can only access trip assigned to you
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {buses.map((bus) => {
              const isSelected = selectedBus === bus.id;
              const checkedIn = bus.passengers.filter((p) => p.checkedIn).length;
              const total = bus.passengers.length;
              const busProgress = total > 0 ? Math.round((checkedIn / total) * 100) : 0;

              return (
                <button
                  key={bus.id}
                  onClick={() => bus.assigned && setSelectedBus(bus.id)}
                  disabled={!bus.assigned}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50 shadow-lg"
                      : bus.assigned
                      ? "border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50"
                      : "border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        bus.assigned
                          ? "bg-gradient-to-br from-indigo-500 to-purple-500"
                          : "bg-gray-400"
                      }`}
                    >
                      <Bus className="w-5 h-5 text-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-900 text-sm truncate">{bus.bus_code}</h3>
                        {!bus.assigned && (
                          <Badge className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5">
                            Locked
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600">{bus.registration_number}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-2 text-xs">
                    <User className="w-3.5 h-3.5 text-gray-500" />
                    <span className={bus.assigned ? "text-indigo-600 font-semibold" : "text-gray-500"}>
                      {bus.driver_name}
                      {bus.assigned && " (You)"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-gray-600">Attendance</span>
                    <span className="font-bold text-gray-900">
                      {checkedIn}/{total}
                    </span>
                  </div>

                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        busProgress === 100
                          ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                          : busProgress >= 50
                          ? "bg-gradient-to-r from-indigo-500 to-purple-500"
                          : "bg-gradient-to-r from-amber-500 to-orange-500"
                      }`}
                      style={{ width: `${busProgress}%` }}
                    ></div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        {!selectedBus ? (
          <div className="bg-white/80 backdrop-blur-xl rounded-xl shadow-lg p-12 border border-gray-200/50 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bus className="w-10 h-10 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Select a Bus</h3>
            <p className="text-gray-600 text-sm">
              Choose a bus from the list to view and manage passenger attendance
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white/80 backdrop-blur-xl rounded-xl shadow-lg border border-gray-200/50 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-indigo-50/30 border-b-2 border-indigo-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-16">
                        Check
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Check-in Time
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Note
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-200">
                    {selectedBusData?.passengers.map((passenger) => {
                      const saving = savingPassengerIds.includes(passenger.id);

                      return (
                        <tr
                          key={passenger.id}
                          className={`transition-colors ${
                            passenger.checkedIn
                              ? "bg-gradient-to-r from-emerald-50/50 to-teal-50/50"
                              : "hover:bg-indigo-50/30"
                          }`}
                        >
                          <td className="px-4 py-4">
                            <input
                              type="checkbox"
                              checked={passenger.checkedIn}
                              disabled={saving}
                              onChange={(e) =>
                                handleCheckBox(selectedBus, passenger.id, e.target.checked)
                              }
                              className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer transition-all hover:scale-110"
                            />
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-white text-xs ${
                                  passenger.checkedIn
                                    ? "bg-gradient-to-br from-emerald-500 to-teal-500"
                                    : "bg-gradient-to-br from-gray-400 to-gray-500"
                                }`}
                              >
                                {passenger.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()
                                  .slice(0, 2)}
                              </div>
                              <span className="font-semibold text-gray-900 text-sm">{passenger.name}</span>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <span>{passenger.phone}</span>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            {passenger.checkedIn && passenger.checkInTime ? (
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1.5 bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span className="text-xs font-semibold">
                                    {formatDate(passenger.checkInTime)}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400 italic">Not checked in</span>
                            )}
                          </td>

                          <td className="px-4 py-4">
                            {passenger.checkedIn ? (
                              <div className="relative">
                                <MessageSquare className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                                <Input
                                  type="text"
                                  value={passenger.note}
                                  onChange={(e) =>
                                    handleNoteChange(selectedBus, passenger.id, e.target.value)
                                  }
                                  placeholder="Add note..."
                                  className="h-9 pl-8 text-sm border-gray-200 focus:border-indigo-400 rounded-lg"
                                />
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400 italic">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 h-11 rounded-xl shadow-lg text-white">
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Export to Excel
              </Button>
              <Button
                onClick={() => window.print()}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 h-11 rounded-xl shadow-lg text-white"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print Report
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
