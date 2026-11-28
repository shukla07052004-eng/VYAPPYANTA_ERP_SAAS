import { NextRequest, NextResponse } from "next/server";
import pool from '@/lib/dbconnect'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    const { id } = await params;

    const body = await req.json();

    const paymentAmount = Number(body.paymentAmount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment amount must be greater than 0",
        },
        { status: 400 }
      );
    }

    const invoice = await pool.query(
      `SELECT * FROM invoices WHERE invoice_id = $1`,
      [id]
    );

    if (invoice.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invoice not found",
        },
        { status: 404 }
      );
    }

    const currentPaid = Number(invoice.rows[0].paid || 0);
    const total = Number(invoice.rows[0].total || 0);

    const newPaid = currentPaid + paymentAmount;

    if (newPaid > total) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment amount cannot exceed invoice total",
        },
        { status: 400 }
      );
    }

    let status: "Pending" | "Partial" | "Paid";

    if (newPaid >= total) {
      status = "Paid";
    } else if (newPaid > 0) {
      status = "Partial";
    } else {
      status = "Pending";
    }
    const invoices = await pool.query(
      `UPDATE invoices 
      SET 
        paid = $1,
        statud = $2
      WHERE
        invoice_id = $3
      RETURNING *;`,
      [newPaid, status, id]
    );

    return NextResponse.json({
      success: true,
      message: "Payment recorded successfully",
      data: invoices.rows[0],
    });
  } catch (error) {
    console.error("PATCH /api/newInvoice/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to record payment",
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

    const deletedInvoice = await pool.query(
      `DELETE FROM invoices WHERE invoice_id = $1 RETURNING *`,
      [id]
    );

    if (deletedInvoice.rowCount === 0) {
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
      message: "Invoice deleted successfully",
      data: deletedInvoice.rows[0],
    });
  } catch (error) {
    console.error("DELETE /api/newInvoice/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete invoice",
      },
      { status: 500 }
    );
  }
}