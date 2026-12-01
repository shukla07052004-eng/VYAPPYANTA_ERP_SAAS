import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/dbconnect";


export async function POST(req: NextRequest) {
    try {

        const data = await req.json();
        const {
            title,
            target_value,
            targetValue,
            current_value,
            currentValue,
            deadline,
            priority,
            completion_status,
            completed,
            notes
        } = data;
        const normalizedTitle = String(title || "").trim().toLowerCase();
        const normalizedTargetValue = target_value ?? targetValue;
        const normalizedCurrentValue = current_value ?? currentValue;
        const normalizedStatus = completion_status ?? completed ?? "Open";

        if (
            !normalizedTitle ||
            !Number.isFinite(Number(normalizedTargetValue)) ||
            !Number.isFinite(Number(normalizedCurrentValue)) ||
            !deadline ||
            !["High", "Medium", "Low"].includes(priority) ||
            !["Open", "Completed"].includes(normalizedStatus)
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid target data" },
                { status: 400 }
            );
        }

        const existingTarget = await pool.query(
            `SELECT * FROM targets WHERE title = $1 `,
            [normalizedTitle]
        );

        if (existingTarget.rows.length > 0) {
            return Response.json(
                {
                    success: false,
                    message: "Target Name already exists. Try another."
                },
                {
                    status: 409
                }
            );
        }

        const target = await pool.query(
            `INSERT INTO targets (title, target_value, current_value, deadline, priority, completion_status, notes)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *;`,
            [
                normalizedTitle,
                normalizedTargetValue,
                normalizedCurrentValue,
                deadline,
                priority,
                normalizedStatus,
                notes ?? null
            ]
        );

        return Response.json(
            {
                success: true,
                message: "Data saved successfully",
                data: target.rows[0]
            },
            {
                status: 201
            }
        )


    } catch (error) {
        console.log("Failed To Save Target", error);
        return Response.json(
            {
                success: false,
                message: "Failed to save the target",
            },
            { status: 500 }
        )
    }
}
export async function GET() {
    try {
        const target = await pool.query(
            `SELECT * 
             FROM targets
             ORDER BY created_at DESC;`,
        );

        const targets = target.rows

        return NextResponse.json({
            success: true,
            data: targets,
        });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch targets",
            },
            { status: 500 }
        );
    }
}
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const targetId = searchParams.get("id");

        if (!targetId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Target ID is required"
                },
                { status: 400 }
            );
        }

        const deletedTarget = await pool.query(
            `DELETE FROM targets WHERE target_id = $1 RETURNING *`,
            [targetId]
        );

        if (!(deletedTarget.rows.length > 0)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Target not found",
                },
                { status: 404 }
            );
        }
        return NextResponse.json({
            success: true,
            message: `Target deleted successfully`,
        });

    } catch (error) {
        console.log("Something went wrong causing problem in DELETE", error)
        return NextResponse.json({
            success: false,
            message: "Something went wrong causing problem in DELETE"
        },
        {status: 500}
    )
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const data = await req.json();

        const {
            target_id,
            title,
            target_value,
            current_value,
            deadline,
            priority,
            completion_status,
            notes
        } = data;

        if (!target_id) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Target ID is required"
                },
                { status: 400 }
            );
        }

        if (
            !title?.trim() ||
            !Number.isFinite(Number(target_value)) ||
            !Number.isFinite(Number(current_value)) ||
            !deadline ||
            !["High", "Medium", "Low"].includes(priority) ||
            !["Open", "Completed"].includes(completion_status)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid target data"
                },
                { status: 400 }
            );
        }

        const result = await pool.query(
            `UPDATE targets
             SET
                title = $1,
                target_value = $2,
                current_value = $3,
                deadline = $4,
                priority = $5,
                completion_status = $6,
                notes = $7,
                updated_at = CURRENT_TIMESTAMP
             WHERE target_id = $8
             RETURNING *`,
            [
                title.trim().toLowerCase(),
                target_value,
                current_value,
                deadline,
                priority,
                completion_status,
                notes ?? null,
                target_id
            ]
        );

        if (result.rows.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Target not found"
                },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Target updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Failed to update target:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to update target"
            },
            { status: 500 }
        );
    }
}
