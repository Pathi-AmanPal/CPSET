import { NextRequest } from "next/server";
import { updateDepartment, removeDepartment } from "@/lib/content";
export const PATCH = async (r: NextRequest, { params }: { params: Promise<{ id: string }> }) => updateDepartment(r, (await params).id);
export const DELETE = async (r: NextRequest, { params }: { params: Promise<{ id: string }> }) => removeDepartment(r, (await params).id);
