import pool from "@/lib/db";
import bcrypt from "bcryptjs";
import { successResponse, errorResponse } from "@/lib/response";
import { validateUser } from "@/lib/validate";

// GET: แสดงข้อมูลผู้ใช้ทั้งหมด
export async function GET() {
  try {
    const [rows] = await pool.query(
      `SELECT id, firstname, lastname, fullname,
       username, status, created_at, updated_at
       FROM tbl_users`
    );

    return successResponse(rows, "ดึงข้อมูลสำเร็จ");
  } catch (error) {
    console.error(error);
    return errorResponse("ไม่สามารถดึงข้อมูลได้", 500);
  }
}

// POST: เพิ่มผู้ใช้
export async function POST(request) {
  try {
    const data = await request.json();

    const validationError = validateUser(data);

    if (validationError) {
      return errorResponse(validationError, 400);
    }

    const { firstname, lastname, username, password } = data;
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO tbl_users
       (firstname, lastname, username, password)
       VALUES (?, ?, ?, ?)`,
      [firstname, lastname, username, hashedPassword]
    );

    return successResponse(
      { id: result.insertId },
      "เพิ่มผู้ใช้สำเร็จ",
      201
    );
  } catch (error) {
    console.error(error);

    if (error.code === "ER_DUP_ENTRY") {
      return errorResponse("Username นี้ถูกใช้งานแล้ว", 409);
    }

    return errorResponse("ไม่สามารถเพิ่มผู้ใช้ได้", 500);
  }
}