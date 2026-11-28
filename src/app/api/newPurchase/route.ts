
import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/dbconnect";

export async function POST(req: NextRequest) {
  const client = await pool.connect();

  try {
    const data = await req.json();

    if (!data || typeof data !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid purchase data" },
        { status: 400 }
      );
    }

    const {
      supplier_id,
      bill_no,
      date,
      due_date,
      subtotal,
      tax,
      tax_breakdown,
      paid,
      mode,
      status,
      notes,
    } = data;

    // Support both naming conventions temporarily.
    const purchaseType = data.purchase_type ?? data.Purchase_type;
    const purchaseAmount = data.amount ?? data.Amount;

    const items = data.items;

    if (!supplier_id || !bill_no || !date || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Required purchase details or items are missing",
        },
        { status: 400 }
      );
    }

    await client.query("BEGIN");

    // 1. Insert purchase header
    const purchase = await client.query(
      `INSERT INTO purchases (
        supplier_id,
        bill_no,
        date,
        due_date,
        purchase_type,
        subtotal,
        tax,
        tax_breakdown,
        amount,
        paid,
        mode,
        status,
        notes
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13
      )
      RETURNING *`,
      [
        supplier_id,
        bill_no,
        date,
        due_date,
        purchaseType,
        subtotal,
        tax,
        tax_breakdown,
        purchaseAmount,
        paid,
        mode,
        status,
        notes,
      ]
    );

    const purchaseId = purchase.rows[0].purchase_id;

    // 2. Insert purchase items
    const values = items.flatMap((item: any) => [
      purchaseId,
      item.item_id,
      item.quantity,
      item.hsn,
      item.rate,
      item.discount_pct,
      item.tax_pct,
      item.tax_label,
      item.base_amount,
      item.tax_amount,
      item.amount,
    ]);

    const placeholders = items.map((_: any, index: number) => {
      const offset = index * 11;

      return `(${Array.from(
        { length: 11 },
        (_, i) => `$${offset + i + 1}`
      ).join(", ")})`;
    });

    const purchaseItems = await client.query(
      `INSERT INTO purchase_items (
        purchase_id,
        item_id,
        quantity,
        hsn,
        rate,
        discount_pct,
        tax_pct,
        tax_label,
        base_amount,
        tax_amount,
        amount
      )
      VALUES ${placeholders.join(", ")}
      RETURNING *`,
      values
    );

    // 3. Update stock for EVERY purchased item
    const stockUpdates = [];

    for (const item of items) {
      const updatedStock = await client.query(
        `UPDATE items
         SET stock_qty = COALESCE(stock_qty, 0) + $1
         WHERE items_id = $2
         RETURNING items_id, stock_qty`,
        [item.quantity, item.item_id]
      );

      if (updatedStock.rowCount === 0) {
        throw new Error(
          `Item not found: ${item.item_id}`
        );
      }

      stockUpdates.push(updatedStock.rows[0]);
    }

    // 4. Commit all database changes
    await client.query("COMMIT");

    return NextResponse.json(
      {
        success: true,
        message: "Purchase created successfully",
        data: {
          purchase: purchase.rows[0],
          items: purchaseItems.rows,
          stock: stockUpdates,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("PURCHASE CREATE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to create purchase",
      },
      { status: 500 }
    );

  } finally {
    client.release();
  }
}


export async function GET() {
  try {

    const invoices = await pool.query(
      `SELECT * FROM purchases 
      ORDER BY created_at DESC`,
    )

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
