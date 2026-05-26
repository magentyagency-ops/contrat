export interface AuditTrail {
  ip: string;
  userAgent: string;
  hash: string;
  signedByName: string;
  signedByEmail: string;
  timestamp: string;
}

export interface Contract {
  id: string;
  title: string;
  contentHtml: string;
  status: 'pending' | 'signed';
  createdAt: string;
  clientName: string;
  clientEmail: string;
  signature: string | null; // DataURL of drawn signature
  signatureType: 'draw' | 'type' | null;
  signedAt: string | null;
  auditTrail: AuditTrail | null;
}
