import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/dbconnect";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    const { id } = await params;

    // Validate MongoDB ObjectId
    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "id not recieved",
        },
        { status: 400 }
      );
    }

    const deletedPurchase = await pool.query(
      `DELETE FROM purchases WHERE purchase_id = $1 RETURNING *`,
      [id]
    );

    if (deletedPurchase.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Purchase not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Purchase deleted successfully",
        data: deletedPurchase.rows[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/newPurchase/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete purchase",
      },
      { status: 500 }
    );
  }
}