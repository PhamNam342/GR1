import { useEffect, useState } from 'react';
import { Button } from '../components/button';
import {  useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/tabs';
import { Input } from '../components/input';
import { Badge } from '../components/badge';
import { ArrowBigLeft, BusIcon, Clock, MapPin, Phone, Plus, Save, Trash2, User, Users } from 'lucide-react';
import { Label } from '../components/label';
import { Textarea } from '../components/Textarea';
import { toast, Toaster } from 'react-hot-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/select";
import { apiUrl } from '../lib/api';
interface TripData{
  id: number;
  name: string;
  description: string;
  buses: number;
  total_rounds: number;
  total_passengers: number;
  status: "Doing " | "Done" | "Cancel";
}
interface Round {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  description: string;
}

interface Passenger {
  id: string;
  name: string;
  phone: string;
  email: string;
  seatNumber: string;
  busId ?: number;
}

interface Bus {
  id: string;
  name: string;
  licensePlate: string;
  capacity: number;
  tourGuide: string;
}
interface TripBus {
  id: number;
  busId: number;
  tourGuideId: number;
  driverId: number;
}
interface tourGuides{
    id: number;
    name: string;
    date_of_birth: string;
    phone: string;
}
interface drivers{
    id: number;
    name: string;
    date_of_birth: string;
    phone: string;
}
interface availableBuses{
    id: number;
    bus_code: string;
    registration_number: string;
    capacity: number;
}
export function TripNew() {
    const [tripData, setTripData] = useState<TripData | null>(null);
    const [tripName, setTripName] = useState("");
    //const [tripDescription, setTripDescription] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [description, setDescription] = useState("");
    const [details, setDetails] = useState("");
    const [rounds, setRounds] = useState<Round[]>([]);
    const [passengers, setPassengers] = useState<Passenger[]>([]);
    const [buses] = useState<Bus[]>([]);
    const [activeTab, setActiveTab] = useState("trip-info");
    const [tripBuses, setTripBuses] = useState<TripBus[]>([]);
    const [tourGuides, setTourGuides] = useState<tourGuides[]>([]);
    const [drivers, setDrivers] = useState<drivers[]>([]);
    const [availableBuses, setAvailableBuses] = useState<availableBuses[]>([]);
    const navigate = useNavigate();
    const fetchTripData = async () => {
        try {
            const response = await fetch(apiUrl("/api/admin/tripInfo"));
            if (!response.ok) {
                throw new Error("Failed to fetch trip data");
            }
            const data = await response.json();
            setTourGuides(data.data.data.tourguide || []);
            setDrivers(data.data.data.driver || []);
            setAvailableBuses(data.data.data.buses || []);
            setTripData(data.data);
            console.log("Fetched trip data:", tripData);
        } catch (error) {
            console.error("Error fetching trip data:", error);

        }    
    };
    useEffect (() => {
        fetchTripData();
    }, []);
    useEffect(() => {
    console.log("Fetched trip data:", tripData);
    }, [tripData]);
    const addRound = () => {
    const newRound: Round = {
        id: Date.now().toString(),
        name: "",
        startTime: "",
        endTime: "",
        description: "",
        };

        setRounds([...rounds, newRound]);
        };
    const removeRound = (roundId: string) => {
        setRounds(rounds.filter((round) => round.id !== roundId));
    };
    // updateRound
    const updateRound = (roundId: string, field: keyof Round, value: string) => {
        setRounds(
        rounds.map((round) =>
            round.id === roundId ? { ...round, [field]: value } : round // neu id trung thi cap nhat truong, nguoc lai giu nguyen
        )
        );
    };
    //Passenger
    const addPassenger = () => {
    const newPassenger: Passenger = {
      id: Date.now().toString(),
      name: "",
      phone: "",
      email: "",
      seatNumber: "",
      busId: undefined,
    };
    setPassengers([...passengers, newPassenger]);
  };
  const removePassenger = (passengerId: string) => {
    setPassengers(passengers.filter((passenger)=> passenger.id!== passengerId));
  }
  const updatePassenger = (passengerId: string, field: keyof Passenger, value: string | number) => {
    setPassengers(
      passengers.map((passenger) =>
        passenger.id === passengerId ? { ...passenger, [field]: value } : passenger
      )
    );
  };
  //Bus

  const removeBus = (id: number) => {
  setTripBuses(tripBuses.filter((b) => b.id !== id));
};

  const handleSave = async () => {
    if (!tripName || !startDate || !endDate) {
      toast.error("Please fill in all required trip information!");
      setActiveTab("info");
      return;
    }
    // dũe liệu gửi cho backend
    const tripData = {
      tripName,
      description,
      details,
      startDate,
      endDate,
      rounds,
      passengers,
      tripBuses,
    };
    try {
      const response = await fetch(apiUrl("/api/admin/createTrip"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(tripData),
    }
    );    if (!response.ok) {
        throw new Error("Failed to create trip");
      }
    

    console.log("Trip data:", tripData);
    toast.success("Trip created successfully!");
    await fetchTripData();
    navigate("/trips");
  }catch (error) {
    console.error("Error creating trip:", error)
    toast.error("Failed to create trip. Please try again.")
    };
  }
  const updateTripBus = (
  id: number,
  field: keyof TripBus,
  value: string
) => {
  setTripBuses(
    tripBuses.map((b) =>
      b.id === id
        ? { ...b, [field]: Number(value) }
        : b
    )
  );
};
// Tripbus
const addTripBus = () => {
  const newTripBus: TripBus = {
    id: Date.now(),
    busId: 0,
    tourGuideId: 0,
    driverId: 0,
  };

  setTripBuses([...tripBuses, newTripBus]);
};
// xem tônge số hành khách đang có trên xe
const getPassengerCountForBus = (busId: number) => {
  return passengers.filter((p) => p.busId === busId).length;
};
// select bus
const isSelectedBus = (
  busId: number,
  currentTripBusId: number
) => {
  return tripBuses.some(
    (tb) =>
      tb.busId === busId &&
      tb.id !== currentTripBusId
  );
};
// select tourguide
const isSelectedGuide = ( 
  guideId: number,
  currentTripBusId: number
) => {
  return tripBuses.some(
    (tb) =>
      tb.tourGuideId === guideId &&
      tb.id !== currentTripBusId
  );
};
// select driver
const isSelectedDriver = (
  driverId: number,
  currentTripBusId: number
) => {
  return tripBuses.some(
    (tb) =>
      tb.driverId === driverId &&
      tb.id !== currentTripBusId
  );
};
    return (
        <div>
            <div className = "mb-6">
                <div className="flex justify-start">
                <Button
                variant ="ghost"
                onClick={()=> navigate("/trips")}
                className = " mb-3 text-indigo-600 hover:bg-indigo-50 rounded-lg justify-start "
                >
                <ArrowBigLeft className="w-5 h-5 mr-2"/>
                Back to Trips
                </Button>
                </div>
                <div className = "bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 shadow-xl">
                    <h1 className ="text-2xl font-bold text-white mb-2">Create New Trip</h1>
                    <p className="text-sm text-indigo-200">Fill in the details below to create a new trip.</p>
                </div>
            </div>  
            <div className = "bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border border-gray-200/50 p-6">
                <Tabs value= {activeTab} onValueChange={setActiveTab}>
                    {/* Tabs List dung de hien thi cac tab */}
                    <TabsList className = "grid w-full grid-cols-4 mb-6 bg-gray-100 p-1 rounded-xl">
                        <TabsTrigger value= "info" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md">
                            <MapPin className="w-4 h-4 mr-2" />
                            Trip Info
                        </TabsTrigger>
                        <TabsTrigger value="rounds" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md">
                        <Clock className="w-4 h-4 mr-2" />
                            Rounds ({rounds.length})
                        </TabsTrigger>
                        <TabsTrigger value="buses" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md">
                        <Users className="w-4 h-4 mr-2" />
                        Buses ({buses.length})
                        </TabsTrigger>
                        <TabsTrigger value="passengers" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md">
                            <BusIcon className="w-4 h-4 mr-2" />
                            Passenger ({passengers.length})
                        </TabsTrigger>  
                    </TabsList>
                    {/* Tabs Content dung de hien thi noi dung cua tung tab */}
                    <TabsContent value="info" className="space-y-4">
                        {/* Noi dung cho tab Trip Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className = "space-y-2">
                                <Label htmlFor="tripName" className="text-sm font-semibold text-gray-700">
                                 Trip Name <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                id = "tripName"
                                value = {tripName}
                                onChange={(e) => setTripName(e.target.value)}
                                placeholder="Enter trip name"
                                className="h-10 border-gray-200 focus:border-indigo-400 rounded-lg"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="startDate" className="text-sm font-semibold text-gray-700">
                                Start Date <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                id="startDate"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="h-10 border-gray-200 focus:border-indigo-400 rounded-lg"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="endDate" className="text-sm font-semibold text-gray-700">
                                End Date <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                id="endDate"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="h-10 border-gray-200 focus:border-indigo-400 rounded-lg"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description" className="text-sm font-semibold text-gray-700">
                            Description
                            </Label>
                            <Textarea
                            id="description"
                            placeholder="Enter trip description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="min-h-[100px] border-gray-200 focus:border-indigo-400 rounded-lg"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="details" className="text-sm font-semibold text-gray-700">
                            Details
                            </Label>
                            <Textarea
                            id="details"
                            placeholder="Enter additional details"
                            value={details}
                            onChange={(e) => setDetails(e.target.value)}
                            className="min-h-[100px] border-gray-200 focus:border-indigo-400 rounded-lg"
                            />
                        </div>
                    </TabsContent>
                    <TabsContent value="rounds">
                        {/* Noi dung cho tab Rounds */}
                        <div className = "flex justify-between items-center mb-4">
                            <p className = "text-sm text-gray-600">Add rounds</p>
                            <Button onClick={addRound} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 h-9 px-4 rounded-lg text-sm">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Round
                            </Button>
                        </div>
                        {rounds.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-600 font-medium">No rounds added yet</p>
                            <p className="text-sm text-gray-500 mt-1">Click "Add Round" to get started</p>
                            </div>
                        ) : (
                            <div className = "space-y-4">
                                {rounds.map((round, index) =>(
                                <div key={round.id} className = "bg-gray-50 rounded-xl p-4 border border-gray-200">
                                    <div className = "flex justify-between items-start mb-3">
                                        <Badge className="bg-indigo-100 text-indigo-700 font-semibold">Round {index + 1}</Badge>
                                        <Button 
                                        variant = "ghost"
                                        size= "sm"
                                        onClick= {()=> removeRound(round.id)}
                                        >
                                        <Trash2 className="w-4 h-4 text-rose-600" />
                                        </Button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs font-semibold text-gray-700">Round Name</Label>
                                                <Input
                                                placeholder="e.g., Departure to Ha Long"
                                                value={round.name}
                                                onChange={(e) => updateRound(round.id, "name", e.target.value)}
                                                className="h-9 text-sm border-gray-200"
                                                />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-semibold text-gray-700">Description</Label>
                                            <Input
                                            placeholder="Round description"
                                            value={round.description}
                                            onChange={(e) => updateRound(round.id, "description", e.target.value)}
                                            className="h-9 text-sm border-gray-200"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-semibold text-gray-700">Start Time</Label>
                                            <Input
                                            type="datetime-local"
                                            value={round.startTime}
                                            onChange={(e) => updateRound(round.id, "startTime", e.target.value)}
                                            className="h-9 text-sm border-gray-200"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-semibold text-gray-700">End Time</Label>
                                            <Input
                                            type="datetime-local"
                                            value={round.endTime}
                                            onChange={(e) => updateRound(round.id, "endTime", e.target.value)}
                                            className="h-9 text-sm border-gray-200"
                                            />
                                        </div>
                                    </div>
                                </div>
                                ))}
                            </div>
                            
                        )}
                    </TabsContent>
                    <TabsContent value="passengers">
                      {tripBuses.length > 0 && (
                      <div className="mb-4">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">

                    {/* Header */}
                        <div className="flex items-center justify-between mb-3">
                            <div>
                              <h2 className="text-base font-semibold text-gray-800">
                                Passenger Assignment Overview
                              </h2>

                              <p className="text-xs text-gray-500 mt-0.5">
                                Monitor bus capacity and passenger distribution
                              </p>
                            </div>

                          <Badge className="bg-indigo-100 text-indigo-700 px-2 py-0.5 text-xs">
                            {tripBuses.length} Bus
                              {tripBuses.length > 1 ? "es" : ""}
                          </Badge>
                        </div>

      {/* Bus Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {tripBuses.map((tb) => {
          const bus = availableBuses.find(
            (b) => b.id === tb.busId
          );

          const guide = tourGuides.find(
            (g) => g.id === tb.tourGuideId
          );

          const driver = drivers.find(
            (d) => d.id === tb.driverId
          );

          if (!bus) return null;

          const passengerCount =
            getPassengerCountForBus(tb.busId);

          const percentage =
            (passengerCount / bus.capacity) * 100;

          const isFull =
            passengerCount >= bus.capacity;

          return (
            <div
              key={tb.id}
              className="relative overflow-hidden rounded-lg border border-gray-200 bg-white p-3 shadow-sm"
            >

              {/* Side Accent */}
              <div
                className={`absolute left-0 top-0 h-full w-1 ${
                  isFull
                    ? "bg-rose-500"
                    : percentage >= 70
                    ? "bg-amber-400"
                    : "bg-emerald-500"
                }`}
              />

              {/* Top */}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-sm text-gray-800">
                    {bus.bus_code}
                  </h3>

                  <p className="text-xs text-gray-500">
                    {bus.registration_number}
                  </p>
                </div>

                <Badge
                  className={`text-[10px] px-1.5 py-0.5 ${
                    isFull
                      ? "bg-rose-100 text-rose-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {passengerCount}/{bus.capacity}
                </Badge>
              </div>

              {/* Progress */}
              <div className="mb-2">
                <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                  <span>Capacity</span>
                  <span>{Math.round(percentage)}%</span>
                </div>

                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isFull
                        ? "bg-rose-500"
                        : percentage >= 70
                        ? "bg-amber-400"
                        : "bg-indigo-500"
                    }`}
                    style={{
                      width: `${Math.min(
                        percentage,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Details */}
              <div className="space-y-1 text-xs">

                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Guide
                  </span>

                  <span className="font-medium text-gray-700">
                    {guide?.name || "N/A"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Driver
                  </span>

                  <span className="font-medium text-gray-700">
                    {driver?.name || "N/A"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Remaining
                  </span>

                  <span
                    className={`font-semibold ${
                      isFull
                        ? "text-rose-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {bus.capacity - passengerCount}
                  </span>
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  </div>
)}
{/*Phần button */}
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-sm text-gray-600">Add passengers for this trip</p>
                        <Button onClick={addPassenger} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 h-9 px-4 rounded-lg text-sm">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Passenger
                        </Button>
                        </div>
                        {passengers.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                            <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-600 font-medium">No passengers added yet</p>
                            <p className="text-sm text-gray-500 mt-1">Click "Add Passenger" to get started</p>
                        </div>
                        ) : (
                            <div className="space-y-4">
                                {passengers.map((passenger, index) => (
                                <div key={passenger.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                <div className="flex justify-between items-start mb-3">
                                    <Badge className="bg-purple-100 text-purple-700 font-semibold">Passenger {index + 1}</Badge>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removePassenger(passenger.id)}
                                        className="h-8 px-2 text-rose-600 hover:bg-rose-50"
                                        >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label className="text-xs font-semibold text-gray-700">Full Name</Label>
                                        <div className="relative">
                                        <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                                        <Input
                                            placeholder="Enter full name"
                                            value={passenger.name}
                                            onChange={(e) => updatePassenger(passenger.id, "name", e.target.value)}
                                            className="h-9 pl-8 text-sm border-gray-200"
                                        />
                                        </div>
                                    </div>
                                <div className="space-y-1">
                                    <Label className="text-xs font-semibold text-gray-700">Phone Number</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                                        <Input
                                        placeholder="+84 xxx xxx xxx"
                                        value={passenger.phone}
                                        onChange={(e) => updatePassenger(passenger.id, "phone", e.target.value)}
                                        className="h-9 pl-8 text-sm border-gray-200"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs font-semibold text-gray-700">
                                    Assigned Bus
                                  </Label>

                                <Select
                                  value={String(passenger.busId || "")}
                                  onValueChange={(value) =>
                                  updatePassenger(
                                  passenger.id,
                                  "busId",
                                  Number(value)
                                  )
                                }
                                    >
                                <SelectTrigger className="h-9 text-sm border-gray-200 bg-white">
                                  <SelectValue placeholder="Choose a bus" />
                                </SelectTrigger>

                              <SelectContent>
                                {tripBuses.map((tripBus) => {
                                  const bus = availableBuses.find(
                                  (b) => b.id === tripBus.busId
                                    );

                            if (!bus) return null;

                            return (
                                <SelectItem
                                  key={tripBus.id}
                                  value={String(bus.id)}
                                    >
                                  {bus.bus_code}
                                </SelectItem>
                                );
                                })}
                              </SelectContent>
                                  </Select>
                                  </div>
                            </div>
                        </div>
                    ))}
                </div>
                    )}
                    </TabsContent>
                    <TabsContent value="buses" className="space-y-4">
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-sm text-gray-600">Add buses for this trip</p>
                        <Button onClick={addTripBus} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 h-9 px-4 rounded-lg text-sm">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Bus
                        </Button>
                    </div>
                {tripBuses.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                    <BusIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 font-medium">No buses added yet</p>
                    <p className="text-sm text-gray-500 mt-1">Click "Add Bus" to get started</p>
            </div>
            ) : (
              <div className="space-y-4">
                {tripBuses.map((tripBus, index) => {
                  const selectedBus = availableBuses.find((b) => b.id === tripBus.busId);
                  const selectedGuide = tourGuides.find((g) => g.id === tripBus.tourGuideId);
                  const selectedDriver = drivers.find((d) => d.id === tripBus.driverId);

                  return (
                    <div key={tripBus.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <div className="flex justify-between items-start mb-3">
                        <Badge className="bg-teal-100 text-teal-700 font-semibold">Bus Assignment {index + 1}</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeBus(tripBus.id)}
                          className="h-8 px-2 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs font-semibold text-gray-700">Select Bus</Label>
                          <Select
                            value={String(tripBus.busId)}
                            onValueChange={(value) => updateTripBus(tripBus.id, "busId", value)}
                          >
                            <SelectTrigger className="h-9 text-sm border-gray-200 bg-white">
                              <SelectValue placeholder="Choose a bus" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableBuses.map((bus) => (
                                <SelectItem key={bus.id} value={String(bus.id)} disabled={isSelectedBus(bus.id, tripBus.id)}>
                                  <span className = {isSelectedBus(bus.id, tripBus.id)
                                    ? "text-gray-400"
                                    : ""
                                  }>
                                  {bus.bus_code} - {bus.registration_number} ({bus.capacity} seats)
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {selectedBus && (
                            <div className="mt-2 p-2 bg-indigo-50 rounded-lg border border-indigo-100">
                              <div className="text-xs text-indigo-800">
                                <div className="flex items-center gap-2 mb-1">
                                  <BusIcon className="w-3.5 h-3.5" />
                                  <span className="font-semibold">{selectedBus.bus_code}</span>
                                </div>
                                <div className="ml-5 space-y-0.5 text-indigo-600">
                                  <p>License: {selectedBus.registration_number}</p>
                                  <p>Capacity: {selectedBus.capacity} passengers</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs font-semibold text-gray-700">Select Tour Guide</Label>
                            <Select
                              value={String(tripBus.tourGuideId)}
                              onValueChange={(value) => updateTripBus(tripBus.id, "tourGuideId", value)}
                            >
                              <SelectTrigger className="h-9 text-sm border-gray-200 bg-white">
                                <SelectValue placeholder="Choose a tour guide" />
                              </SelectTrigger>
                              <SelectContent>
                                {tourGuides.map((guide) => (
                                  <SelectItem key={guide.id} value={String(guide.id)} disabled={isSelectedGuide(guide.id, tripBus.id)}>
                                    <span className = {isSelectedGuide(guide.id, tripBus.id)
                                      ? "text-gray-400"
                                      : ""
                                    }>
                                    {guide.name} - {guide.phone}
                                    </span>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {selectedGuide && (
                              <div className="mt-1 text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-100">
                                <User className="w-3 h-3 inline mr-1" />
                                {selectedGuide.name} - {selectedGuide.phone}
                              </div>
                            )}
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs font-semibold text-gray-700">Select Driver</Label>
                            <Select
                              value={String(tripBus.driverId)}
                              onValueChange={(value) => updateTripBus(tripBus.id, "driverId", value)}
                            >
                              <SelectTrigger className="h-9 text-sm border-gray-200 bg-white">
                                <SelectValue placeholder="Choose a driver" />
                              </SelectTrigger>
                              <SelectContent>
                                {drivers.map((driver) => (
                                  <SelectItem key={driver.id} value={String(driver.id)} disabled={isSelectedDriver(driver.id, tripBus.id)}>
                                    <span className = {isSelectedDriver(driver.id, tripBus.id)
                                      ? "text-gray-400"
                                      : ""
                                    }>               
                                    {driver.name} - {driver.phone}
                                    </span>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {selectedDriver && (
                              <div className="mt-1 text-xs text-purple-700 bg-purple-50 px-2 py-1 rounded border border-purple-100">
                                <User className="w-3 h-3 inline mr-1" />
                                {selectedDriver.name} - {selectedDriver.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => navigate("/trips")}
            className="h-10 px-6 rounded-lg border-gray-200 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 h-10 px-6 rounded-lg shadow-lg shadow-emerald-200"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Trip
          </Button>
        </div>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
