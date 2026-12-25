import pool from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await pool.query("SELECT DATABASE() AS db");

    return Response.json({
      success: true,
      message: "เชื่อมต่อฐานข้อมูลสำเร็จ",
      database: rows[0].db,
    });
  } catch (error) {
    console.error(error);

    return Response.json({
      success: false,
      message: "เชื่อมต่อฐานข้อมูลไม่สำเร็จ",
    }, { status: 500 });
  }
}