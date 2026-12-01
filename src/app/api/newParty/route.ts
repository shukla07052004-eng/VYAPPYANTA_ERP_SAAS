import { NextRequest, NextResponse } from "next/server";
import pool from '@/lib/dbconnect'

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof AggregateError) {
    const nestedMessage = error.errors
      .map((item) => item instanceof Error ? item.message : String(item))
      .filter(Boolean)
      .join("; ")
    if (nestedMessage) return nestedMessage
  }
  return error instanceof Error && error.message
    ? error.message
    : fallback
}

export async function POST(req: NextRequest) {
  const client = await pool.connect()
  try {
    const data = await req.json();

    console.log("PARTY DATA RECEIVED:", data);
    const {
      partyName,
      partyType,
      accountGroup,
      gstin,
      primaryContactRole,
      phone,
      email,
      paymentTerm,
      currency,
      discountStructure,
      partnerRoles,
      shippingMethods,
      status,
      balance,
      drCr
    } = data

    if (!data || typeof data !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid party data" },
        { status: 400 }
      );
    }
    const bank = data.bank;
    const address = data.address
    const remarks = data.remarks
    const location = data.location

    await client.query("BEGIN")

    const party = await client.query(
      `INSERT INTO parties
    (
    party_name,
    party_type,
    account_group,
    gstin,
    contact_role,
    contact_number,
    email,
    address,
    city,
    state,
    postal_code,
    country,
    payment_terms,
    currency,
    discount_structure,
    bank_name,
    ifsc,
    account_no,
    partner_roles,
    shipping_methods,
    status,
    notes,
    opening_balance,
    carrier_info,
    supplier_details,
    latitude,
    longitude,
    balance,
    dr_cr
    )
      VALUES
    ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29)
    RETURNING *`,
      [
      partyName,
      partyType,
      accountGroup,
      gstin,
      primaryContactRole,
      phone,
      email,
      address.billingAddress,
      address.city,
      address.state,
      address.postalCode,
      address.country,
      paymentTerm,
      currency,
      discountStructure,
      bank.bankName,
      bank.ifsc,
      bank.accountno,
      partnerRoles,
      shippingMethods,
      status,
      remarks.notes,
      remarks.openingBalance,
      remarks.carrierInfo,
      remarks.supplierDetails,
      location.latitude,
      location.longitude,
      balance,
      drCr
      ]
    );

    await client.query("COMMIT")

    return NextResponse.json(
      {
        success: true,
        message: "Party created successfully",
        data: party.rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined)
    console.error("CREATE PARTY ERROR:", error);
    const message = getErrorMessage(error, "Failed to create party")

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    );
  } finally {
    client.release()
  }
}

export async function GET() {
  try {
    const parties = await pool.query(
      `SELECT * FROM parties
      ORDER BY created_at DESC`
    )

    return NextResponse.json({
      success: true,
      data: parties.rows
    })
  } catch (error: unknown) {
    console.error('GET /api/newParty error:', error)
    const message = getErrorMessage(error, 'Failed to fetch parties')

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const partyId = searchParams.get('id')

    console.log('PARTY ID:', partyId)

    const deletedParty =
      await pool.query(
        `DELETE FROM  parties 
        WHERE party_id = $1`,
        [partyId]
      )

    console.log('DELETED PARTY:', deletedParty.rows[0])

    if (deletedParty.rowCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Party not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Party deleted successfully',
    })

  } catch (error) {
    console.error('DELETE ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: "DELETE ERROR"
      },
      { status: 500 }
    )
  }
}