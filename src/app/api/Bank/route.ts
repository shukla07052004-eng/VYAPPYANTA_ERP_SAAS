import pool from "@/lib/dbconnect";
import { NextRequest, NextResponse } from "next/server";


export async function POST(req: NextRequest) {
  try {
    const data = await req.json()

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message: `failed to fetch bank data coming from fronted: ${data}`
        },
        { status: 404 }
      )
    }

    const {bankName, accountHolder, accountNo, ifsc, branch, accountType, openingBalance, currentBalance} = data

    const bank = await pool.query(
      `INSERT INTO banks (bank_name, account_holder, account_no, ifsc, branch, account_type, opening_balance, current_balance)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *,
      bank_id AS id`,
      [bankName, accountHolder, accountNo, ifsc, branch, accountType, openingBalance, currentBalance]
    )

    const banks = bank.rows[0]
    if(bank.rows.length === 0){
      return NextResponse.json(
        {
          success:false,
          message: `failed to add bank`
        }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: `Bank added Successfully`,
        data: banks,
      },
      { status: 201 }
    )
  } catch (error) {
    console.log("Failed to connected to BANK API", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to connected to BANK API",
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {

    const loan = await pool.query(
      `SELECT * 
      FROM banks
      ORDER BY created_at DESC`,
    )

    return NextResponse.json(
      {
        success: true,
        data: loan.rows[0],
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Failed to fetch Bank:", error)

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch Bank",
      },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url)
    const BankId = searchParams.get('id')

    if (!BankId) {
      return NextResponse.json(
        {
          success: false,
          message: 'failed to get BankId'
        }
      )
    }

    const bank = await pool.query(
      `DELETE FROM banks 
      WHERE bank_id = $1
      RETURNING *`,
      [BankId]
    )

    return NextResponse.json(
      {
        success: true,
        message: 'BankAccount DELETED successfully',
        data: bank.rows[0]
      },
      { status: 201 }
    )
  } catch (error) {
    console.log('failed to delete bank account due to server issue', error)

    return NextResponse.json({
      success: false,
      message: 'failed to delete bank'
    })
  }
}

