import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/dbconnect";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Loan ID is required",
        },
        { status: 400 }
      );
    }

    const body = await req.json();

    // Don't allow _id/id to be changed through PATCH
    const { _id, id: bodyId, name, institution, interestRate, rmiAmount, dueDate, remainingBalance, Reminder} = body;

      const updatedLoan = await pool.query(
        `UPDATE loans 
        SET
          name = $1,
          institution = $2,
          interest_rate = $3,
          emi_amount = $4,
          due_date = $5,
          remaining_balance = $6,
          reminder = $7
        WHERE
          loan_id = $8
        RETURNING *;`,
        [ name, institution, interestRate, rmiAmount, dueDate, remainingBalance, Reminder, _id || bodyId]
      );

    if (updatedLoan.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Loan not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Loan updated successfully",
        data: updatedLoan.rows[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/Loan/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update loan",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const deletedLoan = await pool.query(
          `DELETE FROM loans
          WHERE loan_id = $1
          RETURNING *`,
          [id]
        );

        if (deletedLoan.rows.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Loan not found",
                },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Loan deleted successfully",
            data: deletedLoan.rows[0],
        });
    } catch (error) {
        console.error("DELETE /api/Loan/[id] error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to delete Loan",
            },
            { status: 500 }
        );
    }
}