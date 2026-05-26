'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Contract } from '../../../types';

export default function CertificatePage() {
  const params = useParams();
  const id = params?.id as string;

  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchContract = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/contracts/${id}`);
        if (!res.ok) {
          throw new Error('Contrat ou certificat introuvable.');
        }
        const data = await res.json();
        setContract(data);
      } catch (err: any) {
        setError(err.message || 'Impossible de charger le certificat.');
      } finally {
        setLoading(false);
      }
    };

    fetchContract();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '5rem' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Chargement du certificat d'audit...</div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="container" style={{ maxWidth: '600px', marginTop: '5rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h2 style={{ marginBottom: '1rem' }}>Erreur</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error || 'Certificat introuvable.'}</p>
          <a href="/" className="btn btn-secondary">Retour au tableau de bord</a>
        </div>
      </div>
    );
  }

  if (contract.status !== 'signed' || !contract.auditTrail) {
    return (
      <div className="container" style={{ maxWidth: '600px', marginTop: '5rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
          <h2 style={{ marginBottom: '1rem' }}>Document non signé</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Ce contrat n'a pas encore été signé électroniquement. Aucun certificat d'audit n'a été émis.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <a href={`/contract/${id}`} className="btn btn-primary">Signer le document</a>
            <a href="/" className="btn btn-secondary">Tableau de bord</a>
          </div>
        </div>
      </div>
    );
  }

  const { auditTrail } = contract;
  const formattedCreated = new Date(contract.createdAt).toLocaleString('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
  const formattedSigned = new Date(auditTrail.timestamp).toLocaleString('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      <div className="navigation-bar no-print">
        <a href="/" className="btn btn-secondary">
          ← Tableau de bord
        </a>
        <button type="button" className="btn btn-primary" onClick={handlePrint}>
          🖨️ Imprimer le certificat
        </button>
      </div>

      <main className="glass-panel certificate-panel">
        <header className="certificate-header">
          <div className="cert-title">Certificat de Signature</div>
          <div className="cert-subtitle">Preuve numérique de consentement mutuel</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '1rem' }}>
            ID Transaction : {contract.id}
          </p>
        </header>

        <section className="cert-meta-grid">
          <div className="cert-item">
            <div className="cert-label">Document d'origine</div>
            <div className="cert-value">{contract.title}</div>
          </div>
          <div className="cert-item">
            <div className="cert-label">Statut légal</div>
            <div className="cert-value" style={{ color: 'var(--accent-teal)', fontWeight: 'bold' }}>
              Signé électroniquement
            </div>
          </div>
          <div className="cert-item">
            <div className="cert-label">Créé par l'émetteur le</div>
            <div className="cert-value">{formattedCreated}</div>
          </div>
          <div className="cert-item">
            <div className="cert-label">Signé par le client le</div>
            <div className="cert-value">{formattedSigned}</div>
          </div>
          <div className="cert-item">
            <div className="cert-label">Nom du signataire</div>
            <div className="cert-value">{auditTrail.signedByName}</div>
          </div>
          <div className="cert-item">
            <div className="cert-label">Adresse e-mail du signataire</div>
            <div className="cert-value">{auditTrail.signedByEmail}</div>
          </div>
          <div className="cert-item">
            <div className="cert-label">Adresse IP de signature</div>
            <div className="cert-value">{auditTrail.ip}</div>
          </div>
          <div className="cert-item">
            <div className="cert-label">Navigateur & Système (User Agent)</div>
            <div className="cert-value" style={{ fontSize: '0.8rem' }}>{auditTrail.userAgent}</div>
          </div>
        </section>

        <section style={{ marginBottom: '2.5rem' }}>
          <div className="cert-label" style={{ marginBottom: '0.75rem' }}>Visualisation de la signature</div>
          <div className="cert-signature-box">
            <div>
              <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1.1rem' }}>
                {auditTrail.signedByName}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                Signé via {contract.signatureType === 'draw' ? 'dessin tactile' : 'signature saisie'}
              </div>
            </div>
            {contract.signature && (
              <img
                src={contract.signature}
                alt="Signature du client"
                className="cert-signature-img"
              />
            )}
          </div>
        </section>

        <section style={{ marginBottom: '2.5rem' }}>
          <div className="cert-label" style={{ marginBottom: '0.75rem' }}>Contenu du document signé</div>
          <div 
            className="document-paper-wrapper" 
            style={{ 
              boxShadow: 'none', 
              border: '1px solid var(--border-light)', 
              borderRadius: '8px', 
              overflow: 'hidden' 
            }}
          >
            <div 
              className="document-body" 
              style={{ 
                maxHeight: '350px', 
                fontSize: '0.95rem', 
                lineHeight: '1.6', 
                padding: '1.5rem', 
                background: '#fafbfd' 
              }}
              dangerouslySetInnerHTML={{ __html: contract.contentHtml }}
            />
          </div>
        </section>

        <section className="security-seal">
          <div className="seal-icon">🛡️</div>
          <div>
            <div className="seal-text">Scellé de sécurité cryptographique SHA-256 (Piste d'audit)</div>
            <div className="seal-hash">{auditTrail.hash}</div>
          </div>
        </section>

        <footer style={{ marginTop: '3rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.75rem', borderTop: '1px solid var(--border-light)', paddingTop: '1.5rem' }}>
          Ce document fait foi de preuve de signature pour le contrat {contract.title}. L'intégralité du contenu du contrat et les données du signataire sont protégées par le scellé de sécurité ci-dessus.
        </footer>
      </main>

      {/* CSS to hide navigation buttons during print */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .glass-panel {
            background: white !important;
            border: 2px solid #ccc !important;
            box-shadow: none !important;
            color: black !important;
          }
          .cert-value, .cert-title, .seal-hash {
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
