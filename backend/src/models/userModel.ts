import {db} from "../config/db"
import bcrypt from "bcrypt";
export const findUser = async (username: String) =>{
    const result = await db.query("Select * From users WHERE username = $1", [username  ]);
    return result.rows[0] || null;
}
export const getTrips = async () => {
    const result = await db.query(`
        SELECT 
          t.id,
          t.name,
          t.description,
          t.status,
          COALESCE(r.total_rounds, 0) AS total_rounds,
          COALESCE(p.total_passengers, 0) AS total_passengers
        FROM trips t

        LEFT JOIN (
          SELECT trip_id, COUNT(*) AS total_rounds
          FROM rounds
          GROUP BY trip_id
        ) r ON t.id = r.trip_id

        LEFT JOIN (
          SELECT tb.trip_id, COUNT(p.id) AS total_passengers
          FROM trip_bus tb
          LEFT JOIN passengers p ON tb.id = p.trip_bus_id
          GROUP BY tb.trip_id
        ) p ON t.id = p.trip_id;
    `);

    return result.rows.map((row) => ({
        ...row,
        total_rounds: Number(row.total_rounds),
        total_passengers: Number(row.total_passengers),
    }));
};
export const getRounds = async () => {
  const result = await db.query(`
    SELECT 
      r.id,
      r.name,
      r.departure_time,
      r.end_time,
      r.status,
      r.trip_id,

      COUNT(t.id) FILTER (WHERE t.check_in_time IS NOT NULL) AS checked_in,
      COUNT(t.id) AS total_passengers,

      CASE 
        WHEN COUNT(t.id) = 0 THEN 0
        ELSE ROUND(
          COUNT(t.id) FILTER (WHERE t.check_in_time IS NOT NULL) * 100.0 / COUNT(t.id),
          2
        )
      END AS progress

    FROM rounds r
    LEFT JOIN transactions t ON r.id = t.round_id
    GROUP BY r.id;
  `);

  return result.rows.map(row => ({
    ...row,
    checkedIn: Number(row.checked_in),
    total_passengers: Number(row.total_passengers),
    progress: Number(row.progress)
  }));
};
export const getRoundById = async (roundId: number, userID: number) => {
  // lay thong tin round
  const result = await db.query(`
    SELECT
    r.name AS round_name,
    t.name AS trip_name,
    r.status,
    r.departure_time,
    r.end_time
    FROM rounds r
    JOIN trips t ON r.trip_id = t.id
    WHERE r.id = $1; 
    `,[roundId]);

  // laay thong tin cac xe trong round
  const result1 = await db.query(`
    SELECT 
    b.id,
    b.registration_number,
    b.bus_code,
    b.capacity,
    tb.driver_id,
    tb.tour_guide_id,
    u.name AS driver_name,
    CASE 
    WHEN EXISTS (
      SELECT 1 FROM trip_bus 
      WHERE trip_id = (SELECT trip_id FROM rounds WHERE id = $1)
      AND tour_guide_id = $2
    )
    THEN true
    ELSE false
  END AS assigned
FROM rounds r
JOIN trip_bus tb ON r.trip_id = tb.trip_id
JOIN bus b ON b.id = tb.bus_id
JOIN users u ON u.id = tb.driver_id
WHERE r.id = $1;
  `, [roundId, userID]);
  // dùng để lấy danh sách hành khách trên 1 bus
const result2 = await db.query(`
  SELECT 
    tb.bus_id,
    p.id,
    p.name,
    t.check_in_time,
    p.phone,
    t.note,
    CASE 
      WHEN t.check_in_time IS NOT NULL THEN true
      ELSE false
    END AS checked_in
  FROM trip_bus tb
  LEFT JOIN passengers p ON p.trip_bus_id = tb.id
  LEFT JOIN transactions t 
    ON t.passenger_id = p.id AND t.round_id = $1
  WHERE tb.trip_id = (
    SELECT trip_id FROM rounds WHERE id = $1
  )
`, [roundId]);
    if(result1.rows.length === 0){
        return null;
    }
  const buses = result1.rows.map(bus => {
  const passengers = result2.rows
    .filter(p => p.bus_id === bus.id)
    .map(p => ({
      id: p.id,
      name: p.name,
      checkedIn: p.checked_in,
      checkInTime: p.check_in_time,
      phone: p.phone,
      note: p.note
    }));

  return {
    id: bus.id,
    registration_number: bus.registration_number,
    bus_code: bus.bus_code,
    driver_name: bus.driver_name,
    assigned: bus.assigned,
    passengers
  };
});
return {
  roundData: result.rows[0],// hoặc query thêm nếu cần
  //roundData: { roundId }, 
  busesData: buses
};
}
export const savePassengerCheckin = async({
    roundId,
    passengerId,
    busId,
    checkedIn,
    note,
}: {
    roundId: number;
    passengerId: number;
    busId: number;
    checkedIn: boolean;
    note: string;
})=>{
    const checkInTime = checkedIn ? new Date().toISOString() : null;

  const result = await db.query(
    `
    INSERT INTO transactions (bus_id, round_id, passenger_id, note, check_in_time)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (bus_id, round_id, passenger_id)
    DO UPDATE SET
      note = EXCLUDED.note,
      check_in_time = EXCLUDED.check_in_time
    RETURNING round_id, passenger_id, note, check_in_time
    `,
    [busId, roundId, passengerId, note, checkInTime]
  );

  return {
    roundId: result.rows[0].round_id,
    passengerId: result.rows[0].passenger_id,
    note: result.rows[0].note ?? "",
    checkInTime: result.rows[0].check_in_time,
    checkedIn: result.rows[0].check_in_time !== null,
    busId,
  };
};
export const getSchedule = async (userId: number) => {
  const result = await db.query(
    `
    SELECT
    t.id,
    t.name,
    t.status,
    t.description,
    t.start_date,
    t.end_date,

    COALESCE(
        json_agg(
            DISTINCT jsonb_build_object(
                'id', r.id,
                'name', r.name,
                'departure_time', r.departure_time,
                'end_time', r.end_time,
                'status', r.status
            )
        ) FILTER (WHERE r.id IS NOT NULL),
        '[]'
    ) AS rounds

FROM trips t

INNER JOIN trip_bus tb
    ON tb.trip_id = t.id

LEFT JOIN rounds r
    ON r.trip_id = t.id

WHERE tb.tour_guide_id = $1
AND t.status = 'Doing'

GROUP BY
    t.id,
    t.name,
    t.status,
    t.description,
    t.start_date,
    t.end_date

ORDER BY t.start_date;
    `,
    [userId]
  );

  return result.rows;
};
export const getProfile = async (userId: number) => {
  const result = await db.query(
    `
    SELECT 
      id,
      username,
      name,
      role_id,
      date_of_birth,
      hometown
    FROM users
    WHERE id = $1
    `,
    [userId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0];

  return {
    id: user.id,
    username: user.username || "",
    name: user.name || "",
    role_id: user.role_id,
    roleLabel:
      user.role_id === 1
        ? "Quản trị viên"
        : user.role_id === 2
        ? "Hướng dẫn viên"
        : "Tài xế",
    dateOfBirth: user.date_of_birth
      ? new Date(user.date_of_birth).toISOString().split("T")[0]
      : "",
    hometown: user.hometown || "",
    joinDate: "",
    avatar: (user.name?.charAt(0) || user.username?.charAt(0) || "U").toUpperCase(),
    employeeId: `EMP-${String(user.id).padStart(4, "0")}`,
  };
};

export const updateProfile = async (
  userId: number,
  data: {
    name: string;
    username: string;
    date_of_birth: string | null;
    hometown: string;
  }
) => {
  const result = await db.query(
    `
    UPDATE users
    SET name = $1, username = $2, date_of_birth = $3, hometown = $4
    WHERE id = $5
    RETURNING id, username, name, role_id, date_of_birth, hometown
    `,
    [data.name, data.username, data.date_of_birth, data.hometown, userId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0];

  return {
    id: user.id,
    username: user.username || "",
    name: user.name || "",
    role_id: user.role_id,
    roleLabel:
      user.role_id === 1
        ? "Quản trị viên"
        : user.role_id === 2
        ? "Hướng dẫn viên"
        : "Tài xế",
    dateOfBirth: user.date_of_birth
      ? new Date(user.date_of_birth).toLocaleDateString("sv-SE")
      : "",
    hometown: user.hometown || "",
    joinDate: "",
    avatar: (user.name?.charAt(0) || user.username?.charAt(0) || "U").toUpperCase(),
    employeeId: `EMP-${String(user.id).padStart(4, "0")}`,
  };
};
export const updateNewPassword = async (
  oldPassword: string,
  newPassword: string,
  userId: number
) => {
  // 1. Lấy password hiện tại
  const result = await db.query(
    `
    SELECT password
    FROM users
    WHERE id = $1
    `,
    [userId]
  );

  if (result.rowCount === 0) {
    throw new Error("User not found");
  }

  const hashedPassword = result.rows[0].password;
  const isMatch = await bcrypt.compare(oldPassword, hashedPassword);
  if (!isMatch) {
    throw new Error("Mật khẩu cũ không đúng");
  }
  const newHashedPassword = await bcrypt.hash(newPassword, 10);
  await db.query(
    `
    UPDATE users
    SET password = $1
    WHERE id = $2
    `,
    [newHashedPassword, userId]
  );
  return { message: "Password updated successfully" };
};