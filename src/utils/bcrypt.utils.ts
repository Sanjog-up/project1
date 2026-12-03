import bcrypt from "bcryptjs";

const SALT_ROUNDS = process.env.NODE_ENV === "test" ? 1 : 10;

//! hash password
export const hashPassword = (password: string) => bcrypt.hash(password, SALT_ROUNDS);

//! compare password
export const comparePassword = (password: string, hashedPassword: string) =>
  bcrypt.compare(password, hashedPassword);

//! dummy hash
export const DUMMY_HASH = bcrypt.hashSync("dummyPassword", SALT_ROUNDS);