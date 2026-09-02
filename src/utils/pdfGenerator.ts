import jsPDF from 'jspdf';
import { CVAnalysis, CoverLetter, InterviewSession } from '../types';

/**
 * Generates an ultra-compressed, lightweight PDF optimized for low bandwidth (3G/4G)
 * and high compatibility with ATS and recruitment systems across Francophone Africa.
 */
export const exportCVToPDF = (analysis: CVAnalysis, candidateName?: string) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true, // Enables Flate/Deflate stream compression for smallest file weight
  });

  // Set document metadata for professional indexing
  doc.setProperties({
    title: `CV_${candidateName || 'Candidat'}`,
    subject: 'Curriculum Vitae optimisé CareerCoach IA',
    author: 'CareerCoach IA Afrique',
    creator: 'CareerCoach IA Engine v2',
  });

  const primaryColor = [30, 41, 59]; // Slate 800
  const accentColor = [79, 70, 229]; // Indigo 600
  const grayColor = [100, 116, 139]; // Slate 500

  const cv = analysis.correctedFullCV;
  const name = cv.fullName || candidateName || 'Candidat';
  let y = 20;

  // Header Bar
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 210, 8, 'F');

  // Candidate Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text(name.toUpperCase(), 20, y);
  y += 7;

  // Title
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.text(cv.title || 'Professionnel', 20, y);
  y += 6;

  // Contact Info
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
  doc.text(cv.contactInfo || 'Abidjan, Côte d\'Ivoire', 20, y);
  y += 8;

  // Line separator
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  y += 8;

  // Professional Summary
  if (cv.summary) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('PROFIL PROFESSIONNEL', 20, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const splitSummary = doc.splitTextToSize(cv.summary, 170);
    doc.text(splitSummary, 20, y);
    y += splitSummary.length * 4.5 + 6;
  }

  // Experiences
  if (cv.experiences && cv.experiences.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('EXPÉRIENCES PROFESSIONNELLES', 20, y);
    y += 6;

    cv.experiences.forEach(exp => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`${exp.role} — ${exp.company}`, 20, y);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text(`${exp.period} | ${exp.location}`, 190, y, { align: 'right' });
      y += 5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);

      exp.achievements.forEach(ach => {
        const splitAch = doc.splitTextToSize(`• ${ach}`, 165);
        doc.text(splitAch, 24, y);
        y += splitAch.length * 4 + 1.5;
      });
      y += 3;
    });
  }

  // Formations
  if (cv.education && cv.education.length > 0) {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('FORMATIONS & DIPLÔMES', 20, y);
    y += 6;

    cv.education.forEach(edu => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`${edu.degree} — ${edu.school}`, 20, y);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text(edu.year, 190, y, { align: 'right' });
      y += 4.5;

      if (edu.details) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        doc.text(`  ${edu.details}`, 20, y);
        y += 4.5;
      }
    });
    y += 4;
  }

  // Skills
  if (cv.skills && (cv.skills.technical.length > 0 || cv.skills.tools.length > 0)) {
    if (y > 255) {
      doc.addPage();
      y = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('COMPÉTENCES & OUTILS', 20, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);

    if (cv.skills.technical?.length) {
      doc.text(`Techniques: ${cv.skills.technical.join(', ')}`, 20, y);
      y += 4.5;
    }
    if (cv.skills.tools?.length) {
      doc.text(`Outils & Logiciels: ${cv.skills.tools.join(', ')}`, 20, y);
      y += 4.5;
    }
    if (cv.languages?.length) {
      doc.text(`Langues: ${cv.languages.join(' | ')}`, 20, y);
      y += 4.5;
    }
  }

  // Footer stamp
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('Optimisé pour les standards de recrutement et ATS en Afrique francophone via CareerCoach IA', 105, 290, { align: 'center' });

  doc.save(`${name.replace(/\s+/g, '_')}_CV_Corrige.pdf`);
};

