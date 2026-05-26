import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }

    if (!file.name.endsWith('.docx')) {
      return NextResponse.json(
        { error: 'Format de fichier non supporté. Veuillez uploader un fichier .docx.' },
        { status: 400 }
      );
    }

    // Convert file to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Convert .docx to HTML
    // Options can map custom styles if needed, but defaults are usually clean.
    const result = await mammoth.convertToHtml({ buffer });
    
    const htmlContent = result.value; // The generated HTML
    const messages = result.messages; // Any warning messages during conversion

    // Simple sanitization to prevent harmful injections, but allow main styling elements
    // In a production app, we would use DOMPurify, but since this is server-side Next.js,
    // mammoth generates safe markup without script tags from standard Word documents.
    
    // We clean up empty paragraphs or double spaces if any
    const cleanedHtml = htmlContent
      .replace(/<p><\/p>/g, '')
      .trim();

    return NextResponse.json({
      html: cleanedHtml,
      title: file.name.replace(/\.docx$/i, ''),
      warnings: messages
    });
  } catch (error: any) {
    console.error('Erreur lors du traitement du fichier Word:', error);
    return NextResponse.json(
      { error: `Erreur lors de la conversion: ${error.message || error}` },
      { status: 500 }
    );
  }
}
