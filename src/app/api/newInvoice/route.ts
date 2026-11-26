import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/dbconnect";
// import InvoiceCounter from "@/models/InvoiceCounter";

export async function POST(req: NextRequest) {
  try {

    const data = await req.json();

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message: "Invoice data was not provided",
        },
        { status: 400 }
      );
    }

    // const year = new Date().getFullYear();

    // const counter = await InvoiceCounter.findOneAndUpdate(
    //   {
    //     key: `invoice-${year}`,
    //   },
    //   {
    //     $inc: {
    //       seq: 1,
    //     },
    //   },
    //   {
    //     new: true,
    //     upsert: true,
    //   }
    // );

    // const invoiceNumber =
    //   `INV-${year}-${String(counter.seq).padStart(3, "0")}`;

    // const result = await Invoice.create({
    //   ...data,
    //   invoiceNumber,
    // });
    // SELECT * FROM invoices;
    const result = await pool.query(
      `INSERT INTO invoices (invoice_id, party_id, invoice_number, invoice_type, date, due_date, sub_total, tax_breakdown, total, paid, status, mode)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *;`,
      [data.invoice_id, data.party_id, data.invoice_number, data.invoice_type, data.date, data.due_date, data.sub_total, JSON.stringify(data.tax_breakdown), data.total, data.paid, data.status, data.mode]
    )

    // there are more tasks have to be done after creating invoice like updating stock, updating party balance, etc. but for now we will just return the created invoice.

    return NextResponse.json({
      success: true,
      message: "Invoice created successfully",
      data: result,
    });

  } catch (error) {
    console.error("INVOICE CREATE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to create invoice",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {

    const invoices = await pool.query(`
     SELECT
            e.invoice_id,
            e.invoice_number,
            e.invoice_type,
            e.party_id,
            e.date,
            e.due_date,
            e.stock_qty,
            e.purchase_price,
            e.discount,
            e.gst,
            e.sub_total,
            e.tax,
            e.total,
            e.paid,
            e.status,
            p.name AS party_name,
            p.phone AS contact_number,
            p.city,
            p.gstin
    
    FROM invoices AS e

    LEFT JOIN parties AS p
    ON e.party_id = p.party_id

    ORDER BY e.invoice_id DESC
   `);

    return NextResponse.json({
      success: true,
      data: invoices.rows,
    });
  } catch (error) {
    console.error("GET /api/newInvoice error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch invoices",
      },
      { status: 500 }
    );
  }
}