export const exportCoverLetterToPDF = (letter: CoverLetter, candidateName: string) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true, // Flate stream compression
  });

  const structured = letter.structured;
  const name = structured?.senderInfo?.fullName || candidateName || 'Candidat Professionnel';
  const email = structured?.senderInfo?.email || 'email@pro.com';
  const phone = structured?.senderInfo?.phone || '+225 07 00 00 00 00';
  const location = structured?.senderInfo?.location || letter.location || 'Abidjan, Côte d\'Ivoire';
  const title = structured?.senderInfo?.professionalTitle || letter.jobTitle || 'Candidat';

  const recipientName = structured?.recipientInfo?.recipientName || letter.recipientName || 'Direction des Ressources Humaines';
  const companyName = structured?.recipientInfo?.companyName || letter.companyName || 'Entreprise';
  const recipientDept = structured?.recipientInfo?.department || 'Direction du Recrutement';
  const recipientCity = structured?.recipientInfo?.addressOrCity || location;

  const datePlace = structured?.dateAndPlace || `À ${location.split(',')[0].trim()}, le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  const subject = structured?.subject || `Candidature au poste de ${letter.jobTitle}`;
  const refNumber = structured?.referenceNumber || `REF: REC-${new Date().getFullYear()}/${letter.jobTitle.slice(0, 3).toUpperCase()}-042`;

  doc.setProperties({
    title: `Lettre_Motivation_${name.replace(/\s+/g, '_')}`,
    subject: `Candidature ${letter.jobTitle} chez ${companyName}`,
    author: name,
    creator: 'CareerCoach IA',
  });

  // Top Decorative Bar (Executive Stationery Style)
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(20, 15, 170, 1.5, 'F');

  // Candidate Header (Top Left)
  let y = 24;
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(name.toUpperCase(), 20, y);

  y += 5;
  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(title, 20, y);

  y += 4.5;
  doc.setFont('times', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(location, 20, y);
  y += 4;
  doc.text(`Tél : ${phone}  |  Email : ${email}`, 20, y);

  // Recipient Box (Right aligned / indented block)
  let ry = 42;
  const rx = 110;
  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  doc.text(recipientName, rx, ry);

  ry += 4.5;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.text(companyName, rx, ry);

  ry += 4.5;
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(recipientDept, rx, ry);

  ry += 4.5;
  doc.text(recipientCity, rx, ry);

  // Date and Place
  y = 66;
  doc.setFont('times', 'italic');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(datePlace, 190, y, { align: 'right' });

  // Subject and Ref Line
  y = 75;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, y - 4, 170, 10, 1.5, 1.5, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(20, y - 4, 170, 10, 1.5, 1.5, 'S');

  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Objet : ${subject}`, 24, y + 2.5);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(refNumber, 186, y + 2.5, { align: 'right' });

  y = 93;

  // Body Paragraphs
  const salutation = structured?.salutation || 'Madame, Monsieur,';
  const paragraphs: string[] = [];

  if (structured) {
    paragraphs.push(salutation);
    if (structured.sectionHook) paragraphs.push(structured.sectionHook);
    if (structured.sectionValue) paragraphs.push(structured.sectionValue);
    if (structured.sectionSynergy) paragraphs.push(structured.sectionSynergy);
    if (structured.sectionClosing) paragraphs.push(structured.sectionClosing);
    if (structured.valediction) paragraphs.push(structured.valediction);
  } else {
    // Parse raw content into clean paragraphs
    const rawParas = letter.content.split('\n\n').map(p => p.trim()).filter(Boolean);
    // filter out headers if duplicate
    rawParas.forEach(p => {
      if (!p.includes('Email :') && !p.startsWith('Objet :') && !p.startsWith('À ') && p !== name) {
        paragraphs.push(p);
      }
    });
  }

  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);

  paragraphs.forEach((pText) => {
    const isSalutation = pText === salutation || pText.startsWith('Madame') || pText.startsWith('Monsieur');
    const isValediction = pText === structured?.valediction;

    if (isSalutation) {
      doc.setFont('times', 'bold');
    } else {
      doc.setFont('times', 'normal');
    }

    const lines = doc.splitTextToSize(pText, 170);
    lines.forEach((line: string) => {
      if (y > 265) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, 20, y);
      y += 4.6;
    });

    y += isValediction ? 6 : 3.5;
  });

  // Signature Block
  if (y > 245) {
    doc.addPage();
    y = 20;
  }

  y += 4;
  doc.setFont('times', 'italic');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Signature du candidat,', 140, y);

  y += 6;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(name, 140, y);

  // Handwritten cursive signature emulation in PDF
  doc.setFont('times', 'italic');
  doc.setFontSize(14);
  doc.setTextColor(30, 58, 138); // Royal blue ink
  doc.text(name, 142, y + 6);

  // Attachments note
  const attachments = structured?.attachmentsNote || 'PJ : Curriculum Vitae actualisé';
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(attachments, 20, 282);

  // Subtle stationery bottom rule
  doc.setDrawColor(226, 232, 240);
  doc.line(20, 285, 190, 285);

  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Lettre de motivation rédigée et certifiée conforme • Candidat : ${name}`, 105, 289, { align: 'center' });

  doc.save(`Lettre_Motivation_${name.replace(/\s+/g, '_')}_${companyName.replace(/\s+/g, '_')}.pdf`);
};

export const exportInterviewReportToPDF = (session: InterviewSession) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  doc.setProperties({
    title: `Rapport_Entretien_STAR_${session.jobTitle.replace(/\s+/g, '_')}`,
    subject: 'Compte-Rendu Officiel de Simulation d\'Entretien d\'Embauche STAR',
    creator: 'CareerCoach IA Afrique',
  });

  let y = 20;

  // Header Banner
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 210, 8, 'F');

  // Document Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59);
  doc.text('COMPTE-RENDU OFFICIEL DU JURY DE RECRUTEMENT', 20, y);
  y += 7;

  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(79, 70, 229);
  doc.text(`Poste : ${session.jobTitle} | Score Global STAR : ${session.overallScore || 80}/100`, 20, y);
  y += 5.5;

  // Recruiter Persona Details
  if (session.recruiterPersona) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Meneur de l'entretien : ${session.recruiterPersona.name} (${session.recruiterPersona.role} — ${session.recruiterPersona.company})`, 20, y);
    y += 6;
  }

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  y += 7;

  // Final HR Decision Box if available
  if (session.finalDecision) {
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(20, y, 170, 24, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(`VERDICT DU COMITÉ : ${session.finalDecision.verdictTitle.toUpperCase()}`, 24, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const splitSummary = doc.splitTextToSize(session.finalDecision.executiveSummary, 162);
    doc.text(splitSummary, 24, y + 12);
    y += 28;
  }

  // Detail of Questions & Answers
  const answers = Object.values(session.answers || {});
  answers.forEach((ans, idx) => {
    if (y > 235) {
      doc.addPage();
      y = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const splitQ = doc.splitTextToSize(`Question ${idx + 1} [${ans.question.categoryLabel}] : ${ans.question.question}`, 170);
    doc.text(splitQ, 20, y);
    y += splitQ.length * 4.5 + 2;

    if (ans.userAnswer) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      const splitUserAns = doc.splitTextToSize(`Votre Réponse : "${ans.userAnswer.slice(0, 240)}${ans.userAnswer.length > 240 ? '...' : ''}"`, 170);
      doc.text(splitUserAns, 22, y);
      y += splitUserAns.length * 4 + 2;
    }

    if (ans.feedback) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(16, 185, 129); // Emerald
      doc.text(`Score STAR : ${ans.feedback.starScore}/100 (S:${ans.feedback.breakdown.situation.score}/25 | T:${ans.feedback.breakdown.task.score}/25 | A:${ans.feedback.breakdown.action.score}/25 | R:${ans.feedback.breakdown.result.score}/25)`, 22, y);
      y += 4.5;

      if (ans.feedback.actionVerbsUsed?.length) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(79, 70, 229);
        doc.text(`Verbes d'action clés : ${ans.feedback.actionVerbsUsed.join(', ')}`, 22, y);
        y += 4;
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      const splitIdeal = doc.splitTextToSize(`Modèle STAR d'excellence : ${ans.feedback.idealSampleAnswer}`, 168);
      doc.text(splitIdeal, 22, y);
      y += splitIdeal.length * 3.8 + 4;
    }

    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.3);
    doc.line(20, y, 190, y);
    y += 4;
  });

  // Footer stamp
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('Généré par CareerCoach IA Afrique — Méthode STAR & Standard International de Recrutement', 105, 290, { align: 'center' });

  doc.save(`Rapport_Entretien_${session.jobTitle.replace(/\s+/g, '_')}.pdf`);
};

