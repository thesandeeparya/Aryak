import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { FirestoreErrorInfo } from '../types';
import { auth } from './firebase';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function handleFirestoreError(error: any, operationType: FirestoreErrorInfo['operationType'], path: string | null): never {
  const user = auth.currentUser;
  
  const errorInfo: FirestoreErrorInfo = {
    error: error.message || 'Unknown Firestore error',
    operationType,
    path,
    authInfo: user ? {
      userId: user.uid,
      email: user.email || '',
      emailVerified: user.emailVerified,
      isAnonymous: user.isAnonymous,
      providerInfo: user.providerData.map(p => ({
        providerId: p.providerId,
        displayName: p.displayName || '',
        email: p.email || ''
      }))
    } : {
      userId: '',
      email: '',
      emailVerified: false,
      isAnonymous: true,
      providerInfo: []
    }
  };

  throw new Error(JSON.stringify(errorInfo));
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
