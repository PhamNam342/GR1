import { useEffect, useState } from "react";
import { Search, Plus, Download, RefreshCw, Eye, Edit, Trash2, Upload, FileSpreadsheet} from "lucide-react";
import { Button } from "../components/button";
import { Input } from "../components/input";
import { Badge } from "../components/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/select";
import { StatusDropdown } from "../components/StatusDropdown";
import { ImageWithFallback } from "../components/ImageWithFallback";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
//import { exportTripsToExcel } from "../utils/exportExcel";
import { toast } from "sonner";
import { apiUrl } from "../lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../components/alert-dialog"
interface trip {
  id: number;
  name: string;
  description: string;
  buses: number;
  total_rounds: number;
  total_passengers: number;
  status: "Doing" | "Done" | "Cancel" | "Upcoming";
}

export function TripManagement() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [trips, setTrips] = useState<trip[]>([]);
  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);
  const auth = useContext(AuthContext);
  if (!auth) return null;
  const { user } = auth;
  const fetchTrip = async () => {
    // Gọi API để lấy dữ liệu trip
    try{
      const response = await fetch(apiUrl("/api/trips"));
      if(!response.ok){
        throw new Error("Failed to fetch trips");
      }
      const data = await response.json();
      setTrips(data.data);
      console.log("Fetched trips:", data);
    } catch(error){
      console.error("Error fetching trips:", error);
    }
    // const response = await fetch("/api/trips");
    // const data = await response.json();
    // setTrips(data);
  }
  useEffect(() => {
    fetchTrip();
  }, []);

  const checktoken = localStorage.getItem("token");
   if(checktoken){
    console.log(checktoken);
   }

  const filteredTrips = trips.filter((trip) => {
    const matchesSearch = trip.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || trip.status === statusFilter; // nếu filter là "all" thì hiển thị tất cả, ngược lại chỉ hiển thị những trip có status trùng với filter
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Doing":
        return "bg-blue-100 text-blue-700 border border-blue-200";
      case "Done":
        return "bg-green-100 text-green-700 border border-green-200";
      case "Cancel":
        return "bg-red-100 text-red-700 border border-red-200";
      case "Upcoming":
        return "bg-yellow-100 text-yellow-700 border border-yellow-200";
      default:
        return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  const handleExport = () => {
    //exportTripsToExcel(trips);
    toast.success("Trips exported successfully!");
  };
  // Xoá trip
  const handleDeleteTrip = async (id: number) => {
  try {
    console.log(id);
    const response = await fetch(apiUrl(`/api/admin/deleteTrip/${id}`), {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${checktoken}`,
      },
    });

    if (!response.ok) {
      throw new Error("Delete failed");
    }

    setTrips((prev) => prev.filter((trip) => trip.id !== id));

    toast.success("Trip deleted successfully!");
  } catch (error) {
    console.error(error);
    toast.error("Delete failed!");
  }
};

  // Cập nhật trạng thái trip
  const handleStatusChange = async (tripId: number, newStatus: string) => {
    try {
      setUpdatingStatusId(tripId);
      const response = await fetch(apiUrl(`/api/admin/updateTripStatus/${tripId}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${checktoken}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Update failed");
      }

      setTrips((prev) =>
        prev.map((trip) =>
          trip.id === tripId ? { ...trip, status: newStatus as "Doing" | "Done" | "Cancel" | "Upcoming" } : trip
        )
      );

      toast.success("Trip status updated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Update failed!");
    } finally {
      setUpdatingStatusId(null);
    }
  };
  return (
    <div>
      {/* Hero Section with Background */}
      <div className="relative mb-6 rounded-2xl overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 p-8 shadow-xl">
        <div className="absolute inset-0 bg-black/20"></div>
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1759150308121-5dd5e3c918b6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b3VyJTIwYnVzJTIwZmxlZXQlMjBtb2Rlcm58ZW58MXx8fHwxNzc0Nzk4OTI1fDA&ixlib=rb-4.1.0&q=80&w=1080"
          alt="Tour bus fleet"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-white mb-2">Trip Management</h1>
          <p className="text-white/90 text-sm">Manage all tour trips, routes, and itineraries</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white/80 backdrop-blur-xl rounded-xl shadow-sm p-4 mb-5 border border-gray-200/50">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search trips..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10 border-gray-200 focus:border-indigo-400 rounded-lg text-sm bg-white"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] h-10 rounded-lg border-gray-200 text-sm bg-white">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Doing">Doing</SelectItem>
                <SelectItem value="Done">Done</SelectItem>
              <SelectItem value="Cancel">Cancel</SelectItem>
              <SelectItem value="Upcoming">Upcoming</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            { user?.role_id === 1 && (
            <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 h-10 px-4 rounded-lg text-sm shadow-lg shadow-indigo-200"
             onClick={() => navigate('/trips/new')}>
              <Plus className="w-4 h-4 mr-2" />
              New Trip
            </Button>
            )}
            <Button className="bg-emerald-600 hover:bg-emerald-700 h-10 px-4 rounded-lg text-sm text-white shadow-lg shadow-emerald-200">
              <Upload className="w-4 h-4 mr-2" />
              Import Excel
            </Button>
            <Button className="bg-teal-600 hover:bg-teal-700 h-10 px-4 rounded-lg text-sm text-white shadow-lg shadow-teal-200" onClick={handleExport}>
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
            <Button variant="outline" size="icon" className="h-10 w-10 rounded-lg border-gray-200 hover:bg-indigo-50 hover:border-indigo-300">
              <Download className="w-4 h-4 text-indigo-600" />
            </Button>
            <Button variant="outline" size="icon" className="h-10 w-10 rounded-lg border-gray-200 hover:bg-purple-50 hover:border-purple-300">
              <RefreshCw className="w-4 h-4 text-purple-600" />
            </Button>
          </div>
        </div>
      </div>

      {/* Trips Table */}
      <div className="bg-white/80 backdrop-blur-xl rounded-xl shadow-lg border border-gray-200/50 overflow-hidden">

  {/* HEADER */}
  <div className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_2fr] px-5 py-3 text-xs font-semibold text-gray-700 uppercase bg-gray-50">
  <div>Trip Name</div>
  <div>Description</div>
  <div>Passengers</div>
  <div>Rounds</div>
  <div>Status</div>
  <div className="text-center">Actions</div>
</div>

  {/* BODY */}
  <div className="divide-y">
  {filteredTrips.map((trip) => (
    <div
      key={trip.id}
      className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_2fr] items-center px-5 py-4 hover:bg-indigo-50/50 transition-colors"
    >
      <div className="font-semibold text-sm">{trip.name}</div>

      <div className="text-sm text-gray-600">{trip.description}</div>

      <div>
        <Badge className="bg-indigo-100 text-indigo-700 text-xs">
          {trip.total_passengers} passengers
        </Badge>
      </div>

      <div>
        <Badge className="bg-purple-100 text-purple-700 text-xs">
          {trip.total_rounds} rounds
        </Badge>
      </div>

      <div>
        {user?.role_id === 1 ? (
          <StatusDropdown 
            value={trip.status} 
            onChange={(value) => handleStatusChange(trip.id, value)} 
            disabled={updatingStatusId === trip.id}
          />
        ) : (
          <Badge className={`${getStatusColor(trip.status)} text-xs`}>
            {trip.status}
          </Badge>
        )}
      </div>

      {/* FIX ACTION */}
      <div className="flex justify-center gap-2">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => navigate('/rounds', { state: { tripId: trip.id, tripName: trip.name } })}
        >
          <Eye className="w-4 h-4" />
        </Button>
      { user?.role_id === 1 &&(
        <>
        <Button variant="ghost" size="sm">
          <Edit className="w-4 h-4" />
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm">
              <Trash2 className="w-4 h-4 text-rose-600" />
            </Button>
          </AlertDialogTrigger>
        <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                  Delete Trip
              </AlertDialogTitle>

        <AlertDialogDescription>
            Are you sure you want to delete
            <span className="font-semibold"> {trip.name}</span> ?
            This action cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>

    <AlertDialogFooter>
      <AlertDialogCancel>
        Cancel
      </AlertDialogCancel>

      <AlertDialogAction
        onClick={() => handleDeleteTrip(trip.id)}
        className="bg-rose-600 hover:bg-rose-700"
      >
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
</>
 )}
      </div>
    </div>
  ))}
</div>
</div>
</div>
  );
}
