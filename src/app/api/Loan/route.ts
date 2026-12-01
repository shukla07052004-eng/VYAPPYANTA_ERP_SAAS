import connectDB from "@/lib/dbconnect";
import { NextRequest, NextResponse } from "next/server";
import pool from '@/lib/dbconnect'

export async function POST(req: NextRequest) {
    try {

        const data = await req.json()

        if (!data) {
            return NextResponse.json(
                {
                    success: false,
                    message: `failed to fetch loan data coming from fronted: ${data}`
                },
                { status: 404 }
            )
        }
        const {name, institutions, interest_rate, emi_amount, due_date, remaining_balance, reminder} = data

        const loan = await pool.query(
          `INSERT INTO loans (name, institutions, interest_rate, emi_amount, due_date, remaining_balance, reminder)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING *,
          loan_id AS id)`,
          [name, institutions, interest_rate, emi_amount, due_date, remaining_balance, reminder]
        )

        return NextResponse.json(
            {
                success: true,
                message: `Bank added Successfully`,
                data: loan,
            },
            { status: 201 }
        )
    } catch (error) {
        console.log("Failed to connected to LOAN API", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to connected to LOAN API",
            },
            { status: 500 }
        )
    }
}

export async function GET() {
  try {

    const loan = await pool.query(
      `SELECT * 
      FROM loans
      ORDER BY created_at DESC`,
    )

    const loans = loan.rows[0]

    return NextResponse.json(
      {
        success: true,
        data: loans,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Failed to fetch loan:", error)

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch loan details",
      },
      { status: 500 }
    )
  }
}