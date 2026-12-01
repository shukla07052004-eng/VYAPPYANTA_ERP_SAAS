import { NextRequest, NextResponse } from 'next/server'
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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ partyId: string }> }
) {
  const client = await pool.connect()
  try {
    const { partyId } = await params
    const body = await request.json()

    console.log("PARTY DATA RECEIVED:", body);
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
    } = body;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid party data" },
        { status: 400 }
      );
    }

    const bank = body.bank;
    const address = body.address
    const remarks = body.remarks
    const location = body.location

    await client.query('BEGIN')

    const updatedParty = await client.query(
      `UPDATE parties
      SET 
        party_type = $1,
        party_name = $2,
        account_group = $3,
        gstin = $4,
        contact_role = $5,
        contact_number = $6,
        email = $7,
        address = $8,
        city = $9,
        state = $10,
        postal_code = $11,
        country = $12,
        payment_terms = $13,
        currency = $14,
        discount_structure = $15,
        bank_name = $16,
        ifsc = $17,
        account_no = $18,
        partner_roles = $19,
        shipping_methods = $20,
        status = $21,
        notes = $22,
        opening_balance = $23,
        carrier_info = $24,
        supplier_details = $25,
        latitude = $26,
        longitude = $27,
        balance = $28,
        dr_cr = $29
      WHERE
        party_id = $30
      RETURNING *`,
      [
        partyType,
        partyName,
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
        drCr,
        partyId
      ]
    )

    await client.query('COMMIT')

    if (updatedParty.rowCount === 0) {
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
      message: 'Party updated successfully',
      data: updatedParty.rows[0],
    })
  } catch (error: unknown) {
    await client.query('ROLLBACK').catch(() => undefined)
    console.error('PATCH /api/newParty/[partyId] error:', error)
    const message = getErrorMessage(error, 'Failed to update party')

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    )
  } finally {
    client.release()
  }
}

