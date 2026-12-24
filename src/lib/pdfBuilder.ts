import type { Profile, Report } from './types';

export async function buildReportPdf(profile: Profile, report: Report) {
  // Lazy-load jsPDF
  const { default: jsPDF } = await import('jspdf');
  
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let y = margin;
  
  // Helper: Add header to each page
  const addPageHeader = () => {
    doc.setFillColor(224, 122, 31); // saffron
    doc.rect(0, 0, pageWidth, 10, 'F');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text('Pratikruti', margin, 7);
    doc.setTextColor(46, 42, 36); // ink
  };
  
  // Helper: Add footer to each page
  const addPageFooter = (pageNum: number, totalPages: number) => {
    doc.setFontSize(8);
    doc.setTextColor(107, 66, 38); // earth
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.text('https://pratikruti.vercel.app', margin, pageHeight - 10);
    doc.setFontSize(7);
    doc.setTextColor(143, 167, 122); // sage
    doc.text('For self-reflection and development; not medical or astrological advice.', pageWidth - margin, pageHeight - 10, { align: 'right' });
  };
  
  // Helper: Check if we need a new page
  const checkPageBreak = (neededSpace: number) => {
    if (y + neededSpace > pageHeight - margin - 15) {
      doc.addPage();
      addPageHeader();
      y = margin + 15;
      return true;
    }
    return false;
  };
  
  // Helper: Add text with word wrap
  const addText = (text: string, fontSize: number, color: number[], isBold: boolean = false, maxWidth: number = contentWidth) => {
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, maxWidth);
    lines.forEach((line: string) => {
      checkPageBreak(fontSize * 0.4);
      doc.text(line, margin, y);
      y += fontSize * 0.4;
    });
  };
  
  // ===== COVER PAGE =====
  addPageHeader();
  
  // Logo placeholder (simplified circle)
  y = 60;
  doc.setFillColor(224, 122, 31);
  doc.circle(pageWidth / 2, y, 15, 'F');
  
  y = 90;
  doc.setFontSize(28);
  doc.setTextColor(122, 46, 31); // maroon
  doc.setFont('helvetica', 'bold');
  doc.text('Pratikruti Character Report', pageWidth / 2, y, { align: 'center' });
  
  y += 15;
  doc.setFontSize(14);
  doc.setTextColor(107, 66, 38);
  doc.setFont('helvetica', 'normal');
  doc.text(profile.person.name, pageWidth / 2, y, { align: 'center' });
  
  y += 8;
  doc.setFontSize(12);
  doc.text(`Age: ${profile.person.age}`, pageWidth / 2, y, { align: 'center' });
  
  y += 8;
  doc.setFontSize(10);
  doc.setTextColor(143, 167, 122);
  doc.text(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), pageWidth / 2, y, { align: 'center' });
  
  y += 20;
  doc.setFontSize(14);
  doc.setTextColor(224, 122, 31);
  doc.setFont('helvetica', 'bold');
  doc.text('Your Character Signature', pageWidth / 2, y, { align: 'center' });
  
  y += 10;
  doc.setFontSize(12);
  doc.setTextColor(46, 42, 36);
  doc.setFont('helvetica', 'normal');
  const signatureText = report.signature;
  doc.text(signatureText, pageWidth / 2, y, { align: 'center' });
  
  y += 15;
  doc.setFontSize(11);
  doc.setTextColor(107, 66, 38);
  const statementLines = doc.splitTextToSize(report.characterStatement, contentWidth - 20);
  statementLines.forEach((line: string) => {
    doc.text(line, pageWidth / 2, y, { align: 'center' });
    y += 5;
  });
  
  addPageFooter(1, 1);  // Placeholder, will update later
  
  // ===== SCORE SUMMARY PAGE =====
  doc.addPage();
  addPageHeader();
  y = margin + 15;
  
  addText('Score Summary', 18, [122, 46, 31], true);
  y += 5;
  
  // Guna scores
  addText('Guna (Motivation)', 14, [224, 122, 31], true);
  y += 2;
  profile.guna.scores.forEach(score => {
    checkPageBreak(10);
    doc.setFontSize(10);
    doc.setTextColor(46, 42, 36);
    doc.text(`${score.label}: ${score.percent}%`, margin + 5, y);
    
    // Simple bar
    doc.setFillColor(246, 235, 217);
    doc.rect(margin + 50, y - 3, contentWidth - 55, 4, 'F');
    doc.setFillColor(224, 122, 31);
    doc.rect(margin + 50, y - 3, (contentWidth - 55) * (score.percent / 100), 4, 'F');
    y += 7;
  });
  y += 5;
  
  // Dosha scores
  addText('Dosha (Style)', 14, [224, 122, 31], true);
  y += 2;
  profile.dosha.scores.forEach(score => {
    checkPageBreak(10);
    doc.setFontSize(10);
    doc.setTextColor(46, 42, 36);
    doc.text(`${score.label}: ${score.percent}%`, margin + 5, y);
    
    doc.setFillColor(246, 235, 217);
    doc.rect(margin + 50, y - 3, contentWidth - 55, 4, 'F');
    doc.setFillColor(91, 127, 58);
    doc.rect(margin + 50, y - 3, (contentWidth - 55) * (score.percent / 100), 4, 'F');
    y += 7;
  });
  y += 5;
  
  // Archetypes
  addText('Raashi Archetype', 14, [224, 122, 31], true);
  y += 2;
  addText(`${profile.raashi.archetype} (${profile.raashi.source})`, 10, [46, 42, 36]);
  y += 5;
  
  addText('Nakshatra Archetype', 14, [224, 122, 31], true);
  y += 2;
  addText(`${profile.nakshatra.archetype} (${profile.nakshatra.source})`, 10, [46, 42, 36]);
  y += 5;
  
  addText('Gotra Archetype', 14, [224, 122, 31], true);
  y += 2;
  addText(`${profile.gotra.archetype} (${profile.gotra.source})`, 10, [46, 42, 36]);
  y += 10;
  
  // ===== REPORT SECTIONS =====
  const sections = [
    { title: 'Character Essence', content: report.essence },
    { title: 'Character Profile', content: report.profile },
    { title: 'Core Strengths', content: report.coreStrengths.map((s, i) => `${i + 1}. ${s}`).join('\n') },
    { title: 'Potential Challenges', content: report.potentialChallenges.map((s, i) => `${i + 1}. ${s}`).join('\n') },
    { title: 'Natural Leadership Styles', content: report.leadershipStyles.map((s, i) => `${i + 1}. ${s}`).join('\n') },
    { title: 'Suitable Roles', content: report.suitableRoles.map((s, i) => `${i + 1}. ${s}`).join('\n') },
    { title: 'Development Summary', content: report.developmentSummary },
  ];
  
  sections.forEach(section => {
    checkPageBreak(20);
    addText(section.title, 14, [122, 46, 31], true);
    y += 2;
    addText(section.content, 10, [46, 42, 36]);
    y += 5;
  });
  
  // Growth Priorities
  checkPageBreak(30);
  addText('Top 5 Growth Priorities', 14, [122, 46, 31], true);
  y += 5;
  
  report.growthPriorities.forEach((priority, i) => {
    checkPageBreak(25);
    addText(`${i + 1}. ${priority.area}`, 11, [224, 122, 31], true);
    y += 2;
    addText(`Current: ${priority.current}`, 9, [46, 42, 36]);
    y += 1;
    addText(`Future: ${priority.future}`, 9, [46, 42, 36]);
    y += 1;
    addText('Actions:', 9, [46, 42, 36], true);
    priority.actions.forEach(action => {
      addText(`• ${action}`, 9, [46, 42, 36]);
    });
    y += 3;
  });
  
  // Growth Formula
  checkPageBreak(30);
  addText('Pratikruti Growth Formula', 14, [122, 46, 31], true);
  y += 5;
  
  addText('Continue Doing', 11, [91, 127, 58], true);
  y += 2;
  report.growthFormula.continueDoing.forEach(item => {
    addText(`• ${item}`, 9, [46, 42, 36]);
  });
  y += 3;
  
  addText('Reduce', 11, [224, 122, 31], true);
  y += 2;
  report.growthFormula.reduce.forEach(item => {
    addText(`• ${item}`, 9, [46, 42, 36]);
  });
  y += 3;
  
  addText('Develop', 11, [91, 127, 58], true);
  y += 2;
  report.growthFormula.develop.forEach(item => {
    addText(`• ${item}`, 9, [46, 42, 36]);
  });
  y += 5;
  
  // Personal Growth Statement
  checkPageBreak(15);
  addText('Personal Growth Statement', 14, [122, 46, 31], true);
  y += 2;
  addText(report.personalGrowthStatement, 10, [46, 42, 36]);
  
  // Update all page footers with correct total
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addPageFooter(i, totalPages);
  }
  
  return doc;
}

export function downloadPdf(doc: any, filename: string) {
  doc.save(filename);
}
