import User from "../models/user.models";
import { Role } from "../types/enum.types";
import { Booking, BookingStatus } from "../models/booking.model";
import { WorkerProfile } from "../models/worker.model";
import { generateJwtToken } from "../utils/jwt.utils";

export const fakeDoc = { public_id: "x", path: "x", format: "jpg" };

export const makeUser = (email: string, role: Role) =>
  User.create({
    full_name: "Test User",
    email,
    password: "Password123!",
    role,
  });

export const makeWorker = async (email: string, extra: object = {}) => {
  const user = await makeUser(email, Role.WORKER);
  await WorkerProfile.create({
    user: user._id,
    citizenshipBack: fakeDoc,
    citizenshipFront: fakeDoc,
    skills: ["plumbing"],
    experience: 2,
    bio: "Experienced plumber with two years of work",
    isVerified: true,
    location: { type: "Point", coordinates: [85, 27] },
    ...extra,
  });
  return { user, token: generateJwtToken(user._id) };
};

export const makeBooking = (customerId: any, extra: object = {}) =>
  Booking.create({
    customer: customerId,
    serviceType: "plumbing",
    location: {
      type: "Point",
      coordinates: [85, 27],
      address: "Kathmandu, Nepal",
    },
    expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
    ...extra,
  });
