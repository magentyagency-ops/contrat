'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Contract } from './types';

export default function Dashboard() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Form State
  const [parsedHtml, setParsedHtml] = useState('');
  const [contractTitle, setContractTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch contracts on load
  const fetchContracts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/contracts');
      if (res.ok) {
        const data = await res.json();
        setContracts(data);
      }
    } catch (e) {
      console.error("Erreur lors de la récupération des contrats", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFormError('');
    setSuccessMessage('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/parse-docx', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors du traitement du fichier.');
      }

      setParsedHtml(data.html);
      setContractTitle(data.title);
      setSuccessMessage('Fichier Word converti avec succès en contrat web ! Remplissez les informations du client ci-dessous.');
    } catch (err: any) {
      setFormError(err.message || 'Une erreur est survenue lors du chargement.');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMessage('');

    if (!contractTitle || !parsedHtml || !clientName || !clientEmail) {
      setFormError('Veuillez remplir tous les champs et importer un fichier Word.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: contractTitle,
          contentHtml: parsedHtml,
          clientName,
          clientEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de la création du contrat.');
      }

      setSuccessMessage('Le contrat a été créé avec succès et est prêt à être partagé !');
      // Reset form
      setParsedHtml('');
      setContractTitle('');
      setClientName('');
      setClientEmail('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      // Refresh list
      fetchContracts();
    } catch (err: any) {
      setFormError(err.message || 'Erreur lors de la sauvegarde.');
    } finally {
      setLoading(false);
    }
  };

  // Get stats
  const totalContracts = contracts.length;
  const signedContracts = contracts.filter(c => c.status === 'signed').length;
  const pendingContracts = totalContracts - signedContracts;

  return (
    <div className="container">
      <header className="header">
        <a href="#" className="logo">
          Nira
        </a>
        <div className="nav-actions">
          <button type="button" className="btn btn-secondary" onClick={fetchContracts}>
            Actualiser
          </button>
        </div>
      </header>

      {/* Stats Cards */}
      <section className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-label">Total Contrats</div>
          <div className="stat-value">{totalContracts}</div>
        </div>
        <div className="stat-card glass-panel purple">
          <div className="stat-label">En attente</div>
          <div className="stat-value">{pendingContracts}</div>
        </div>
        <div className="stat-card glass-panel teal">
          <div className="stat-label">Signés</div>
          <div className="stat-value">{signedContracts}</div>
        </div>
      </section>

      {/* Main Grid: Upload/Creation on Left, List on Right */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }} className="contract-viewer-container">
        {/* Step 1: Upload & Create */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.4rem' }}>Nouveau Contrat</h2>
          
          <div className="form-group">
            <label>Fichier Word (.docx)</label>
            <div className="upload-zone" onClick={() => fileInputRef.current?.click()}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".docx"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
              <span className="upload-icon">📄</span>
              <div className="upload-text">
                {uploading ? 'Conversion en cours...' : 'Cliquez pour sélectionner un fichier Word'}
              </div>
              <div className="upload-subtext">Seul le format .docx est supporté</div>
            </div>
          </div>

          {formError && (
            <div style={{ color: 'var(--accent-red)', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>
              ⚠️ {formError}
            </div>
          )}

          {successMessage && (
            <div style={{ color: 'var(--accent-teal)', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>
              ✓ {successMessage}
            </div>
          )}

          {parsedHtml && (
            <form onSubmit={handleCreateContract} className="setup-form" style={{ padding: 0, marginTop: '1rem' }}>
              <div className="form-group">
                <label htmlFor="title">Titre du contrat</label>
                <input
                  id="title"
                  type="text"
                  className="form-control"
                  value={contractTitle}
                  onChange={(e) => setContractTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="client-name">Nom complet du client / destinataire</label>
                <input
                  id="client-name"
                  type="text"
                  className="form-control"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: Sophie Martin"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="client-email">Email du client</label>
                <input
                  id="client-email"
                  type="email"
                  className="form-control"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="Ex: sophie.martin@example.com"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Création...' : 'Générer le lien de signature'}
              </button>
            </form>
          )}
        </section>

        {/* Step 2: Contract List */}
        <section className="glass-panel contracts-list-panel" style={{ marginTop: 0 }}>
          <h2 className="panel-header">Vos Contrats</h2>
          {contracts.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem 1rem' }}>
              Aucun contrat disponible pour le moment.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="contract-table">
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Client</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts.map((contract) => (
                    <tr key={contract.id}>
                      <td style={{ fontWeight: 600 }}>{contract.title}</td>
                      <td>{contract.clientName}</td>
                      <td>
                        <span className={`status-badge ${contract.status}`}>
                          {contract.status === 'signed' ? 'Signé' : 'En attente'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {contract.status === 'pending' ? (
                            <a
                              href={`/contract/${contract.id}`}
                              className="btn btn-primary"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Signer
                            </a>
                          ) : (
                            <a
                              href={`/contract/${contract.id}/certificate`}
                              className="btn btn-success"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Certificat
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
