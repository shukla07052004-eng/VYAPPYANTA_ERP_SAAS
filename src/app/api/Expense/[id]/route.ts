import { NextRequest, NextResponse } from "next/server";
import pool from '@/lib/dbconnect'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    const { id } = await params;

    const deletedExpense = await pool.query(
      `DELETE FROM expenses WHERE expense_id = $1 RETURNING *`,
      [id]
    );

    if (deletedExpense.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invoice not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Expense deleted successfully",
      data: deletedExpense.rows[0],
    });
  } catch (error) {
    console.error("DELETE /api/Expense/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete Expense",
      },
      { status: 500 }
    );
  }
}