import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/dbconnect";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    const { id } = await params;

    const Worker = await pool.query(
      `SELECT * FROM workers WHERE worker_id = $1 `,
      [id]
    );

    const deletedWorker = Worker.rows[0]

    if (!deletedWorker) {
      return NextResponse.json(
        {
          success: false,
          message: "Worker not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Worker deleted successfully",
      data: deletedWorker,
    });
  } catch (error) {
    console.error("DELETE /api/Worker/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete Worker",
      },
      { status: 500 }
    );
  }
}