import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/dbconnect";

export async function GET() {
  try {
    const expense = await pool.query(
      `SELECT * 
      FROM expenses
      ORDER BY created_id DESC
      RETURNING *`
    )

    return NextResponse.json(
      {
        success: true,
        data: expense.rows,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Failed to fetch expense:", error)

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch expense",
      },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {

    const data = await req.json()

    if (!data || typeof data !== "object") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid expense data",
        },
        { status: 400 }
      )
    }

    if (!data.title?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Expense title is required",
        },
        { status: 400 }
      )
    }

    const {title, description, category, amount, expenseDate, mode, notes} = data
    const expense = await pool.query(
      `INSERT INTO expenses (title, description, category, amount, expense_date, mode, notes)
      VALUES
      ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *,
      expense_id AS id`,
      [title, description, category, amount, expenseDate, mode, notes]
    )

    return NextResponse.json(
      {
        success: true,
        message: "Worker added successfully",
        data: expense.rows,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Failed to add expense:", error)

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to add expense",
      },
      { status: 500 }
    )
  }
}
