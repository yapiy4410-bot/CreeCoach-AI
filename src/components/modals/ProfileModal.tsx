import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { CountryFocus } from '../../types';
import {
  X,
  User as UserIcon,
  Globe2,
  Check,
  MapPin,
  Mail,
  ShieldCheck,
  Trash2,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

export const ProfileModal: React.FC = () => {
  const { user, updateUserProfile, deleteAccount } = useAuth();
  const { isProfileModalOpen, setIsProfileModalOpen, setCurrentView, addToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [countryFocus, setCountryFocus] = useState<CountryFocus>('sn');
  const [isSaving, setIsSaving] = useState(false);

  // Deletion states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setCity(user.city || '');
      setCountryFocus(user.countryFocus || 'sn');
      setShowDeleteConfirm(false);
      setDeleteConfirmationInput('');
    }
  }, [user, isProfileModalOpen]);

  if (!isProfileModalOpen || !user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateUserProfile({
        name: name.trim(),
        email: email.trim(),
        city: city.trim(),
        countryFocus,
      });

      addToast({
        type: 'success',
        title: 'Profil mis à jour',
        message: 'Vos informations de profil ont été enregistrées avec succès.',
      });
      setIsProfileModalOpen(false);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de mettre à jour le profil.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmationInput.trim().toUpperCase() !== 'SUPPRIMER') {
      addToast({
        type: 'error',
        title: 'Confirmation requise',
        message: 'Veuillez taper SUPPRIMER pour confirmer la suppression définitive.',
      });
      return;
    }

    setIsDeleting(true);
    try {
      await deleteAccount();
      setIsProfileModalOpen(false);
      setCurrentView('dashboard');
      addToast({
        type: 'info',
        title: 'Compte & Données Totalement Supprimés',
        message: 'Votre compte, vos fichiers de CV, lettres de motivation, historiques et métadonnées ont été définitivement et irréversiblement effacés de toutes les bases de données.',
      });
    } catch (err: any) {
      console.error('Account deletion error:', err);
      addToast({
        type: 'error',
        title: 'Erreur',
        message: 'La suppression du compte a échoué. Veuillez réessayer.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-xl max-h-[90vh] rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-y-auto relative">
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Profil & Informations Utilisateur
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Sécurisé
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Gérez vos informations de compte et de localisation
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsProfileModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4 text-xs">
          {/* Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-indigo-500" />
                Nom et Prénom *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:border-indigo-500 outline-hidden"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-indigo-500" />
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:border-indigo-500 outline-hidden"
              />
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-indigo-500" />
                Pays / Marché Cible *
              </label>
              <select
                value={countryFocus}
                onChange={(e) => setCountryFocus(e.target.value as CountryFocus)}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:border-indigo-500 outline-hidden"
              >
                <option value="sn">Sénégal</option>
                <option value="cm">Cameroun</option>
                <option value="ci">Côte d'Ivoire</option>
                <option value="cd">RDC (Congo Kinshasa)</option>
                <option value="bj">Bénin</option>
                <option value="tg">Togo</option>
                <option value="ml">Mali</option>
                <option value="bf">Burkina Faso</option>
                <option value="ga">Gabon</option>
                <option value="gn">Guinée</option>
                <option value="ne">Niger</option>
                <option value="mg">Madagascar</option>
                <option value="ma">Maroc</option>
                <option value="fr">France / Diaspora</option>
                <option value="all">Panafricain & International</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                Ville de Résidence *
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ex: Dakar, Douala, Paris, Abidjan..."
                required
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:border-indigo-500 outline-hidden"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsProfileModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSaving || isDeleting}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{isSaving ? 'Enregistrement...' : 'Enregistrer les Modifications'}</span>
            </button>
          </div>
        </form>

        {/* Danger Zone: Complete Account Deletion */}
        <div className="p-5 sm:p-6 bg-rose-50/60 dark:bg-rose-950/20 border-t border-rose-200 dark:border-rose-900/40 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold text-xs">
                <AlertTriangle className="w-4 h-4" />
                <span>Zone Dangereuse : Suppression Totale du Compte</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Cette action est <strong>irréversible</strong>. Elle effacera définitivement votre profil, vos analyses de CV, lettres de motivation, simulations d'entretien et l'ensemble de vos données enregistrées.
              </p>
            </div>
            {!showDeleteConfirm && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shrink-0 transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Supprimer mon compte</span>
              </button>
            )}
          </div>

          {showDeleteConfirm && (
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 space-y-3 animate-in fade-in duration-200">
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                Pour confirmer la suppression définitive de votre compte (<strong>{user.email}</strong>), veuillez taper <span className="font-mono bg-rose-100 dark:bg-rose-950 px-1.5 py-0.5 rounded text-rose-800 dark:text-rose-200 font-bold">SUPPRIMER</span> ci-dessous :
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  placeholder="Tapez SUPPRIMER"
                  value={deleteConfirmationInput}
                  onChange={(e) => setDeleteConfirmationInput(e.target.value)}
                  className="flex-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-rose-300 dark:border-rose-800 text-slate-900 dark:text-white text-xs font-mono font-bold uppercase tracking-wider outline-hidden focus:border-rose-600"
                />
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={isDeleting || deleteConfirmationInput.trim().toUpperCase() !== 'SUPPRIMER'}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Suppression en cours...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Confirmer la suppression</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmationInput('');
                  }}
                  disabled={isDeleting}
                  className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold transition"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
