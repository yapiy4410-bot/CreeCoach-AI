import {
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  User,
  StoredCV,
  InterviewSession,
  JobMatchResult,
  CoverLetter,
  SocialOptimizationResult,
} from '../types';

// Utility helper to prevent slow network / cloud round-trips from blocking the UI
const withTimeout = <T>(promise: Promise<T>, ms: number, fallbackValue: T): Promise<T> => {
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(fallbackValue);
      }
    }, ms);

    promise
      .then((res) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(res);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(fallbackValue);
        }
      });
  });
};

export const firestoreService = {
  // ==========================================
  // USER PROFILE
  // ==========================================
  async saveUserProfile(userId: string, profile: Partial<User>): Promise<void> {
    const userRef = doc(db, 'users', userId);
    return withTimeout(
      setDoc(
        userRef,
        {
          ...profile,
          id: userId,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ),
      2500,
      undefined
    );
  },

  async getUserProfile(userId: string): Promise<User | null> {
    const userRef = doc(db, 'users', userId);
    return withTimeout(
      getDoc(userRef).then((snap) => {
        if (!snap.exists()) return null;
        return snap.data() as User;
      }),
      2500,
      null
    );
  },

  // ==========================================
  // CVs & ANALYSES
  // ==========================================
  async saveCV(userId: string, cv: StoredCV): Promise<void> {
    const cvRef = doc(db, 'users', userId, 'cvs', cv.id);
    await setDoc(cvRef, {
      ...cv,
      userId,
      savedAt: new Date().toISOString(),
    });
  },

  async getUserCVs(userId: string): Promise<StoredCV[]> {
    const cvsRef = collection(db, 'users', userId, 'cvs');
    const q = query(cvsRef, orderBy('createdAt', 'desc'), limit(20));
    try {
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data() as StoredCV);
    } catch {
      // Fallback without ordering index if needed
      const snap = await getDocs(cvsRef);
      return snap.docs.map((d) => d.data() as StoredCV);
    }
  },

  async deleteCV(userId: string, cvId: string): Promise<void> {
    const cvRef = doc(db, 'users', userId, 'cvs', cvId);
    await deleteDoc(cvRef);
  },

  // ==========================================
  // INTERVIEW SESSIONS
  // ==========================================
  async saveInterviewSession(userId: string, session: InterviewSession): Promise<void> {
    const sessionRef = doc(db, 'users', userId, 'interview_sessions', session.id);
    await setDoc(sessionRef, {
      ...session,
      userId,
      savedAt: new Date().toISOString(),
    });
  },

  async getUserInterviews(userId: string): Promise<InterviewSession[]> {
    const sessionsRef = collection(db, 'users', userId, 'interview_sessions');
    const q = query(sessionsRef, orderBy('createdAt', 'desc'), limit(20));
    try {
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data() as InterviewSession);
    } catch {
      const snap = await getDocs(sessionsRef);
      return snap.docs.map((d) => d.data() as InterviewSession);
    }
  },

  // ==========================================
  // JOB MATCH RESULTS
  // ==========================================
  async saveJobMatch(userId: string, match: JobMatchResult): Promise<void> {
    const matchRef = doc(db, 'users', userId, 'job_matches', match.id);
    await setDoc(matchRef, {
      ...match,
      userId,
      savedAt: new Date().toISOString(),
    });
  },

  async getUserJobMatches(userId: string): Promise<JobMatchResult[]> {
    const matchesRef = collection(db, 'users', userId, 'job_matches');
    const q = query(matchesRef, orderBy('createdAt', 'desc'), limit(20));
    try {
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data() as JobMatchResult);
    } catch {
      const snap = await getDocs(matchesRef);
      return snap.docs.map((d) => d.data() as JobMatchResult);
    }
  },

  // ==========================================
  // COVER LETTERS
  // ==========================================
  async saveCoverLetter(userId: string, letter: CoverLetter): Promise<void> {
    const letterRef = doc(db, 'users', userId, 'cover_letters', letter.id);
    await setDoc(letterRef, {
      ...letter,
      userId,
      savedAt: new Date().toISOString(),
    });
  },

  async getUserCoverLetters(userId: string): Promise<CoverLetter[]> {
    const lettersRef = collection(db, 'users', userId, 'cover_letters');
    const q = query(lettersRef, orderBy('createdAt', 'desc'), limit(20));
    try {
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data() as CoverLetter);
    } catch {
      const snap = await getDocs(lettersRef);
      return snap.docs.map((d) => d.data() as CoverLetter);
    }
  },

  // ==========================================
  // SOCIAL OPTIMIZATIONS
  // ==========================================
  async saveSocialOptimization(userId: string, opt: SocialOptimizationResult): Promise<void> {
    const optRef = doc(db, 'users', userId, 'social_optimizations', opt.id);
    await setDoc(optRef, {
      ...opt,
      userId,
      savedAt: new Date().toISOString(),
    });
  },

  async getUserSocialOptimizations(userId: string): Promise<SocialOptimizationResult[]> {
    const optRef = collection(db, 'users', userId, 'social_optimizations');
    const snap = await getDocs(optRef);
    return snap.docs.map((d) => d.data() as SocialOptimizationResult);
  },

  // ==========================================
  // DASHBOARD SUMMARY & PERFORMANCE HISTORY
  // ==========================================
  async saveDashboardSummary(userId: string, summary: any): Promise<void> {
    const summaryRef = doc(db, 'users', userId, 'meta', 'dashboard_summary');
    await setDoc(summaryRef, {
      ...summary,
      userId,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  },

  async getUserDashboardSummary(userId: string): Promise<any | null> {
    const summaryRef = doc(db, 'users', userId, 'meta', 'dashboard_summary');
    const snap = await getDoc(summaryRef);
    if (!snap.exists()) return null;
    return snap.data();
  },

  // ==========================================
  // DELETED ACCOUNTS REGISTRY & TOMBSTONES
  // ==========================================
  async markAccountAsDeleted(userId: string, email?: string, reason = 'user_requested_account_deletion'): Promise<void> {
    const deletedAt = new Date().toISOString();
    const tombstonePayload = {
      userId,
      email: (email || '').toLowerCase().trim(),
      deletedAt,
      reason,
      status: 'permanently_deleted',
      blockReconnection: true,
    };

    // 1. Store by normalized email doc ID if available
    if (email && email.trim()) {
      const emailDocId = 'em_' + encodeURIComponent(email.trim().toLowerCase().replace(/[.@]/g, '_'));
      try {
        const emailRef = doc(db, 'deleted_accounts', emailDocId);
        await setDoc(emailRef, tombstonePayload);
      } catch (err) {
        console.warn('[Tombstone] Could not save email tombstone:', err);
      }
    }

    // 2. Store by userId doc ID
    if (userId && userId.trim()) {
      const uidDocId = 'uid_' + encodeURIComponent(userId.trim());
      try {
        const uidRef = doc(db, 'deleted_accounts', uidDocId);
        await setDoc(uidRef, tombstonePayload);
      } catch (err) {
        console.warn('[Tombstone] Could not save UID tombstone:', err);
      }
    }
  },

  async isAccountDeleted(email?: string, userId?: string): Promise<boolean> {
    const checkPromise = (async () => {
      try {
        if (email && email.trim()) {
          const emailDocId = 'em_' + encodeURIComponent(email.trim().toLowerCase().replace(/[.@]/g, '_'));
          const emailRef = doc(db, 'deleted_accounts', emailDocId);
          const emailSnap = await getDoc(emailRef);
          if (emailSnap.exists() && emailSnap.data()?.blockReconnection !== false) {
            return true;
          }
        }

        if (userId && userId.trim()) {
          const uidDocId = 'uid_' + encodeURIComponent(userId.trim());
          const uidRef = doc(db, 'deleted_accounts', uidDocId);
          const uidSnap = await getDoc(uidRef);
          if (uidSnap.exists() && uidSnap.data()?.blockReconnection !== false) {
            return true;
          }
        }

        return false;
      } catch (err) {
        console.warn('[Firestore] Error checking deleted accounts registry:', err);
        return false;
      }
    })();

    return withTimeout(checkPromise, 1500, false);
  },

  async unmarkAccountDeleted(email?: string, userId?: string): Promise<void> {
    const unmarkPromise = (async () => {
      try {
        const promises: Promise<any>[] = [];
        if (email && email.trim()) {
          const emailDocId = 'em_' + encodeURIComponent(email.trim().toLowerCase().replace(/[.@]/g, '_'));
          const emailRef = doc(db, 'deleted_accounts', emailDocId);
          promises.push(deleteDoc(emailRef).catch(() => {}));
        }
        if (userId && userId.trim()) {
          const uidDocId = 'uid_' + encodeURIComponent(userId.trim());
          const uidRef = doc(db, 'deleted_accounts', uidDocId);
          promises.push(deleteDoc(uidRef).catch(() => {}));
        }
        await Promise.allSettled(promises);
      } catch (err) {
        console.warn('[Firestore] Error unmarking deleted account:', err);
      }
    })();

    return withTimeout(unmarkPromise, 1500, undefined);
  },

  // ==========================================
  // COMPLETE ACCOUNT DELETION (GDPR / PRIVACY & SECURITY ENFORCEMENT)
  // ==========================================
  async deleteUserAccount(userId: string, email?: string): Promise<void> {
    // 1. Mark in permanent Deleted Accounts Registry (Tombstone)
    await this.markAccountAsDeleted(userId, email);

    // 2. Cascade delete all subcollections
    const subcollections = [
      'cvs',
      'interview_sessions',
      'job_matches',
      'cover_letters',
      'social_optimizations',
      'meta',
    ];

    for (const sub of subcollections) {
      try {
        const colRef = collection(db, 'users', userId, sub);
        const snap = await getDocs(colRef);
        for (const documentSnap of snap.docs) {
          await deleteDoc(documentSnap.ref);
        }
      } catch (err) {
        console.warn(`[Firestore Deletion] Warning on subcollection ${sub}:`, err);
      }
    }

    // 3. Delete the parent user document
    try {
      const userRef = doc(db, 'users', userId);
      await deleteDoc(userRef);
    } catch (err) {
      console.warn('[Firestore Deletion] Warning on user profile document:', err);
    }
  },
};
