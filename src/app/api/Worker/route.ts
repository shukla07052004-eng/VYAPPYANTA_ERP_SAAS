import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/dbconnect"
export async function POST(req: NextRequest) {
  try {

    const data = await req.json()

    if (!data || typeof data !== "object") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid worker data",
        },
        { status: 400 }
      )
    }

    const Name = String(data.Name ?? "").trim()
    const Role = String(data.Role ?? "").trim()
    const Phone = Number(data.Phone)
    const Salary = Number(data.Salary)
    const joinDate = data.joinDate || ""
    const   paid= false
    const advance= 0

    if (!Name) {
      return NextResponse.json(
        {
          success: false,
          message: "Worker name is required",
        },
        { status: 400 }
      )
    }

    if (!Role) {
      return NextResponse.json(
        {
          success: false,
          message: "Worker role is required",
        },
        { status: 400 }
      )
    }

    if (!Number.isFinite(Phone)) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid worker phone is required",
        },
        { status: 400 }
      )
    }

    if (!Number.isFinite(Salary)) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid worker salary is required",
        },
        { status: 400 }
      )
    }

    if (!joinDate) {
      return NextResponse.json(
        {
          success: false,
          message: "Worker join date is required",
        },
        { status: 400 }
      )
    }

    const worker = await pool.query(
    `INSERT INTO workers (worker_name, role, phone, salary, join_date, paid, advance)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [Name, Role, Phone, Salary, joinDate, paid, advance]
    )
    

    return NextResponse.json(
      {
        success: true,
        message: "Worker added successfully",
        data: worker,
      },
      { status: 201 }
    )

  } catch (error) {
    console.error("Failed to add worker:", error)

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to add worker",
      },
      { status: 500 }
    )
  }
}
export async function GET() {
  try {
    const worker = await pool.query(
      `SELECT * 
      FROM workers
      ORDER BY created_at DESC`
    )

    const workers = worker.rows

    return NextResponse.json(
      {
        success: true,
        data: workers,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Failed to fetch workers:", error)
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch workers",
      },
      { status: 500 }
    )
  }
}

