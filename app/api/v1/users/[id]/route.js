import pool from "@/lib/db";
import bcrypt from "bcryptjs";
import { successResponse, errorResponse } from "@/lib/response";

// GET: ดูข้อมูลผู้ใช้รายบุคคล
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const [rows] = await pool.query(
      `SELECT id, firstname, lastname, fullname,
       username, status, created_at, updated_at
       FROM tbl_users
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return errorResponse("ไม่พบผู้ใช้", 404);
    }

    return successResponse(rows[0], "ดึงข้อมูลสำเร็จ");
  } catch (error) {
    console.error(error);
    return errorResponse("ไม่สามารถดึงข้อมูลได้", 500);
  }
}

// PUT: แก้ไขข้อมูลผู้ใช้
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const data = await request.json();

    const { firstname, lastname, username, password, status } = data;

    if (!firstname || !lastname || !username) {
      return errorResponse("กรุณากรอกข้อมูลให้ครบ", 400);
    }

    let sql = `
      UPDATE tbl_users
      SET firstname = ?, lastname = ?, username = ?, status = ?
    `;
    const values = [firstname, lastname, username, status || "active"];

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      sql += ", password = ?";
      values.push(hashedPassword);
    }

    sql += " WHERE id = ?";
    values.push(id);

    const [result] = await pool.query(sql, values);

    if (result.affectedRows === 0) {
      return errorResponse("ไม่พบผู้ใช้", 404);
    }

    return successResponse(null, "แก้ไขข้อมูลสำเร็จ");
  } catch (error) {
    console.error(error);

    if (error.code === "ER_DUP_ENTRY") {
      return errorResponse("Username นี้ถูกใช้งานแล้ว", 409);
    }

    return errorResponse("ไม่สามารถแก้ไขข้อมูลได้", 500);
  }
}

// DELETE: ลบข้อมูลผู้ใช้
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    const [result] = await pool.query(
      "DELETE FROM tbl_users WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return errorResponse("ไม่พบผู้ใช้", 404);
    }

    return successResponse(null, "ลบข้อมูลสำเร็จ");
  } catch (error) {
    console.error(error);
    return errorResponse("ไม่สามารถลบข้อมูลได้", 500);
  }
}