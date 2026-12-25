import pool from "@/lib/db";
import bcrypt from "bcryptjs";
import { successResponse, errorResponse } from "@/lib/response";

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return errorResponse("กรุณากรอก Username และ Password", 400);
    }

    const [rows] = await pool.query(
      "SELECT id, firstname, lastname, fullname, username, password, status FROM tbl_users WHERE username = ?",
      [username]
    );

    if (rows.length === 0) {
      return errorResponse("Username หรือ Password ไม่ถูกต้อง", 401);
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return errorResponse("Username หรือ Password ไม่ถูกต้อง", 401);
    }

    if (user.status !== "active") {
      return errorResponse("บัญชีนี้ถูกระงับการใช้งาน", 403);
    }

    delete user.password;

    return successResponse(user, "เข้าสู่ระบบสำเร็จ");

  } catch (error) {
    console.error(error);
    return errorResponse("เกิดข้อผิดพลาดในการเข้าสู่ระบบ", 500);
  }
}