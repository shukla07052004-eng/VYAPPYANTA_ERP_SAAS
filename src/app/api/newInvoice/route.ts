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
    const result = await pool.query(
      `INSERT INTO invoices ( invoice_number, party_id, invoice_type, date, due_date, sub_total, tax_breakdown, total, paid, status, mode)
       VALUES (nextval('invoice_number_seq')::TEXT, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *;`,
      [data.partyId,  data.invoiceType, data.date, data.dueDate, data.subtotal, JSON.stringify(data.tax_breakdown), data.total, data.paid, data.status, data.transport]
    )

    const results = result.rows[0]

    // there are more tasks have to be done after creating invoice like updating stock, updating party balance, etc. but for now we will just return the created invoice.

    return NextResponse.json({
      success: true,
      message: "Invoice created successfully",
      data: results,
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
  const client = await pool.connect()
  try {

    await client.query('BEGIN')

    const invoices = await client.query(`
     SELECT
            e.invoice_id,
            e.invoice_number,
            e.invoice_type,
            e.party_id,
            e.date,
            e.due_date,
            e.discount,
            e.sub_total,
            e.tax,
            e.total,
            e.paid,
            e.status,
            p.party_name AS partyName,
            p.contact_number AS partyContact,
            p.city,
            p.gstin
    
    FROM invoices AS e

    LEFT JOIN parties AS p
    ON e.party_id = p.party_id

    ORDER BY e.invoice_id DESC
   `);

  //  SELECT * FROM invoices
  //  SELECT * FROM invoice_item
  //  SELECT * FROM parties

   await client.query('COMMIT')

    return NextResponse.json({
      success: true,
      data: invoices.rows[0],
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
