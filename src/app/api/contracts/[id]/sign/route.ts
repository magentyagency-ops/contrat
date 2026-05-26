import { NextRequest, NextResponse } from 'next/server';
import { getContract, saveContract } from '../../../../lib/db';
import crypto from 'crypto';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const contract = await getContract(id);

    if (!contract) {
      return NextResponse.json(
        { error: 'Contrat introuvable' },
        { status: 404 }
      );
    }

    if (contract.status === 'signed') {
      return NextResponse.json(
        { error: 'Ce contrat a déjà été signé' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { signature, signatureType, clientName, clientEmail } = body;

    if (!signature || !signatureType) {
      return NextResponse.json(
        { error: 'Signature manquante' },
        { status: 400 }
      );
    }

    // Capture request IP and User Agent
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || 'Unknown Browser';
    const timestamp = new Date().toISOString();

    // Create a cryptographic hash of the transaction to act as a secure seal
    const hashData = `${contract.id}-${contract.contentHtml.length}-${clientName}-${clientEmail}-${timestamp}-${signature.slice(-100)}`;
    const hash = crypto
      .createHash('sha256')
      .update(hashData)
      .digest('hex');

    // Update contract state
    contract.status = 'signed';
    contract.signature = signature;
    contract.signatureType = signatureType;
    contract.signedAt = timestamp;
    contract.clientName = clientName || contract.clientName;
    contract.clientEmail = clientEmail || contract.clientEmail;
    contract.auditTrail = {
      ip,
      userAgent,
      hash,
      signedByName: clientName,
      signedByEmail: clientEmail,
      timestamp
    };

    await saveContract(contract);

    return NextResponse.json(contract);
  } catch (error: any) {
    return NextResponse.json(
      { error: `Erreur lors de la signature: ${error.message}` },
      { status: 500 }
    );
  }
}
