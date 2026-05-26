import { Contract } from '../types';
import { supabase } from './supabase';

// Simple global in-memory database fallback to persist contracts during serverless runtime instances
// if Supabase is not configured yet or fails.
declare global {
  var _contractsDb: Record<string, Contract> | undefined;
}

if (!global._contractsDb) {
  global._contractsDb = {};
}

const localDb = global._contractsDb;

export async function getContract(id: string): Promise<Contract | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from('contracts')
      .select('*')
      .eq('id', id)
      .single();

    if (!error && data) {
      return data as Contract;
    }
    console.error("Supabase getContract error:", error);
  }
  return localDb[id] || null;
}

export async function saveContract(contract: Contract): Promise<void> {
  if (supabase) {
    const { error } = await supabase
      .from('contracts')
      .upsert({
        id: contract.id,
        title: contract.title,
        contentHtml: contract.contentHtml,
        clientName: contract.clientName,
        clientEmail: contract.clientEmail,
        status: contract.status,
        createdAt: contract.createdAt,
        signature: contract.signature,
        signatureType: contract.signatureType,
        auditTrail: contract.auditTrail
      });

    if (!error) return;
    console.error("Supabase saveContract error:", error);
  }
  localDb[contract.id] = contract;
}

export async function getAllContracts(): Promise<Contract[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('contracts')
      .select('*')
      .order('createdAt', { ascending: false });

    if (!error && data) {
      return data as Contract[];
    }
    console.error("Supabase getAllContracts error:", error);
  }

  return Object.values(localDb).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
