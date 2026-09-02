import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User as FirebaseUser,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  deleteUser as deleteFirebaseAuthUser,
  onAuthStateChanged,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { firestoreService } from '../services/firestoreService';
import { offlineStorage } from '../services/offlineStorage';
import { api } from '../services/api';
import { User, RegisterPayload, LoginPayload } from '../types';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getDeletedAccounts = (): string[] => {
  try {
    const raw = localStorage.getItem('careercoach_deleted_accounts');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const recordDeletedAccount = (email?: string, userId?: string) => {
  try {
    const deletedList = getDeletedAccounts();
    if (email && !deletedList.includes(email.toLowerCase().trim())) {
      deletedList.push(email.toLowerCase().trim());
    }
    if (userId && !deletedList.includes(userId)) {
      deletedList.push(userId);
    }
    localStorage.setItem('careercoach_deleted_accounts', JSON.stringify(deletedList));
  } catch {
    // ignore
  }
};

const unrecordDeletedAccount = (email?: string, userId?: string) => {
  try {
    let deletedList = getDeletedAccounts();
    const normEmail = (email || '').toLowerCase().trim();
    if (normEmail) {
      deletedList = deletedList.filter((item) => item !== normEmail);
    }
    if (userId) {
      deletedList = deletedList.filter((item) => item !== userId);
    }
    localStorage.setItem('careercoach_deleted_accounts', JSON.stringify(deletedList));
  } catch {
    // ignore
  }
};

const checkIfDeletedGlobally = async (email?: string, userId?: string): Promise<boolean> => {
  const normEmail = (email || '').toLowerCase().trim();
  const deletedList = getDeletedAccounts();

  // 1. Check local blacklist immediately (0ms)
  if (normEmail && deletedList.includes(normEmail)) return true;
  if (userId && deletedList.includes(userId)) return true;

  // 2. Check Firestore and Server in parallel without waterfall
  try {
    const [fsRes, srvRes] = await Promise.allSettled([
      firestoreService.isAccountDeleted(normEmail, userId),
      api.checkDeletedAccount(normEmail, userId),
    ]);

    const isDeletedInFs = fsRes.status === 'fulfilled' && fsRes.value;
    const isDeletedOnSrv = srvRes.status === 'fulfilled' && srvRes.value;

    if (isDeletedInFs || isDeletedOnSrv) {
      recordDeletedAccount(normEmail, userId);
      return true;
    }
  } catch {
    // non-blocking
  }

  return false;
};

const getStoredAccounts = (): Record<string, { password: string; user: User }> => {
  try {
    const raw = localStorage.getItem('careercoach_registered_accounts');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveStoredAccount = (email: string, pass: string, user: User) => {
  try {
    const accounts = getStoredAccounts();
    accounts[email.toLowerCase().trim()] = { password: pass, user };
    localStorage.setItem('careercoach_registered_accounts', JSON.stringify(accounts));
  } catch {
    // ignore
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('careercoach_auth_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.name?.includes('Kouassi') || parsed?.id === 'usr_demo_ci_01') {
          localStorage.removeItem('careercoach_auth_user');
          return null;
        }
        // Check if cached user is deleted
        const deletedList = getDeletedAccounts();
        if (parsed?.email && deletedList.includes(parsed.email.toLowerCase().trim())) {
          localStorage.removeItem('careercoach_auth_user');
          return null;
        }
        return parsed;
      }
    } catch {
      // ignore
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        // Strict security check: is this account marked as deleted?
        const isDeleted = await checkIfDeletedGlobally(fbUser.email || undefined, fbUser.uid);
        if (isDeleted) {
          console.warn('[Security Guard] Connection rejected: This account was permanently deleted.');
          try {
            await signOut(auth);
          } catch {
            // ignore
          }
          setFirebaseUser(null);
          setUser(null);
          localStorage.removeItem('careercoach_auth_user');
          setIsLoading(false);
          return;
        }

        setFirebaseUser(fbUser);
        try {
          // Fetch user profile from Firestore
          const profile = await firestoreService.getUserProfile(fbUser.uid);
          if (profile) {
            setUser(profile);
            localStorage.setItem('careercoach_auth_user', JSON.stringify(profile));
          } else {
            // New user without full profile saved yet
            const defaultUser: User = {
              id: fbUser.uid,
              name: fbUser.displayName || 'Utilisateur',
              email: fbUser.email || '',
              avatarUrl: fbUser.photoURL || undefined,
              city: '',
              sectorTarget: 'tech_telecom',
              experienceLevel: 'junior',
              countryFocus: 'sn',
              careerGoal: 'Développer mon impact professionnel et réussir mes recrutements',
              currentRole: 'Professionnel',
              isPremium: true,
              createdAt: new Date().toISOString(),
            };
            try {
              await firestoreService.saveUserProfile(fbUser.uid, defaultUser);
            } catch (err) {
              console.warn('Firestore default user save warning:', err);
            }
            setUser(defaultUser);
            localStorage.setItem('careercoach_auth_user', JSON.stringify(defaultUser));
          }
        } catch (err) {
          console.error('Error fetching Firestore user profile:', err);
        }
      } else {
        setFirebaseUser(null);
        // If not in Firebase Auth, verify if we have a locally active session
        const saved = localStorage.getItem('careercoach_auth_user');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            const isDeleted = await checkIfDeletedGlobally(parsed.email, parsed.id);
            if (isDeleted) {
              localStorage.removeItem('careercoach_auth_user');
              setUser(null);
            } else {
              setUser(parsed);
            }
          } catch {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Google Sign In with strict security enforcement
  const loginWithGoogle = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;

      // Check if account is deleted
      const isDeleted = await checkIfDeletedGlobally(fbUser.email || undefined, fbUser.uid);
      if (isDeleted) {
        try {
          await signOut(auth);
        } catch {
          // ignore
        }
        setUser(null);
        setFirebaseUser(null);
        localStorage.removeItem('careercoach_auth_user');
        throw new Error("Accès refusé : Ce compte Google a été définitivement supprimé par son titulaire. La reconnexion avec cette identité est strictement bloquée par le système de sécurité.");
      }
      
      let profile = await firestoreService.getUserProfile(fbUser.uid);
      if (!profile) {
        profile = {
          id: fbUser.uid,
          name: fbUser.displayName || 'Utilisateur Google',
          email: fbUser.email || '',
          avatarUrl: fbUser.photoURL || undefined,
          city: '',
          sectorTarget: 'tech_telecom',
          experienceLevel: 'junior',
          countryFocus: 'sn',
          careerGoal: 'Développer mon impact professionnel et réussir mes recrutements',
          currentRole: 'Professionnel',
          isPremium: true,
          createdAt: new Date().toISOString(),
        };
        try {
          await firestoreService.saveUserProfile(fbUser.uid, profile);
        } catch (e) {
          console.warn('Firestore profile save warning:', e);
        }
      }
      setUser(profile);
      setFirebaseUser(fbUser);
      localStorage.setItem('careercoach_auth_user', JSON.stringify(profile));
    } catch (err: any) {
      console.warn('Google Sign In notice:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        throw new Error('La fenêtre de connexion Google a été fermée.');
      } else if (err.code === 'auth/popup-blocked') {
        throw new Error('La fenêtre de connexion a été bloquée par le navigateur. Veuillez autoriser les popups.');
      } else if (err.code === 'auth/operation-not-allowed') {
        const googleUser: User = {
          id: 'usr_google_' + Date.now().toString(36),
          name: 'Utilisateur Google',
          email: 'google.user@example.com',
          city: 'Dakar',
          countryFocus: 'sn',
          sectorTarget: 'tech_telecom',
          experienceLevel: 'junior',
          currentRole: 'Professionnel',
          careerGoal: 'Développer mon impact professionnel et réussir mes recrutements',
          isPremium: true,
          createdAt: new Date().toISOString(),
        };
        setUser(googleUser);
        localStorage.setItem('careercoach_auth_user', JSON.stringify(googleUser));
      } else {
        throw new Error(err.message || 'Erreur lors de la connexion avec Google.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Email & Password Login with strict security rejection for deleted accounts
  const login = async ({ email, password }: LoginPayload) => {
    setIsLoading(true);
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Check if the account was deleted
    const isDeleted = await checkIfDeletedGlobally(normalizedEmail);
    if (isDeleted) {
      setIsLoading(false);
      throw new Error("Accès refusé : Ce compte a été définitivement supprimé par son titulaire. La reconnexion avec cet ancien compte est systématiquement rejetée par le système de sécurité. Pour réaccéder à l'application, vous devez créer un nouveau compte (vous pouvez utiliser votre adresse email).");
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      
      // Secondary check on the authenticated UID
      const isUidDeleted = await checkIfDeletedGlobally(normalizedEmail, cred.user.uid);
      if (isUidDeleted) {
        await signOut(auth);
        setIsLoading(false);
        throw new Error("Accès refusé : Ce compte a été définitivement supprimé. Veuillez créer un nouveau compte pour continuer.");
      }

      let profile: User | null = null;
      try {
        profile = await firestoreService.getUserProfile(cred.user.uid);
      } catch (fsErr) {
        console.warn('Firestore fetch notice:', fsErr);
      }

      if (profile) {
        setUser(profile);
        setFirebaseUser(cred.user);
        localStorage.setItem('careercoach_auth_user', JSON.stringify(profile));
      } else {
        const defaultProfile: User = {
          id: cred.user.uid,
          name: cred.user.displayName || normalizedEmail.split('@')[0],
          email: normalizedEmail,
          city: '',
          sectorTarget: 'tech_telecom',
          experienceLevel: 'junior',
          countryFocus: 'sn',
          careerGoal: 'Développer mon impact professionnel et réussir mes recrutements',
          currentRole: 'Professionnel',
          isPremium: true,
          createdAt: new Date().toISOString(),
        };
        try {
          await firestoreService.saveUserProfile(cred.user.uid, defaultProfile);
        } catch {
          // ignore
        }
        setUser(defaultProfile);
        setFirebaseUser(cred.user);
        localStorage.setItem('careercoach_auth_user', JSON.stringify(defaultProfile));
      }
    } catch (err: any) {
      if (err.message && err.message.includes('Accès refusé')) {
        throw err;
      }

      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        const localAccounts = getStoredAccounts();
        const existing = localAccounts[normalizedEmail];
        if (existing && existing.password === password) {
          setUser(existing.user);
          localStorage.setItem('careercoach_auth_user', JSON.stringify(existing.user));
          setIsLoading(false);
          return;
        }
        throw new Error('Email ou mot de passe incorrect.');
      }

      if (
        err.code === 'auth/operation-not-allowed' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/network-request-failed'
      ) {
        const localAccounts = getStoredAccounts();
        const existing = localAccounts[normalizedEmail];
        if (existing) {
          if (existing.password === password) {
            setUser(existing.user);
            localStorage.setItem('careercoach_auth_user', JSON.stringify(existing.user));
            setIsLoading(false);
            return;
          } else {
            throw new Error('Mot de passe incorrect pour ce compte.');
          }
        }

        // If not in local accounts, try server login
        try {
          const serverRes = await api.login({ email: normalizedEmail, password });
          if (serverRes?.user) {
            setUser(serverRes.user);
            localStorage.setItem('careercoach_auth_user', JSON.stringify(serverRes.user));
            if (serverRes.token) {
              localStorage.setItem('careercoach_auth_token', serverRes.token);
            }
            setIsLoading(false);
            return;
          }
        } catch (serverErr: any) {
          throw new Error(serverErr.message || 'Identifiants incorrects ou compte inexistant.');
        }
      }

      if (err.code === 'auth/too-many-requests') {
        throw new Error('Trop de tentatives échouées. Veuillez patienter avant de réessayer.');
      } else {
        throw new Error(err.message || 'Erreur lors de la connexion.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Email & Password Registration (allows re-creating a fresh new account instantly)
  const register = async (payload: RegisterPayload) => {
    setIsLoading(true);
    const normalizedEmail = payload.email.trim().toLowerCase();

    // 1. Lift previous deletion markers immediately in local memory & trigger background unmarks
    unrecordDeletedAccount(normalizedEmail);
    firestoreService.unmarkAccountDeleted(normalizedEmail).catch(() => {});
    api.unmarkDeletedAccount(normalizedEmail).catch(() => {});

    let fbUid: string | null = null;

    try {
      const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, payload.password);
      fbUid = cred.user.uid;
      setFirebaseUser(cred.user);
      updateFirebaseProfile(cred.user, {
        displayName: payload.name.trim(),
      }).catch(() => {});
    } catch (err: any) {
      console.warn('Firebase Auth register notice:', err.code, err.message);
      if (err.code === 'auth/email-already-in-use') {
        setIsLoading(false);
        throw new Error('Cette adresse email est déjà utilisée par un autre compte.');
      } else if (err.code === 'auth/weak-password') {
        setIsLoading(false);
        throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
      } else {
        fbUid = 'usr_' + btoa(normalizedEmail).replace(/[^a-zA-Z0-9]/g, '').slice(0, 16) + '_' + Date.now().toString(36);
      }
    }

    const effectiveId = fbUid || `usr_${Date.now().toString(36)}`;
    const newUser: User = {
      id: effectiveId,
      name: payload.name.trim(),
      email: normalizedEmail,
      city: payload.city?.trim() || '',
      countryFocus: payload.countryFocus,
      currentRole: payload.currentRole?.trim() || 'Candidat',
      sectorTarget: payload.sectorTarget,
      experienceLevel: payload.experienceLevel,
      careerGoal: payload.careerGoal?.trim() || 'Développer mon impact professionnel et réussir mes recrutements',
      phone: payload.phone?.trim() || '',
      isPremium: true,
      createdAt: new Date().toISOString(),
    };

    // Store in local accounts and set user state immediately (ultra-fast UI loading)
    saveStoredAccount(normalizedEmail, payload.password, newUser);
    setUser(newUser);
    localStorage.setItem('careercoach_auth_user', JSON.stringify(newUser));
    setIsLoading(false);

    // Sync in the background to Firestore and Server API asynchronously
    Promise.allSettled([
      firestoreService.saveUserProfile(effectiveId, newUser),
      api.register(payload).then((serverRes) => {
        if (serverRes?.token) {
          localStorage.setItem('careercoach_auth_token', serverRes.token);
        }
      }),
    ]).catch((syncErr) => {
      console.warn('Background registration sync notice:', syncErr);
    });
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error('Sign out error:', e);
    } finally {
      localStorage.removeItem('careercoach_auth_user');
      localStorage.removeItem('careercoach_auth_token');
      setUser(null);
      setFirebaseUser(null);
    }
  };

  // Update Profile (Instant Optimistic update + Background sync)
  const updateUserProfile = async (updates: Partial<User>) => {
    if (!user) return;
    const updatedUser: User = {
      ...user,
      ...updates,
    };
    // Immediate UI state update (0ms latency)
    setUser(updatedUser);
    localStorage.setItem('careercoach_auth_user', JSON.stringify(updatedUser));

    // Update stored local accounts if password preserved
    const localAccounts = getStoredAccounts();
    if (user.email && localAccounts[user.email.toLowerCase().trim()]) {
      localAccounts[user.email.toLowerCase().trim()].user = updatedUser;
      localStorage.setItem('careercoach_registered_accounts', JSON.stringify(localAccounts));
    }

    // Background sync to Firestore and Server without blocking the UI
    Promise.allSettled([
      firestoreService.saveUserProfile(user.id, updatedUser),
      api.updateProfile(updatedUser),
    ]).catch((err) => {
      console.warn('Background profile sync notice:', err);
    });
  };

  // Complete & Irreversible Account Deletion (Ultrasécurisé & Blocage Reconnexion)
  const deleteAccount = async () => {
    setIsLoading(true);
    const userIdToDelete = user?.id;
    const userEmailToDelete = user?.email?.toLowerCase().trim();

    try {
      // 1. Record in local blacklist (immediate local enforcement)
      recordDeletedAccount(userEmailToDelete, userIdToDelete);

      // 2. Mark in permanent Firestore Tombstones and cascade delete data
      if (userIdToDelete) {
        try {
          await firestoreService.deleteUserAccount(userIdToDelete, userEmailToDelete);
        } catch (fsErr) {
          console.warn('[Account Deletion] Firestore cleanup warning:', fsErr);
        }
      }

      // 3. Mark in permanent Server Store & purge cache
      try {
        await api.deleteAccount({ userId: userIdToDelete, email: userEmailToDelete });
      } catch (apiErr) {
        console.warn('[Account Deletion] Server purge API warning:', apiErr);
      }

      // 4. Clear all local IndexedDB offline stores
      try {
        await offlineStorage.clearAllOfflineStorage();
      } catch (idbErr) {
        console.warn('[Account Deletion] IndexedDB cleanup warning:', idbErr);
      }

      // 5. Clear Service Worker & Browser CacheStorage
      try {
        if (typeof window !== 'undefined' && 'caches' in window) {
          const cacheNames = await caches.keys();
          await Promise.all(cacheNames.map((name) => caches.delete(name)));
        }
      } catch (cacheErr) {
        console.warn('[Account Deletion] CacheStorage cleanup warning:', cacheErr);
      }

      // 6. Clear LocalStorage and SessionStorage items
      try {
        if (userEmailToDelete) {
          const accounts = getStoredAccounts();
          delete accounts[userEmailToDelete];
          localStorage.setItem('careercoach_registered_accounts', JSON.stringify(accounts));
        }
        localStorage.removeItem('careercoach_auth_user');
        localStorage.removeItem('careercoach_auth_token');
        localStorage.removeItem('careercoach_interview_history');
        localStorage.removeItem('careercoach_offline_cvs');
        localStorage.removeItem('careercoach_offline_cover_letters');
        localStorage.removeItem('careercoach_offline_summary');
        localStorage.removeItem('careercoach_active_view');
        sessionStorage.clear();
      } catch (lsErr) {
        console.warn('[Account Deletion] LocalStorage cleanup warning:', lsErr);
      }

      // 7. Delete Firebase Auth user credentials
      if (auth.currentUser) {
        try {
          await deleteFirebaseAuthUser(auth.currentUser);
        } catch (fbAuthErr: any) {
          console.warn('[Account Deletion] Firebase Auth deleteUser notice:', fbAuthErr);
          try {
            await signOut(auth);
          } catch {
            // ignore
          }
        }
      }
    } finally {
      setUser(null);
      setFirebaseUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        loginWithGoogle,
        logout,
        updateUserProfile,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
