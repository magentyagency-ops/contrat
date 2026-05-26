import { NextRequest, NextResponse } from 'next/server';
import { getAllContracts, saveContract } from '../../lib/db';
import { Contract } from '../../types';

export async function GET() {
  const contracts = await getAllContracts();
  return NextResponse.json(contracts);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, contentHtml, clientName, clientEmail } = body;

    if (!title || !contentHtml || !clientName || !clientEmail) {
      return NextResponse.json(
        { error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    const newContract: Contract = {
      id: Math.random().toString(36).substring(2, 11), // Unique short ID
      title,
      contentHtml,
      status: 'pending',
      createdAt: new Date().toISOString(),
      clientName,
      clientEmail,
      signature: null,
      signatureType: null,
      signedAt: null,
      auditTrail: null
    };

    await saveContract(newContract);

    return NextResponse.json(newContract);
  } catch (error: any) {
    return NextResponse.json(
      { error: `Erreur serveur: ${error.message}` },
      { status: 500 }
    );
  }
}
