import Pool from "@/lib/dbconnect";
import { NextRequest, NextResponse } from "next/server";

export async function GET( { params }:any) {
    try {
        const { id } = await params;

        const result = await Pool.query(
            `SELECT * FROM items WHERE items_id = $1`,
            [id]
        );

        if (!result.rows.length) {
            return Response.json(
                { success: false, message: "Item not found" },
                { status: 404 }
            );
        }

        return Response.json({
            success: true,
            item: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        return Response.json(
            { success: false, message: "Failed to fetch item" },
            { status: 500 }
        );
    }
}