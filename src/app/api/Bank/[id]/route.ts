import pool from "@/lib/dbconnect";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: String }> }) {
    try {
        const { id } = await params
        console.log('BANK ID:', id)
        const data = await req.json()
        console.log('BANK DATA',data)

        if (!data || Object.keys(data).length === 0) {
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
            `UPDATE banks
            SET
               bank_name = $1,
               account_holder = $2,
               account_no = $3,
               ifsc = $4,
               branch = $5,
               account_type = $6,
               opening_balance = $7,
               current_balance = $8
            WHERE
               bank_id = $9
            RETURNIG *`,
            [bankName, accountHolder, accountNo, ifsc, branch, accountType, openingBalance, currentBalance, id]
        )
        if (bank.rows.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Bank account not found",
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: `Bank updated Successfully`,
                data: bank.rows[0],
            },
            { status: 201 }
        )

    } catch (error) {
        console.log('Failed to Patch to the Bank', error)
        return NextResponse.json(
            {
                success: false,
                message: "Failed to Patch to the Bank"
            },
            { status: 500 }
        )
    }
}

