'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Contract } from '../../types';
import SignaturePad from '../../components/SignaturePad';

export default function ClientSigningPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Signer form inputs (pre-filled from contract creator, but client can edit if needed)
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [signatureData, setSignatureData] = useState('');
  const [signatureType, setSignatureType] = useState<'draw' | 'type'>('draw');

  useEffect(() => {
    if (!id) return;

    const fetchContract = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/contracts/${id}`);
        if (!res.ok) {
          throw new Error('Contrat introuvable ou expiré.');
        }
        const data = await res.json();
        setContract(data);
        setSignerName(data.clientName);
        setSignerEmail(data.clientEmail);
      } catch (err: any) {
        setError(err.message || 'Impossible de charger le contrat.');
      } finally {
        setLoading(false);
      }
    };

    fetchContract();
  }, [id]);

  const handleSignatureSave = (dataUrl: string, type: 'draw' | 'type') => {
    setSignatureData(dataUrl);
    setSignatureType(type);
  };

  const handleSignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signatureData) {
      setError('Veuillez apposer votre signature avant de valider.');
      return;
    }
    if (!signerName || !signerEmail) {
      setError('Le nom et l\'adresse email du signataire sont obligatoires.');
      return;
    }

    try {
      setSigning(true);
      setError('');
      const res = await fetch(`/api/contracts/${id}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signature: signatureData,
          signatureType,
          clientName: signerName,
          clientEmail: signerEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de la signature.');
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de la signature.');
    } finally {
      setSigning(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '5rem' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Chargement de votre document...</div>
      </div>
    );
  }

  if (error && !contract) {
    return (
      <div className="container" style={{ maxWidth: '600px', marginTop: '5rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h2 style={{ marginBottom: '1rem' }}>Erreur de chargement</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
          <a href="/" className="btn btn-secondary">Retour au tableau de bord</a>
        </div>
      </div>
    );
  }

  if (!contract) return null;

  if (success || contract.status === 'signed') {
    return (
      <div className="container" style={{ maxWidth: '600px', marginTop: '5rem' }}>
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', border: '1px solid var(--accent-teal)' }}>
          <div style={{ fontSize: '4rem', color: 'var(--accent-teal)', marginBottom: '1rem' }}>✓</div>
          <h2 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Document signé avec succès</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Le contrat <strong>{contract.title}</strong> a été signé électroniquement. Une empreinte numérique cryptographique SHA-256 a été générée pour valider l'intégrité de l'accord.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <a href={`/contract/${id}/certificate`} className="btn btn-success">
              Voir le certificat
            </a>
            <a href="/" className="btn btn-secondary">
              Tableau de bord
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '1400px' }}>
      <header className="header">
        <a href="#" className="logo">
          Nira
        </a>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Document : <strong style={{ color: 'var(--text-primary)' }}>{contract.title}</strong>
        </div>
      </header>

      {error && (
        <div style={{ color: 'var(--accent-red)', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--accent-red)', borderRadius: '8px', marginBottom: '1.5rem', fontWeight: 600 }}>
          ⚠️ {error}
        </div>
      )}

      <div className="contract-viewer-container">
        {/* Document reading interface on left */}
        <div className="document-paper-wrapper">
          <div className="document-header-meta">
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#44403c' }}>Aperçu du document original</span>
            <span className="doc-badge">LECTURE SEULE</span>
          </div>
          <div
            className="document-body"
            dangerouslySetInnerHTML={{ __html: contract.contentHtml }}
          />
        </div>

        {/* Signing options sidebar panel on right */}
        <div className="glass-panel sidebar-panel">
          <h2 className="sidebar-title">Signature du Contrat</h2>
          <p className="sidebar-desc">
            Veuillez vérifier les informations de signataire et apposer votre signature légale ci-dessous.
          </p>

          <form onSubmit={handleSignSubmit}>
            <div className="form-group">
              <label htmlFor="signer-name">Nom complet du signataire</label>
              <input
                id="signer-name"
                type="text"
                className="form-control"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signer-email">Adresse e-mail</label>
              <input
                id="signer-email"
                type="email"
                className="form-control"
                value={signerEmail}
                onChange={(e) => setSignerEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Apposer votre signature</label>
              <SignaturePad onSave={handleSignatureSave} />
            </div>

            <button
              type="submit"
              className="btn btn-success"
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={signing || !signatureData}
            >
              {signing ? 'Validation de la signature...' : 'Valider & Signer le document'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
