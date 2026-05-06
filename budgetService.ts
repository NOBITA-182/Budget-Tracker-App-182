import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
  getDocs
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Transaction, OperationType, TransactionType } from '../types';

const TRANSACTIONS_COLLECTION = 'transactions';

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const transactionService = {
  async addTransaction(data: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) {
    if (!auth.currentUser) throw new Error('User not authenticated');
    
    try {
      const docRef = await addDoc(collection(db, TRANSACTIONS_COLLECTION), {
        ...data,
        userId: auth.currentUser.uid,
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, TRANSACTIONS_COLLECTION);
    }
  },

  subscribeToTransactions(callback: (transactions: Transaction[]) => void) {
    if (!auth.currentUser) return () => {};

    const q = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where('userId', '==', auth.currentUser.uid),
      orderBy('date', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const transactions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      callback(transactions);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, TRANSACTIONS_COLLECTION);
    });
  },

  async deleteTransaction(id: string) {
    try {
      await deleteDoc(doc(db, TRANSACTIONS_COLLECTION, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${TRANSACTIONS_COLLECTION}/${id}`);
    }
  },

  async clearAllTransactions() {
    if (!auth.currentUser) return;
    
    try {
      const q = query(
        collection(db, TRANSACTIONS_COLLECTION),
        where('userId', '==', auth.currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(document => deleteDoc(doc(db, TRANSACTIONS_COLLECTION, document.id)));
      await Promise.all(deletePromises);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, TRANSACTIONS_COLLECTION);
    }
  }
};
