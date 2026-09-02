import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { CountryFocus, RegisterPayload } from '../../types';
import {
  ShieldCheck,
  Lock,
  Mail,
  User as UserIcon,
  MapPin,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Globe2,
  KeyRound,
  Zap,
  Home,
} from 'lucide-react';
import { WelcomeLandingView } from '../welcome/WelcomeLandingView';

export const AuthGate: React.FC = () => {
  const { login, register, loginWithGoogle, isLoading } = useAuth();
  const { addToast } = useApp();

  const [mode, setMode] = useState<'welcome' | 'register' | 'login'>('welcome');
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Form states for Registration (Simplified: Nom, Email, Mot de passe, Pays, Ville)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [countryFocus, setCountryFocus] = useState<CountryFocus>('sn');
  const [city, setCity] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(true);

  // Form states for Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 6) score += 25;
    if (pass.length >= 8) score += 25;
    if (/[0-9]/.test(pass)) score += 25;
    if (/[A-Z]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 25;
    return score;
  };

  const passwordStrength = getPasswordStrength(password);

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      addToast({
        type: 'success',
        title: 'Connexion Google réussie',
        message: 'Vous êtes maintenant connecté avec succès.',
      });
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la connexion Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !password || !city.trim()) {
      setError('Veuillez remplir tous les champs obligatoires (*) pour créer votre compte.');
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe de sécurité doit contenir au moins 6 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    if (!acceptTerms) {
      setError('Veuillez accepter les conditions d’utilisation pour continuer.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: RegisterPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        city: city.trim(),
        countryFocus,
        currentRole: 'Professionnel / Candidat',
        sectorTarget: 'autre',
        experienceLevel: 'junior',
        careerGoal: '',
        phone: '',
      };

      await register(payload);
      addToast({
        type: 'success',
        title: 'Inscription réussie',
        message: `Bienvenue ${payload.name} ! Votre compte est prêt.`,
      });
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'enregistrement du compte.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!loginEmail.trim() || !loginPassword) {
      setError('Veuillez saisir votre adresse email et votre mot de passe.');
      return;
    }

    setSubmitting(true);
    try {
      await login({
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
      });
      addToast({
        type: 'success',
        title: 'Connexion réussie',
        message: 'Bienvenue sur votre espace CareerCoach IA.',
      });
    } catch (err: any) {
      setError(err.message || 'Identifiants incorrects ou utilisateur introuvable.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillQuickDemoProfile = () => {
    setName('Fatou Traoré');
    setEmail('fatou.traore@pro-afrique.com');
    setPassword('Securite2026!');
    setConfirmPassword('Securite2026!');
    setCountryFocus('sn');
    setCity('Dakar');
    setError(null);
  };

  if (mode === 'welcome') {
    return (
      <div className="min-h-screen bg-linear-to-b from-slate-50 via-indigo-50/30 to-white text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white relative overflow-x-hidden">
        {/* Luminous Ambient Light Accents & Floating Glowing Orbs */}
        <div className="fixed top-[-5%] left-1/4 w-[32rem] h-[32rem] bg-linear-to-br from-indigo-400/20 via-sky-300/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10 animate-float-slow" />
        <div className="fixed top-1/3 -right-20 w-[35rem] h-[35rem] bg-linear-to-bl from-violet-400/20 via-fuchsia-300/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10 animate-float-reverse" />
        <div className="fixed bottom-10 left-10 w-[28rem] h-[28rem] bg-linear-to-tr from-amber-300/15 via-rose-300/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Welcome Top Navigation Header (Bright & Frosted Glass) */}
        <header className="sticky top-0 z-40 w-full h-16 bg-white/85 backdrop-blur-xl border-b border-indigo-100/90 px-4 sm:px-6 flex items-center justify-between shadow-xs transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 ring-4 ring-indigo-500/10 hover:scale-105 transition-transform duration-300 cursor-pointer">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 font-display">
                CareerCoach <span className="bg-linear-to-r from-indigo-600 via-violet-600 to-indigo-700 bg-clip-text text-transparent">IA</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50/90 text-indigo-700 border border-indigo-200/90 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Afrique Francophone</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className="px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/80 transition-all flex items-center gap-1.5 cursor-pointer border border-transparent hover:border-indigo-200"
            >
              <Lock className="w-3.5 h-3.5 text-indigo-600" />
              <span>Se Connecter</span>
            </button>

            <button
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className="px-4 sm:px-5 py-2 rounded-xl bg-linear-to-r from-indigo-600 via-indigo-700 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/25 hover:shadow-indigo-600/35 transition-all flex items-center gap-1.5 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Créer un Compte</span>
            </button>
          </div>
        </header>

        {/* Main Explanatory Welcome Landing Component */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 max-w-6xl w-full mx-auto">
          <WelcomeLandingView
            onStartRegistration={() => {
              setMode('register');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartLogin={() => {
              setMode('login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 via-indigo-50/30 to-white text-slate-900 flex flex-col items-center justify-center p-4 sm:p-6 font-sans relative overflow-x-hidden selection:bg-indigo-500 selection:text-white">
      {/* Background Ambience */}
      <div className="fixed top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-linear-to-br from-indigo-400/20 to-sky-300/10 rounded-full blur-3xl pointer-events-none -z-10 animate-float-slow" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[38rem] h-[38rem] bg-linear-to-tl from-violet-400/20 to-pink-300/10 rounded-full blur-3xl pointer-events-none -z-10 animate-float-reverse" />

      {/* Back to Home Button & Status Header */}
      <div className="w-full max-w-2xl mb-4 flex items-center justify-between z-10">
        <button
          type="button"
          onClick={() => {
            setMode('welcome');
            setError(null);
          }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-indigo-600 text-xs font-bold shadow-xs border border-slate-200 transition-all cursor-pointer"
        >
          <Home className="w-4 h-4 text-indigo-600" />
          <span>← Page d'Accueil & Guide Explicatif</span>
        </button>

        <span className="text-xs text-slate-500 font-semibold hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50/80 border border-indigo-100">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          Plateforme IA d'Accélération RH
        </span>
      </div>

      <div className="w-full max-w-2xl relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Espace Membre Sécurisé</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-display">
            CareerCoach <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">IA</span>
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm max-w-lg mx-auto">
            Accédez à votre espace coach et profitez de l'ensemble de vos outils d'accélération de carrière.
          </p>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl bg-white border border-indigo-100 shadow-2xl shadow-indigo-500/10 p-6 sm:p-8 space-y-6">
          {/* Google Sign-in Option */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || isLoading}
              className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold shadow-md shadow-slate-200/60 border border-slate-200 hover:border-slate-300 transition-all flex items-center justify-center gap-3 disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              {googleLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
                  <span>Connexion Google en cours...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continuer avec Google</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                ou avec email
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex rounded-2xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                mode === 'register'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Créer un Compte</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                mode === 'login'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Se Connecter</span>
            </button>
          </div>

          {/* Error Alert / Security Block Alert */}
          {error && (
            <div
              className={`p-4 rounded-2xl text-xs flex flex-col sm:flex-row items-start gap-3 animate-in fade-in duration-200 ${
                error.toLowerCase().includes('supprimé') || error.toLowerCase().includes('bloqué') || error.toLowerCase().includes('refusé')
                  ? 'bg-rose-50 border-2 border-rose-300 text-rose-900 shadow-sm'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}
            >
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <span className="font-bold block text-sm">
                  {error.toLowerCase().includes('supprimé') || error.toLowerCase().includes('bloqué')
                    ? 'Reconnexion Rejetée — Compte Supprimé'
                    : 'Notification'}
                </span>
                <p className="leading-relaxed font-medium">{error}</p>
                {(error.toLowerCase().includes('supprimé') || error.toLowerCase().includes('créer un nouveau compte')) && mode === 'login' && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (loginEmail.trim()) {
                          setEmail(loginEmail.trim());
                        }
                        setMode('register');
                        setError(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition cursor-pointer"
                    >
                      <UserIcon className="w-3.5 h-3.5" />
                      <span>Créer un nouveau compte {loginEmail ? `(${loginEmail})` : ''}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Form: Registration (Essential Info Only) */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  Informations de profil
                </span>
                <button
                  type="button"
                  onClick={fillQuickDemoProfile}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Zap className="w-3 h-3" />
                  Exemple rapide
                </button>
              </div>

              {/* Personal Identification */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-indigo-600" />
                    Nom et Prénom *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Votre Nom Complet"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-indigo-600" />
                    Email Professionnel / Personnel *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre.email@example.com"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden transition"
                  />
                </div>
              </div>

              {/* Password & Security */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                      Mot de Passe de Sécurité *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden transition"
                  />
                  {password && (
                    <div className="space-y-1 pt-0.5">
                      <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            passwordStrength <= 25
                              ? 'w-1/4 bg-rose-500'
                              : passwordStrength <= 50
                              ? 'w-2/4 bg-amber-500'
                              : passwordStrength <= 75
                              ? 'w-3/4 bg-indigo-500'
                              : 'w-full bg-emerald-500'
                          }`}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-medium">
                        Sécurité : {passwordStrength <= 50 ? 'Moyen' : passwordStrength <= 75 ? 'Bon' : 'Fort'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-indigo-600" />
                    Confirmer le Mot de Passe *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden transition"
                  />
                </div>
              </div>

              {/* Geographic Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Globe2 className="w-3.5 h-3.5 text-indigo-600" />
                    Pays de Résidence / Marché Cible *
                  </label>
                  <select
                    value={countryFocus}
                    onChange={(e) => setCountryFocus(e.target.value as CountryFocus)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-medium focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden transition"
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
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                    Ville de Résidence *
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: Dakar, Douala, Abidjan, Paris, Kinshasa..."
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden transition"
                  />
                </div>
              </div>

              {/* Consent and Security Check */}
              <div className="flex items-start gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="acceptTerms"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 rounded-md border-slate-300 bg-white text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="acceptTerms" className="text-[11px] text-slate-600 leading-tight cursor-pointer font-medium">
                  J'accepte les conditions d'utilisation et la politique de protection des données pour la sauvegarde sécurisée de mes analyses de CV, simulations d'entretiens et lettres de motivation.
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || isLoading}
                className="w-full py-3.5 rounded-2xl bg-linear-to-r from-indigo-600 via-indigo-700 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Création de votre compte en cours...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                    <span>Créer mon Compte & Accéder à CareerCoach IA</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Form: Login */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-600" />
                  Adresse Email
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nom@example.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden transition"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-indigo-600" />
                    Mot de Passe
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || isLoading}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Connexion sécurisée en cours...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Se Connecter</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-bold cursor-pointer"
                >
                  Vous n'avez pas encore de compte ? S'inscrire gratuitement
                </button>
              </div>
            </form>
          )}

          {/* Security Badges Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Accès Sécurisé & Chiffré
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              Protection des Données Personnelles
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
