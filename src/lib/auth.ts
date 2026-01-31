import { SignJWT, jwtVerify, JWTPayload } from "jose";
import { compare, hash } from "bcryptjs";

const SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET || "default-secret-key-must-change");

export async function signToken(payload: JWTPayload, expiration: string = "24h") {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiration)
    .sign(SECRET_KEY);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string) {
  return await hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return await compare(password, hash);
}
