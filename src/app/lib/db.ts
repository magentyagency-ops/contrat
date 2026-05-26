import { Contract } from '../types';

// Simple global in-memory database to persist contracts during serverless runtime instances.
// We also implement client-side local storage backup for robust multi-session testing.
declare global {
  var _contractsDb: Record<string, Contract> | undefined;
}

if (!global._contractsDb) {
  global._contractsDb = {};
}

const db = global._contractsDb;

export function getContract(id: string): Contract | null {
  return db[id] || null;
}

export function saveContract(contract: Contract): void {
  db[contract.id] = contract;
}

export function getAllContracts(): Contract[] {
  return Object.values(db).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