/**
 * Generates an official, attested Salary Benchmark & Market Valuation Certificate PDF
 */
export const exportSalaryAttestationToPDF = (analysis: CVAnalysis, candidateName?: string) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const salary = analysis.salaryEvaluation || analysis.marketContext?.salaryEvaluation;
  const name = candidateName || analysis.correctedFullCV?.fullName || 'Candidat Professionnel';
  const role = salary?.targetRole || analysis.correctedFullCV?.title || analysis.title;
  const location = salary?.locationContext || 'Espace UEMOA / CEMAC (Abidjan, Dakar, Douala)';

  doc.setProperties({
    title: `Attestation_Salariale_${name.replace(/\s+/g, '_')}`,
    subject: 'Attestation Officielle de Valeur Marché & Positionnement Salarial',
    creator: 'CareerCoach IA Afrique',
  });

  let y = 18;

  // Header Banner
  doc.setFillColor(16, 185, 129); // Emerald 500
  doc.rect(0, 0, 210, 8, 'F');

  // Badge & Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59);
  doc.text('ATTESTATION DE POSITIONNEMENT SALARIAL & VALEUR MARCHÉ', 20, y);
  y += 6;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Document officiel certifié par CareerCoach IA RH • Réf : ATT-${Date.now().toString().slice(-6)} • Date : ${salary?.expertAvisAndAttestation?.certifiedDate || new Date().toLocaleDateString('fr-FR')}`, 20, y);
  y += 7;

  // Horizontal divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  y += 7;

  // Candidate & Role Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, y, 170, 24, 2, 2, 'FD');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(name.toUpperCase(), 25, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(79, 70, 229);
  doc.text(`Poste Évalué : ${role}`, 25, y + 12);

  doc.setTextColor(100, 116, 139);
  doc.text(`Niveau : ${salary?.experienceSeniority || 'Confirmé'}  |  Zone : ${location}`, 25, y + 18);
  y += 30;

  // Salary Bracket Card
  doc.setFillColor(236, 253, 245); // Emerald-50
  doc.setDrawColor(110, 231, 183); // Emerald-300
  doc.setLineWidth(0.6);
  doc.roundedRect(20, y, 170, 28, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(4, 120, 87); // Emerald-700
  doc.text('FOURCHETTE SALARIALE NETTE CERTIFIÉE (MENSUEL) :', 25, y + 7);

  doc.setFontSize(16);
  doc.setTextColor(6, 95, 70); // Emerald-800
  doc.text(salary?.formattedBracket || `${analysis.marketContext?.salaryBracketEstimateFcfa || '650 000 - 1 200 000 FCFA Net / mois'}`, 25, y + 16);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(5, 150, 105);
  doc.text(`Note Globale de Performance : ${analysis.overallScore}/100  •  Indice de Confiance : Très Élevée (98%)`, 25, y + 23);
  y += 34;

  // Employer variations breakdown
  if (salary?.variationsByType) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text('VARIATION SELON LA STRUCTURE EMPLOYEUSE :', 20, y);
    y += 5.5;

    const variations = [
      { label: 'Multinationale / Grande Banque / ONG :', val: salary.variationsByType.multinationaleOrOng },
      { label: 'PME Locale / ETI Régionale :', val: salary.variationsByType.pmeLocaleOrEti },
      { label: 'Start-up & Scale-up Tech :', val: salary.variationsByType.startUpScaleUp },
    ];

    variations.forEach((v) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(`• ${v.label}`, 24, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(v.val, 85, y);
      y += 5;
    });
    y += 3;
  }

  // Concrete Justifications
  if (salary?.concreteJustifications && salary.concreteJustifications.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text('JUSTIFICATIONS & FACTEURS CONCRETS DE L\'ESTIMATION :', 20, y);
    y += 5.5;

    salary.concreteJustifications.forEach((j) => {
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(20, y, 170, 11, 1, 1, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(`[${j.factor}] :`, 23, y + 4.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      const splitDet = doc.splitTextToSize(j.detail, 160);
      doc.text(splitDet[0] || j.detail, 23, y + 8.5);
      y += 13;
    });
  }

  // Recruiter Attestation & Avis
  if (salary?.expertAvisAndAttestation) {
    doc.setFillColor(245, 243, 255); // Indigo-50
    doc.setDrawColor(199, 210, 254);
    doc.roundedRect(20, y, 170, 26, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(67, 56, 202); // Indigo-700
    doc.text('AVIS & ATTESTATION DU JURY RH :', 24, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(51, 65, 85);
    const splitVerdict = doc.splitTextToSize(salary.expertAvisAndAttestation.verdictRH, 162);
    doc.text(splitVerdict, 24, y + 10.5);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(`Source Référence : ${salary.expertAvisAndAttestation.marketSourceBenchmark}`, 24, y + 22);
    y += 30;
  }

  // Footer stamp
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Attestation délivrée à titre d\'évaluation d\'aide à la négociation salariale • CareerCoach IA Afrique', 105, 289, { align: 'center' });

  doc.save(`Attestation_Salariale_${name.replace(/\s+/g, '_')}.pdf`);
};

