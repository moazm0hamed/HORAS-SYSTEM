import { headers } from "next/headers";
import { NextResponse } from "next/server";

export function getFactoryId() {
  const factoryId = headers().get("x-factory-id");
  if (!factoryId) {
    throw new Error("Factory ID missing in headers. Ensure you are logged in.");
  }
  return factoryId;
}

export function errorResponse(error: unknown, status = 500) {
  const message = error instanceof Error ? error.message : "Internal Server Error";
  return NextResponse.json(
    { error: message },
    { status }
  );
}
