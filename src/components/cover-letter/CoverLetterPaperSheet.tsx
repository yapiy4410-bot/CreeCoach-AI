import React, { useState } from 'react';
import { CoverLetter } from '../../types';
import {
  PenTool,
  CheckCircle2,
  Stamp,
  Award,
  Calendar,
  MapPin,
  Mail,
  Phone,
  Paperclip,
  Sparkles,
  Edit2,
  Check,
  RotateCcw
} from 'lucide-react';

interface CoverLetterPaperSheetProps {
  letter: CoverLetter;
  onUpdateLetter: (updated: CoverLetter) => void;
  onOpenSignatureModal: () => void;
}

export const CoverLetterPaperSheet: React.FC<CoverLetterPaperSheetProps> = ({
  letter,
  onUpdateLetter,
  onOpenSignatureModal,
}) => {
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [showFoldLines, setShowFoldLines] = useState<boolean>(false);

  const structured = letter.structured;
  const templateStyle = letter.templateStyle || 'executive_serif';
  const inkColor = letter.inkColor || 'deep_navy';
  const paperTexture = letter.paperTexture || 'ivory_parchment';
  const signatureType = letter.signatureType || 'calligraphy_1';
  const hasStamp = letter.hasOfficialStamp ?? true;

  // Typography font class selection
  const getFontFamilyClass = () => {
    switch (templateStyle) {
      case 'manuscript_handwritten':
        return 'font-handwriting text-base sm:text-lg leading-relaxed';
      case 'executive_serif':
        return 'font-serif-luxury text-sm sm:text-base leading-relaxed tracking-wide';
      case 'minimalist_clean':
        return 'font-serif-classic text-sm sm:text-base leading-relaxed';
      case 'corporate_modern':
      default:
        return 'font-sans text-xs sm:text-sm leading-relaxed';
    }
  };

  // Ink color styles
  const getInkColorClass = () => {
    switch (inkColor) {
      case 'royal_blue':
        return 'text-blue-800 dark:text-blue-200';
      case 'charcoal_black':
        return 'text-zinc-900 dark:text-zinc-100';
      case 'deep_navy':
      default:
        return 'text-slate-900 dark:text-slate-100';
    }
  };

  // Paper background style
  const getPaperBgStyle = () => {
    switch (paperTexture) {
      case 'pure_white':
        return 'bg-white shadow-xl border border-slate-200';
      case 'textured_linen':
        return 'bg-slate-50/95 shadow-xl border border-slate-300/80';
      case 'ivory_parchment':
      default:
        return 'bg-[#faf8f5] dark:bg-[#1a1c23] shadow-2xl border border-amber-900/10 dark:border-amber-500/10';
    }
  };

  // Calligraphy signature class
  const getCalligraphyClass = () => {
    switch (signatureType) {
      case 'calligraphy_2':
        return 'font-calligraphy-2 text-3xl sm:text-4xl';
      case 'calligraphy_3':
        return 'font-calligraphy-3 text-2xl sm:text-3xl';
      case 'calligraphy_1':
      default:
        return 'font-calligraphy-1 text-3xl sm:text-4xl';
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    if (!structured) return;

    const newStructured = { ...structured };
    if (field === 'subject') newStructured.subject = value;
    if (field === 'sectionHook') newStructured.sectionHook = value;
    if (field === 'sectionValue') newStructured.sectionValue = value;
    if (field === 'sectionSynergy') newStructured.sectionSynergy = value;
    if (field === 'sectionClosing') newStructured.sectionClosing = value;
    if (field === 'valediction') newStructured.valediction = value;
    if (field === 'salutation') newStructured.salutation = value;
    if (field === 'attachmentsNote') newStructured.attachmentsNote = value;

    // Update raw content string as well
    const updatedContent = `${newStructured.senderInfo.fullName}
${newStructured.senderInfo.location}
Email : ${newStructured.senderInfo.email} | Téléphone : ${newStructured.senderInfo.phone}

${newStructured.recipientInfo.recipientName}
${newStructured.recipientInfo.companyName}
${newStructured.recipientInfo.addressOrCity}

${newStructured.dateAndPlace}

Objet : ${newStructured.subject} — ${newStructured.referenceNumber}

${newStructured.salutation}

${newStructured.sectionHook}

${newStructured.sectionValue}

${newStructured.sectionSynergy}

${newStructured.sectionClosing}

${newStructured.valediction}

${newStructured.signOffName}`;

    onUpdateLetter({
      ...letter,
      structured: newStructured,
      content: updatedContent,
    });
  };

  const sender = structured?.senderInfo || {
    fullName: 'Konan Kouamé',
    professionalTitle: letter.jobTitle,
    email: 'candidat@pro.com',
    phone: '+225 07 00 00 00 00',
    location: letter.location,
    linkedInOrPortfolio: 'linkedin.com/in/candidat',
  };

  const recipient = structured?.recipientInfo || {
    recipientName: letter.recipientName || 'Direction des Ressources Humaines',
    recipientTitle: 'Direction du Recrutement',
    companyName: letter.companyName,
    department: 'Direction Générale',
    addressOrCity: letter.location,
  };

  const dateAndPlace = structured?.dateAndPlace || `À ${letter.location.split(',')[0].trim()}, le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  const refNumber = structured?.referenceNumber || `REF: REC-${new Date().getFullYear()}/${letter.jobTitle.slice(0, 3).toUpperCase()}-042`;

  return (
    <div className="relative w-full">
      {/* Visual Controls Bar on Top of Paper */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs no-print">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-600" />
            Studio d'Édition Feuille Réelle (A4)
          </span>
          <span className="hidden sm:inline-block text-[11px] text-slate-400">
            • Cliquez sur n'importe quel paragraphe pour le modifier
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateLetter({ ...letter, hasOfficialStamp: !hasStamp })}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition flex items-center gap-1.5 ${
              hasStamp
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Stamp className="w-3 h-3" />
            <span>Sceau RH {hasStamp ? 'Actif' : 'Masqué'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFoldLines(!showFoldLines)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition ${
              showFoldLines
                ? 'bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border-violet-300 dark:border-violet-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
            }`}
          >
            Repères de Pliage
          </button>
        </div>
      </div>

      {/* The Physical Paper Document (A4 Ratio Sheet) */}
      <div
        className={`print-page relative w-full max-w-4xl mx-auto rounded-xl p-4 sm:p-10 md:p-14 transition-all duration-300 ${getPaperBgStyle()} ${getFontFamilyClass()} ${getInkColorClass()}`}
        style={{
          minHeight: 'auto',
          boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05)',
        }}
      >
        {/* Paper Header Ribbon / Letterhead Border */}
        {templateStyle === 'executive_serif' && (
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-slate-800 via-amber-700/80 to-slate-800 rounded-t-xl" />
        )}
        {templateStyle === 'corporate_modern' && (
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 rounded-t-xl" />
        )}

        {/* Fold crease guides (Optional) */}
        {showFoldLines && (
          <>
            <div className="absolute top-[33%] left-0 right-0 border-b border-dashed border-slate-300 dark:border-slate-700 pointer-events-none opacity-40">
              <span className="absolute left-2 -top-3 text-[9px] text-slate-400 font-mono">Pli 1/3</span>
            </div>
            <div className="absolute top-[66%] left-0 right-0 border-b border-dashed border-slate-300 dark:border-slate-700 pointer-events-none opacity-40">
              <span className="absolute left-2 -top-3 text-[9px] text-slate-400 font-mono">Pli 2/3</span>
            </div>
          </>
        )}

        {/* Watermark Seal in the background */}
        {hasStamp && (
          <div className="absolute right-2 sm:right-8 top-24 sm:top-32 pointer-events-none opacity-60 sm:opacity-80 select-none rotate-[-8deg] transform transition scale-75 sm:scale-100">
            <div className="w-28 h-28 rounded-full border-3 border-dashed border-rose-600/70 dark:border-rose-400/60 p-1 flex items-center justify-center text-center">
              <div className="w-full h-full rounded-full border border-rose-600/80 dark:border-rose-400/80 flex flex-col items-center justify-center p-1 bg-rose-50/20 dark:bg-rose-950/20">
                <Stamp className="w-4 h-4 text-rose-600 dark:text-rose-400 mb-0.5" />
                <span className="text-[7.5px] font-black tracking-widest uppercase text-rose-700 dark:text-rose-300">
                  CANDIDATURE
                </span>
                <span className="text-[8.5px] font-bold text-rose-800 dark:text-rose-200">
                  CERTIFIÉE
                </span>
                <span className="text-[6.5px] font-mono text-rose-600 dark:text-rose-400">
                  CAREERCOACH IA
                </span>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 1: HEADER (EXPÉDITEUR & DESTINATAIRE) */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 pt-2 pb-6 border-b border-slate-200/70 dark:border-slate-800">
          {/* Sender block (Left) */}
          <div className="sm:col-span-7 space-y-1">
            <div className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">
              {sender.fullName}
            </div>
            <div className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 italic">
              {sender.professionalTitle}
            </div>
            <div className="pt-1.5 space-y-0.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                <span>{sender.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                <span>{sender.email}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                <span>{sender.phone}</span>
              </div>
            </div>
          </div>

          {/* Recipient block (Right indented) */}
          <div className="sm:col-span-5 sm:text-right space-y-1 self-end sm:pl-4">
            <div className="text-xs text-slate-400 font-medium">Destinataire :</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {recipient.recipientName}
            </div>
            <div className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
              {recipient.companyName}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {recipient.department}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {recipient.addressOrCity}
            </div>
          </div>
        </div>

        {/* SECTION 2: DATE & LIEU */}
        <div className="py-4 text-right">
          <span className="text-xs sm:text-sm italic text-slate-600 dark:text-slate-400">
            {dateAndPlace}
          </span>
        </div>

        {/* SECTION 3: OBJET ET RÉFÉRENCE */}
        <div className="my-3 p-3 sm:p-4 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Objet :
            </span>
            {editingSection === 'subject' ? (
              <input
                type="text"
                value={structured?.subject || `Candidature au poste de ${letter.jobTitle}`}
                onChange={(e) => handleFieldChange('subject', e.target.value)}
                onBlur={() => setEditingSection(null)}
                autoFocus
                className="p-1 rounded bg-white dark:bg-slate-900 border border-violet-500 text-xs sm:text-sm font-bold text-slate-900 dark:text-white outline-hidden w-full"
              />
            ) : (
              <span
                onClick={() => setEditingSection('subject')}
                className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white cursor-pointer hover:text-violet-600 transition"
                title="Cliquer pour modifier"
              >
                {structured?.subject || `Candidature au poste de ${letter.jobTitle}`}
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {refNumber}
          </span>
        </div>

        {/* SECTION 4: FORMULE D'APPEL (SALUTATION) */}
        <div className="pt-4 pb-2">
          <span className="font-bold text-slate-900 dark:text-white">
            {structured?.salutation || 'Madame, Monsieur,'}
          </span>
        </div>

        {/* SECTION 5: CORPS DE LA LETTRE (VOUS - MOI - NOUS - ACTION) */}
        <div className="space-y-4 pt-2 text-justify">
          {/* Paragraph 1: Accroche / L'Entreprise (Vous) */}
          <div
            className={`group relative p-2 -mx-2 rounded-xl transition ${
              editingSection === 'sectionHook'
                ? 'bg-violet-50/60 dark:bg-violet-950/40 ring-2 ring-violet-500/50'
                : 'hover:bg-amber-100/30 dark:hover:bg-slate-800/30 cursor-pointer'
            }`}
            onClick={() => setEditingSection('sectionHook')}
          >
            {editingSection === 'sectionHook' ? (
              <textarea
                value={structured?.sectionHook || ''}
                onChange={(e) => handleFieldChange('sectionHook', e.target.value)}
                onBlur={() => setEditingSection(null)}
                rows={4}
                autoFocus
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-violet-500 text-slate-900 dark:text-white outline-hidden resize-none"
              />
            ) : (
              <div>
                <p>{structured?.sectionHook || (letter.content.split('\n\n')[1] || letter.content)}</p>
                <span className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-[10px] text-violet-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded shadow-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition">
                  <Edit2 className="w-2.5 h-2.5" /> Modifier l'accroche
                </span>
              </div>
            )}
          </div>

          {/* Paragraph 2: Valeur Ajoutée & Chiffres Clés du CV (Moi) */}
          <div
            className={`group relative p-2 -mx-2 rounded-xl transition ${
              editingSection === 'sectionValue'
                ? 'bg-violet-50/60 dark:bg-violet-950/40 ring-2 ring-violet-500/50'
                : 'hover:bg-amber-100/30 dark:hover:bg-slate-800/30 cursor-pointer'
            }`}
            onClick={() => setEditingSection('sectionValue')}
          >
            {editingSection === 'sectionValue' ? (
              <textarea
                value={structured?.sectionValue || ''}
                onChange={(e) => handleFieldChange('sectionValue', e.target.value)}
                onBlur={() => setEditingSection(null)}
                rows={5}
                autoFocus
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-violet-500 text-slate-900 dark:text-white outline-hidden resize-none"
              />
            ) : (
              <div>
                <p className="whitespace-pre-line">{structured?.sectionValue || (letter.content.split('\n\n')[2] || '')}</p>
                <span className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-[10px] text-violet-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded shadow-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition">
                  <Edit2 className="w-2.5 h-2.5" /> Modifier les compétences
                </span>
              </div>
            )}
          </div>

          {/* Paragraph 3: Synergie & Projection (Nous) */}
          <div
            className={`group relative p-2 -mx-2 rounded-xl transition ${
              editingSection === 'sectionSynergy'
                ? 'bg-violet-50/60 dark:bg-violet-950/40 ring-2 ring-violet-500/50'
                : 'hover:bg-amber-100/30 dark:hover:bg-slate-800/30 cursor-pointer'
            }`}
            onClick={() => setEditingSection('sectionSynergy')}
          >
            {editingSection === 'sectionSynergy' ? (
              <textarea
                value={structured?.sectionSynergy || ''}
                onChange={(e) => handleFieldChange('sectionSynergy', e.target.value)}
                onBlur={() => setEditingSection(null)}
                rows={4}
                autoFocus
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-violet-500 text-slate-900 dark:text-white outline-hidden resize-none"
              />
            ) : (
              <div>
                <p>{structured?.sectionSynergy || (letter.content.split('\n\n')[3] || '')}</p>
                <span className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-[10px] text-violet-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded shadow-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition">
                  <Edit2 className="w-2.5 h-2.5" /> Modifier la synergie
                </span>
              </div>
            )}
          </div>

          {/* Paragraph 4: Proposition d'Entretien (Action) */}
          <div
            className={`group relative p-2 -mx-2 rounded-xl transition ${
              editingSection === 'sectionClosing'
                ? 'bg-violet-50/60 dark:bg-violet-950/40 ring-2 ring-violet-500/50'
                : 'hover:bg-amber-100/30 dark:hover:bg-slate-800/30 cursor-pointer'
            }`}
            onClick={() => setEditingSection('sectionClosing')}
          >
            {editingSection === 'sectionClosing' ? (
              <textarea
                value={structured?.sectionClosing || ''}
                onChange={(e) => handleFieldChange('sectionClosing', e.target.value)}
                onBlur={() => setEditingSection(null)}
                rows={3}
                autoFocus
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-violet-500 text-slate-900 dark:text-white outline-hidden resize-none"
              />
            ) : (
              <div>
                <p>{structured?.sectionClosing || (letter.content.split('\n\n')[4] || '')}</p>
                <span className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-[10px] text-violet-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded shadow-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition">
                  <Edit2 className="w-2.5 h-2.5" /> Modifier la conclusion
                </span>
              </div>
            )}
          </div>

          {/* SECTION 6: FORMULE DE POLITESSE (VALEDICTION) */}
          <div
            className={`group relative p-2 -mx-2 rounded-xl pt-2 transition ${
              editingSection === 'valediction'
                ? 'bg-violet-50/60 dark:bg-violet-950/40 ring-2 ring-violet-500/50'
                : 'hover:bg-amber-100/30 dark:hover:bg-slate-800/30 cursor-pointer'
            }`}
            onClick={() => setEditingSection('valediction')}
          >
            {editingSection === 'valediction' ? (
              <input
                type="text"
                value={structured?.valediction || ''}
                onChange={(e) => handleFieldChange('valediction', e.target.value)}
                onBlur={() => setEditingSection(null)}
                autoFocus
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-violet-500 text-slate-900 dark:text-white outline-hidden"
              />
            ) : (
              <div>
                <p className="font-medium">{structured?.valediction || 'Dans cette attente, je vous prie d\'agréer, Madame, Monsieur, l\'expression de ma considération la plus distinguée.'}</p>
                <span className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-[10px] text-violet-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded shadow-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition">
                  <Edit2 className="w-2.5 h-2.5" /> Modifier la formule
                </span>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 7: SIGNATURE MANUSCRITE AUTHENTIQUE */}
        <div className="pt-8 pb-4 flex flex-col items-end">
          <div className="w-64 text-left space-y-2 group relative">
            <div className="text-xs italic text-slate-500 dark:text-slate-400">
              Signature du candidat,
            </div>

            {/* Signature Area (Custom Canvas drawing or Maestro Calligraphy) */}
            <div
              onClick={onOpenSignatureModal}
              className="py-2 cursor-pointer rounded-xl border border-transparent hover:border-violet-300 dark:hover:border-violet-700 hover:bg-violet-50/30 dark:hover:bg-violet-950/20 p-2 transition relative"
              title="Cliquer pour changer ou dessiner votre signature"
            >
              {signatureType === 'custom_canvas' && letter.customSignatureDataUrl ? (
                <img
                  src={letter.customSignatureDataUrl}
                  alt="Signature Manuscrite"
                  className="h-14 object-contain"
                />
              ) : (
                <div className={`text-blue-900 dark:text-blue-300 ${getCalligraphyClass()}`}>
                  {sender.fullName}
                </div>
              )}

              <span className="absolute -top-1.5 right-1 opacity-0 group-hover:opacity-100 text-[9.5px] text-violet-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded shadow-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition">
                <PenTool className="w-2.5 h-2.5" /> Personnaliser
              </span>
            </div>

            <div className="text-sm font-bold text-slate-900 dark:text-white pt-1">
              {sender.fullName}
            </div>
          </div>
        </div>

        {/* SECTION 8: PIÈCES JOINTES & MENTIONS DE BAS DE PAGE */}
        <div className="pt-8 mt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 font-medium">
            <Paperclip className="w-3.5 h-3.5 text-slate-400" />
            <span>{structured?.attachmentsNote || 'Pièces jointes : Curriculum Vitae actualisé & Références'}</span>
          </div>

          <div className="text-[10px] text-slate-400 font-mono">
            Certifié conforme • Standard Élysée / OHADA / ATS
          </div>
        </div>
      </div>
    </div>
  );
};
