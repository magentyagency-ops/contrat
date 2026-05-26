import { NextRequest, NextResponse } from 'next/server';
import { getContract } from '../../../lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const contract = await getContract(id);

  if (!contract) {
    return NextResponse.json(
      { error: 'Contrat introuvable' },
      { status: 404 }
    );
  }

  return NextResponse.json(contract);
}
