import { NextRequest } from "next/server";
import { listDepartments, createDepartment } from "@/lib/content";
export const GET = () => listDepartments();
export const POST = (r: NextRequest) => createDepartment(r);
