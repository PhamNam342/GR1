import {db} from "../config/db"
import { User } from "../types/user";
import brcrypt from "bcrypt";
interface Round {
  name: string;
  startTime: string;
  endTime: string;
}

interface Passenger {
  name: string;
  phone: string;
  busId?: number;
}

interface TripBus {
  busId: number;
  driverId: number;
  tourGuideId: number;
}
interface AddTripPayload {
  tripName: string;
  startDate: string;
  description:string;
  endDate: string;
  rounds: Round[];
  passengers: Passenger[];
  tripBuses: TripBus[];
}
export const fetchUsersFromDatabase = async () : Promise<User[]> => {
    const result = await db.query(`SELECT 
    u.id,
    u.username, 
    r.role_name, 
    u.status, 
    u.name, 
    u.date_of_birth, 
    u.hometown 
    FROM users u 
    LEFT JOIN role r ON r.role_id = u.role_id; `);
    return result.rows;
}
export const addNewUser = async (name: string, username: string, role: string, date_of_birth: string, hometown: string, password: string) => {
    let hashedPassword = password;
    if (password) {
        const salt = await brcrypt.genSalt(10);
        hashedPassword = await brcrypt.hash(password, salt);
    }
    await db.query(
        "INSERT INTO users (name, username, role_id, date_of_birth, hometown, password) VALUES ($1, $2, $3, $4, $5, $6)",
        [name, username, Number(role), date_of_birth, hometown, hashedPassword]
    );
};
export const EditUser = async (name: string, username: string, date_of_birth: string, hometown: string, password: string | null, id: number) => {
    let hashedPassword = password;
    if (password && password.trim() !== "") {
        const salt = await brcrypt.genSalt(10);
        hashedPassword = await brcrypt.hash(password, salt);
        await db.query(
        "UPDATE users SET name = $1, username = $2, date_of_birth = $3, hometown = $4, password = $5 WHERE id = $6",
        [name, username, date_of_birth, hometown, hashedPassword, id]);
    }
    else {
        await db.query(
        "UPDATE users SET name = $1, username = $2, date_of_birth = $3, hometown = $4 WHERE id = $5",
        [name, username, date_of_birth, hometown, id]);     
    }
};
export const ActivateUser = async (id: number) => {
    await db.query(
        "UPDATE users SET status = 'Disable' WHERE id = $1",
        [id]
    );
}
export const getTripInfo = async () => {
    const result1 = await db.query(" Select u.id,u.name, u.date_of_birth FROM users u WHERE u.role_id = 2");
    const result2 = await db.query(" Select u.id,u.name, u.date_of_birth FROM users u WHERE u.role_id = 3");
    const result3 = await db.query("Select * from bus");
    return { 
        message: "Trip info fetched successfully",
        data: {
            tourguide: result1.rows,
            driver: result2.rows,
            buses: result3.rows,
        }   
    };
}
export const addTrip = async (
  payload: AddTripPayload
) => {

    const tripResult = await db.query(
      `
      INSERT INTO trips (
        name,
        status,
        tenant_id,
        start_date,
        end_date,
        description
      )
      VALUES ($1, $2, $3, $4, $5,$6)
      RETURNING *
      `,
      [
        payload.tripName,
        "Upcoming",
        1,
        payload.startDate,
        payload.endDate,
        payload.description,
      ]
    );

    const trip = tripResult.rows[0];

    // INSERT ROUNDS
    for (const round of payload.rounds) {

      await db.query(
        `
        INSERT INTO rounds (
          name,
          departure_time,
          trip_id,
          status,
          end_time
        )
        VALUES ($1, $2, $3, $4,$5)
        `,
        [
          round.name,
          round.startTime,
          trip.id,
          "Upcoming",
          round.endTime,
        ]
      );
    }
    const tripBusResults = [];

for (const tb of payload.tripBuses) {
  const result = await db.query(
    `
    INSERT INTO trip_bus (
      trip_id,
      bus_id,
      driver_id,
      tour_guide_id
    )
    VALUES ($1, $2, $3, $4)
    RETURNING id
    `,
    [
      trip.id,
      tb.busId,
      tb.driverId,
      tb.tourGuideId,
    ]
  );

  tripBusResults.push({
    tripBusId: result.rows[0].id,
    busId: tb.busId,
  });
}

    // INSERT PASSENGERS
    for (const passenger of payload.passengers) {
    const mappedTripBus = tripBusResults.find(
    (tb) => tb.busId === passenger.busId
  );

  if (!mappedTripBus) continue;

  await db.query(
    `
    INSERT INTO passengers (
      trip_bus_id,
      phone,
      name
    )
    VALUES ($1, $2, $3)
    `,
    [
      mappedTripBus.tripBusId, 
      passenger.phone,
      passenger.name,
    ]
  );
}
    return trip;
};
export const deleteTrip = async (tripId: number) => {
  const result = await db.query(
    `
      DELETE FROM trips
      WHERE id = $1
    `,
    [tripId]
  );

  if (result.rowCount === 0) {
    throw new Error("Trip not found");
  }

  return {
    message: "Trip deleted successfully",
  };
};

export const updateTripStatus = async (tripId: number, status: string) => {
  const validStatuses = ["Doing", "Done", "Cancel", "Upcoming"];
  
  if (!validStatuses.includes(status)) {
    throw new Error("Invalid status");
  }

  const result = await db.query(
    `
      UPDATE trips
      SET status = $1
      WHERE id = $2
      RETURNING *
    `,
    [status, tripId]
  );

  if (result.rowCount === 0) {
    throw new Error("Trip not found");
  }

  return {
    message: "Trip status updated successfully",
    data: result.rows[0],
  };
};