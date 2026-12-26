import type { Profile, Report } from './types';

// Brand colors from design system
const COLORS = {
  maroon: [32, 61, 49] as [number, number, number],
  saffron: [166, 92, 54] as [number, number, number],
  turmeric: [197, 138, 82] as [number, number, number],
  sandal: [241, 238, 229] as [number, number, number],
  ink: [36, 56, 45] as [number, number, number],
  sage: [100, 125, 106] as [number, number, number],
  leaf: [49, 87, 70] as [number, number, number],
};

// Load logo as data URL
async function loadLogoDataUrl(): Promise<string> {
  try {
    const response = await fetch('/logo-mark.png');
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.warn('Failed to load logo:', error);
    return '';
  }
}

// Sanitize text for PDF (replace unsupported characters)
function sanitizeText(text: string): string {
  return text
    .replace(/'/g, "'")
    .replace(/'/g, "'")
    .replace(/"/g, '"')
    .replace(/"/g, '"')
    .replace(/—/g, '-')
    .replace(/–/g, '-')
    .replace(/•/g, '*')
    .replace(/…/g, '...')
    .replace(/[^\x20-\x7E\n]/g, ''); // Remove other non-ASCII
}

export async function buildReportPdf(profile: Profile, report: Report) {
  // Lazy-load jsPDF
  const { default: jsPDF } = await import('jspdf');
  
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  
  // Set document properties
  doc.setProperties({
    title: `Pratikruti Character Report - ${profile.person.name}`,
    author: 'Pratikruti',
    subject: 'Character Assessment Report',
  });
  
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 18;
  const contentWidth = pageWidth - 2 * margin;
  let y = margin;
  
  // Load logo
  const logoDataUrl = await loadLogoDataUrl();
  
  // Helper: Add watermark to current page
  const addWatermark = () => {
    // Add faint logo watermark in center
    if (logoDataUrl) {
      const logoSize = 80;
      const gState = new (doc as any).GState({ opacity: 0.07 });
      doc.saveGraphicsState();
      doc.setGState(gState);
      doc.addImage(
        logoDataUrl,
        'PNG',
        (pageWidth - logoSize) / 2,
        (pageHeight - logoSize) / 2,
        logoSize,
        logoSize
      );
      doc.restoreGraphicsState();
    }
    
    // Add diagonal text watermark
    doc.saveGraphicsState();
    const gState = new (doc as any).GState({ opacity: 0.06 });
    doc.setGState(gState);
    doc.setFontSize(40);
    doc.setTextColor(...COLORS.sage);
    doc.setFont('helvetica', 'bold');
    
    // Rotate and place text
    doc.text(
      'pratikruti.vercel.app',
      pageWidth / 2,
      pageHeight / 2,
      { angle: 45, align: 'center' }
    );
    doc.restoreGraphicsState();
  };
  
  // Helper: Add header to non-cover pages
  const addPageHeader = (includeLogo: boolean = true) => {
    if (!includeLogo) return;
    
    // Small logo
    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'PNG', margin, margin - 2, 8, 8);
    }
    
    // Header text
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.maroon);
    doc.setFont('helvetica', 'bold');
    doc.text('Pratikruti Character Report', margin + 10, margin + 3);
    
    // Person name on right
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.sage);
    doc.text(sanitizeText(profile.person.name), pageWidth - margin, margin + 3, { align: 'right' });
    
    // Copper rule
    doc.setDrawColor(...COLORS.saffron);
    doc.setLineWidth(0.3);
    doc.line(margin, margin + 6, pageWidth - margin, margin + 6);
    
    y = margin + 12;
  };
  
  // Helper: Add footer to each page
  const addPageFooter = (pageNum: number, totalPages: number) => {
    // Clickable link
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.saffron);
    const linkText = 'https://pratikruti.vercel.app';
    doc.textWithLink(linkText, margin, pageHeight - 8, {
      url: 'https://pratikruti.vercel.app'
    });
    
    // Page number
    doc.setTextColor(...COLORS.ink);
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth / 2, pageHeight - 8, { align: 'center' });
    
    // Disclaimer
    doc.setFontSize(6);
    doc.setTextColor(...COLORS.sage);
    const disclaimer = 'For self-reflection and development; not medical or astrological advice.';
    doc.text(disclaimer, pageWidth - margin, pageHeight - 8, { align: 'right' });
  };
  
  // Helper: Check if we need a new page
  const checkPageBreak = (neededSpace: number) => {
    const footerSpace = 15;
    if (y + neededSpace > pageHeight - footerSpace) {
      doc.addPage();
      addWatermark();
      addPageHeader();
      return true;
    }
    return false;
  };
  
  // Helper: Add text with word wrap
  const addText = (
    text: string,
    fontSize: number,
    color: [number, number, number],
    isBold: boolean = false,
    maxWidth: number = contentWidth,
    align: 'left' | 'center' | 'right' = 'left'
  ) => {
    const cleanText = sanitizeText(text);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(cleanText, maxWidth);
    const lineHeight = fontSize * 0.4;
    
    lines.forEach((line: string) => {
      checkPageBreak(lineHeight);
      const xPos = align === 'center' ? pageWidth / 2 : align === 'right' ? pageWidth - margin : margin;
      doc.text(line, xPos, y, { align });
      y += lineHeight;
    });
  };
  
  // Helper: Add section heading
  const addSectionHeading = (title: string, number?: number) => {
    checkPageBreak(15);
    y += 3;
    doc.setFontSize(14);
    doc.setTextColor(...COLORS.maroon);
    doc.setFont('helvetica', 'bold');
    const headingText = number ? `${number}. ${sanitizeText(title)}` : sanitizeText(title);
    doc.text(headingText, margin, y);
    y += 7;
  };
  
  // ===== COVER PAGE =====
  addWatermark();
  
  // Logo
  y = 50;
  if (logoDataUrl) {
    const logoSize = 35;
    doc.addImage(logoDataUrl, 'PNG', (pageWidth - logoSize) / 2, y, logoSize, logoSize);
  }
  
  y = 95;
  doc.setFontSize(32);
  doc.setTextColor(...COLORS.maroon);
  doc.setFont('helvetica', 'bold');
  doc.text('Pratikruti', pageWidth / 2, y, { align: 'center' });
  
  y += 12;
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.saffron);
  doc.text('Character Report', pageWidth / 2, y, { align: 'center' });
  
  y += 20;
  doc.setFontSize(16);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'bold');
  doc.text(sanitizeText(profile.person.name), pageWidth / 2, y, { align: 'center' });
  
  y += 10;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.sage);
  doc.text(`Age: ${profile.person.age}`, pageWidth / 2, y, { align: 'center' });
  
  y += 7;
  doc.setFontSize(10);
  const dateStr = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  doc.text(dateStr, pageWidth / 2, y, { align: 'center' });
  
  // Signature chips
  y += 20;
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.saffron);
  doc.setFont('helvetica', 'bold');
  doc.text('Your Character Signature', pageWidth / 2, y, { align: 'center' });
  
  y += 8;
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'normal');
  
  // Parse signature (e.g., "Rajas-Pitta • Explorer • Sage • Innovator")
  const signatureParts = report.signature.split('*').map(s => s.trim());
  const signatureText = sanitizeText(signatureParts.join(' * '));
  const sigLines = doc.splitTextToSize(signatureText, contentWidth - 40);
  sigLines.forEach((line: string) => {
    doc.text(line, pageWidth / 2, y, { align: 'center' });
    y += 5;
  });
  
  // Character statement as pull quote
  y += 10;
  doc.setFontSize(13);
  doc.setTextColor(...COLORS.maroon);
  doc.setFont('helvetica', 'italic');
  const statementLines = doc.splitTextToSize(sanitizeText(report.characterStatement), contentWidth - 30);
  statementLines.forEach((line: string) => {
    doc.text(line, pageWidth / 2, y, { align: 'center' });
    y += 6;
  });
  
  addPageFooter(1, 1); // Placeholder
  
  // ===== SCORE SUMMARY PAGE =====
  doc.addPage();
  addWatermark();
  addPageHeader();
  
  addSectionHeading('Score Summary');
  
  // Guna scores
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.saffron);
  doc.setFont('helvetica', 'bold');
  doc.text('Guna (Motivation)', margin, y);
  y += 7;
  
  profile.guna.scores.forEach(score => {
    checkPageBreak(10);
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.ink);
    doc.setFont('helvetica', score.archetype === profile.guna.primary ? 'bold' : 'normal');
    doc.text(`${score.label}`, margin + 2, y);
    doc.text(`${score.percent}%`, margin + 35, y);
    
    // Bar background
    const barX = margin + 45;
    const barY = y - 3.5;
    const barWidth = contentWidth - 50;
    const barHeight = 5;
    
    doc.setFillColor(...COLORS.sandal);
    doc.roundedRect(barX, barY, barWidth, barHeight, 1, 1, 'F');
    
    // Bar fill
    doc.setFillColor(...COLORS.saffron);
    const fillWidth = barWidth * (score.percent / 100);
    if (fillWidth > 0) {
      doc.roundedRect(barX, barY, fillWidth, barHeight, 1, 1, 'F');
    }
    
    y += 8;
  });
  y += 5;
  
  // Dosha scores
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.saffron);
  doc.setFont('helvetica', 'bold');
  doc.text('Dosha (Style)', margin, y);
  y += 7;
  
  profile.dosha.scores.forEach(score => {
    checkPageBreak(10);
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.ink);
    doc.setFont('helvetica', score.archetype === profile.dosha.primary ? 'bold' : 'normal');
    doc.text(`${score.label}`, margin + 2, y);
    doc.text(`${score.percent}%`, margin + 35, y);
    
    const barX = margin + 45;
    const barY = y - 3.5;
    const barWidth = contentWidth - 50;
    const barHeight = 5;
    
    doc.setFillColor(...COLORS.sandal);
    doc.roundedRect(barX, barY, barWidth, barHeight, 1, 1, 'F');
    
    doc.setFillColor(...COLORS.leaf);
    const fillWidth = barWidth * (score.percent / 100);
    if (fillWidth > 0) {
      doc.roundedRect(barX, barY, fillWidth, barHeight, 1, 1, 'F');
    }
    
    y += 8;
  });
  y += 8;
  
  // Archetypes with top 3
  const archetypes = [
    { label: 'Raashi', result: profile.raashi },
    { label: 'Nakshatra', result: profile.nakshatra },
    { label: 'Gotra', result: profile.gotra },
  ];
  
  archetypes.forEach((arch) => {
    checkPageBreak(20);
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.saffron);
    doc.setFont('helvetica', 'bold');
    doc.text(`${arch.label} Archetype`, margin, y);
    y += 6;
    
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.ink);
    doc.setFont('helvetica', 'bold');
    doc.text(arch.result.archetype, margin + 2, y);
    
    // Source badge
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    const badge = arch.result.source === 'declared' ? 'Declared' : 'Assessed';
    const badgeColor = arch.result.source === 'declared' ? COLORS.leaf : COLORS.sage;
    doc.setTextColor(...badgeColor);
    doc.text(`[${badge}]`, margin + 2 + doc.getTextWidth(arch.result.archetype) + 2, y);
    y += 6;
    
    // Top 3 if assessed
    if (arch.result.top3 && arch.result.top3.length > 0) {
      doc.setFontSize(9);
      doc.setTextColor(...COLORS.sage);
      doc.setFont('helvetica', 'normal');
      arch.result.top3.slice(0, 3).forEach((t, i) => {
        const text = `${i + 1}. ${t.label || t.archetype} (${t.percent}%)`;
        doc.text(sanitizeText(text), margin + 4, y);
        y += 4.5;
      });
    }
    y += 4;
  });
  
  // ===== REPORT SECTIONS =====
  let sectionNumber = 1;
  
  const sections = [
    { title: 'Character Essence', content: report.essence, numbered: true },
    { title: 'Character Profile', content: report.profile, numbered: true },
    { 
      title: 'Core Strengths', 
      content: report.coreStrengths,
      numbered: true,
      isList: true 
    },
    { 
      title: 'Potential Challenges', 
      content: report.potentialChallenges,
      numbered: true,
      isList: true 
    },
    { 
      title: 'Natural Leadership Styles', 
      content: report.leadershipStyles,
      numbered: true,
      isList: true 
    },
    { 
      title: 'Suitable Roles', 
      content: report.suitableRoles,
      numbered: true,
      isList: true 
    },
    { 
      title: 'Development Summary', 
      content: report.developmentSummary,
      numbered: true 
    },
  ];
  
  sections.forEach(section => {
    checkPageBreak(25);
    if (section.numbered) {
      addSectionHeading(section.title, sectionNumber);
      sectionNumber++;
    } else {
      addSectionHeading(section.title);
    }
    
    if (section.isList && Array.isArray(section.content)) {
      section.content.forEach((item, i) => {
        const bulletText = `${i + 1}. ${item}`;
        addText(bulletText, 10, COLORS.ink, false, contentWidth - 4);
        y += 1;
      });
    } else if (typeof section.content === 'string') {
      addText(section.content, 10, COLORS.ink);
    }
    y += 3;
  });
  
  // ===== GROWTH PRIORITIES TABLE =====
  checkPageBreak(35);
  addSectionHeading('Top 5 Growth Priorities', sectionNumber);
  sectionNumber++;
  
  report.growthPriorities.forEach((priority, i) => {
    // Estimate space needed for this priority
    const actionsText = priority.actions.map(a => `* ${a}`).join('\n');
    const actionsLines = doc.splitTextToSize(sanitizeText(actionsText), contentWidth - 10);
    const neededSpace = 20 + actionsLines.length * 4;
    
    checkPageBreak(neededSpace);
    
    // Priority number and area
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.saffron);
    doc.setFont('helvetica', 'bold');
    doc.text(`${i + 1}. ${sanitizeText(priority.area)}`, margin, y);
    y += 6;
    
    // Current state
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.sage);
    doc.setFont('helvetica', 'bold');
    doc.text('Current:', margin + 3, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.ink);
    const currentLines = doc.splitTextToSize(sanitizeText(priority.current), contentWidth - 25);
    let xOffset = margin + 18;
    currentLines.forEach((line: string, idx: number) => {
      doc.text(line, idx === 0 ? xOffset : margin + 3, y);
      y += 4;
    });
    
    // Future state
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.sage);
    doc.setFont('helvetica', 'bold');
    doc.text('Future:', margin + 3, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.ink);
    const futureLines = doc.splitTextToSize(sanitizeText(priority.future), contentWidth - 25);
    futureLines.forEach((line: string, idx: number) => {
      doc.text(line, idx === 0 ? xOffset : margin + 3, y);
      y += 4;
    });
    
    // Actions
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.sage);
    doc.setFont('helvetica', 'bold');
    doc.text('Actions:', margin + 3, y);
    y += 4;
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.ink);
    priority.actions.forEach((action) => {
      const actionLines = doc.splitTextToSize(sanitizeText(`* ${action}`), contentWidth - 10);
      actionLines.forEach((line: string) => {
        doc.text(line, margin + 5, y);
        y += 4;
      });
    });
    
    y += 5;
  });
  
  // ===== GROWTH FORMULA (3 COLUMNS) =====
  checkPageBreak(40);
  addSectionHeading('Pratikruti Growth Formula', sectionNumber);
  sectionNumber++;
  
  const colWidth = (contentWidth - 10) / 3;
  const col1X = margin;
  const col2X = margin + colWidth + 5;
  const col3X = margin + 2 * colWidth + 10;
  const startY = y;
  
  // Continue Doing (Column 1)
  let y1 = startY;
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.leaf);
  doc.setFont('helvetica', 'bold');
  doc.text('Continue Doing', col1X, y1);
  y1 += 6;
  
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'normal');
  report.growthFormula.continueDoing.forEach((item) => {
    const lines = doc.splitTextToSize(sanitizeText(`* ${item}`), colWidth - 2);
    lines.forEach((line: string) => {
      doc.text(line, col1X + 1, y1);
      y1 += 4;
    });
    y1 += 1;
  });
  
  // Reduce (Column 2)
  let y2 = startY;
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.saffron);
  doc.setFont('helvetica', 'bold');
  doc.text('Reduce', col2X, y2);
  y2 += 6;
  
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'normal');
  report.growthFormula.reduce.forEach((item) => {
    const lines = doc.splitTextToSize(sanitizeText(`* ${item}`), colWidth - 2);
    lines.forEach((line: string) => {
      doc.text(line, col2X + 1, y2);
      y2 += 4;
    });
    y2 += 1;
  });
  
  // Develop (Column 3)
  let y3 = startY;
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.sage);
  doc.setFont('helvetica', 'bold');
  doc.text('Develop', col3X, y3);
  y3 += 6;
  
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'normal');
  report.growthFormula.develop.forEach((item) => {
    const lines = doc.splitTextToSize(sanitizeText(`* ${item}`), colWidth - 2);
    lines.forEach((line: string) => {
      doc.text(line, col3X + 1, y3);
      y3 += 4;
    });
    y3 += 1;
  });
  
  // Advance y to the tallest column
  y = Math.max(y1, y2, y3) + 5;
  
  // ===== PERSONAL GROWTH STATEMENT =====
  checkPageBreak(25);
  addSectionHeading('Personal Growth Statement', sectionNumber);
  addText(report.personalGrowthStatement, 10, COLORS.ink);
  y += 5;
  
  // ===== CALL TO ACTION PAGE =====
  doc.addPage();
  addWatermark();
  addPageHeader();
  
  y = pageHeight / 2 - 40;
  doc.setFontSize(20);
  doc.setTextColor(...COLORS.maroon);
  doc.setFont('helvetica', 'bold');
  doc.text('Take Your Own Assessment', pageWidth / 2, y, { align: 'center' });
  
  y += 15;
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'normal');
  doc.text('Discover your unique character profile and unlock', pageWidth / 2, y, { align: 'center' });
  y += 6;
  doc.text('insights for personal and professional growth.', pageWidth / 2, y, { align: 'center' });
  
  y += 15;
  doc.setFontSize(14);
  doc.setTextColor(...COLORS.saffron);
  doc.setFont('helvetica', 'bold');
  doc.textWithLink('pratikruti.vercel.app', pageWidth / 2, y, {
    url: 'https://pratikruti.vercel.app',
    align: 'center'
  });
  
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
