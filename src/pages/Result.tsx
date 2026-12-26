import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Layout } from '../components/Layout';
import { Mandala } from '../components/Mandala';
import { Loader } from '../components/Loader';
import { ScoreBar } from '../components/ScoreBar';
import { SignatureChips } from '../components/SignatureChips';
import { ShareBar } from '../components/ShareBar';
import { ReportSection, BulletList } from '../components/ReportSection';
import { Profile, Report, SharedResult } from '../lib/types';
import { encodeResult, decodeResult } from '../lib/share';
import { clearProgress } from '../lib/storage';
import { buildReportPdf, downloadPdf } from '../lib/pdfBuilder';
import { track } from '../lib/track';
import Footer from '../components/Footer';

export function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [shareHash, setShareHash] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  
  useEffect(() => {
    track({ type: 'page_view', path: '/result' });
  }, []);
  
  useEffect(() => {
    // Check if we have a shared result in the URL hash
    if (location.hash) {
      const shared = decodeResult(location.hash);
      if (shared) {
        setProfile(shared.profile);
        setReport(shared.report);
        setShareHash(location.hash.slice(1)); // Remove leading #
        return;
      }
    }
    
    // Otherwise, check if we have a fresh profile from quiz
    const state = location.state as { profile?: Profile };
    if (state?.profile) {
      setProfile(state.profile);
      analyzeProfile(state.profile);
    } else {
      // No data - redirect to home
      navigate('/');
    }
  }, [location, navigate]);
  
  const analyzeProfile = async (prof: Profile) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: prof }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }
      
      const data = await response.json();
      setReport(data.report);
      
      // Track test completion
      track({
        type: 'test_complete',
        testType: prof.path === 'short' ? 'quick' : 'full',
        guna: prof.guna.primary,
        dosha: prof.dosha.primary,
        nakshatra: prof.nakshatra.archetype,
        raashi: prof.raashi.archetype,
        gotra: prof.gotra.archetype,
      });
      
      // Create share link
      const shared: SharedResult = { profile: prof, report: data.report };
      const hash = encodeResult(shared);
      setShareHash(hash);
      
      // Clear saved progress
      clearProgress();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze profile');
    } finally {
      setLoading(false);
    }
  };
  
  const handleRetry = () => {
    if (profile) {
      analyzeProfile(profile);
    }
  };
  
  const handleRetake = () => {
    clearProgress();
    navigate('/');
  };
  
  const handleDownloadPdf = async () => {
    if (!profile || !report) return;
    
    setDownloadingPdf(true);
    try {
      const doc = await buildReportPdf(profile, report);
      const filename = `Pratikruti-Report-${profile.person.name.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
      downloadPdf(doc, filename);
      track({ type: 'pdf_download' });
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setDownloadingPdf(false);
    }
  };
  
  const handleSharePdf = async () => {
    if (!profile || !report) return;
    
    // Check if share is available
    if (typeof navigator === 'undefined' || !('share' in navigator)) {
      handleDownloadPdf();
      return;
    }
    
    setDownloadingPdf(true);
    try {
      const doc = await buildReportPdf(profile, report);
      const pdfBlob = doc.output('blob');
      const filename = `Pratikruti-Report-${profile.person.name.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
      
      const file = new File([pdfBlob], filename, { type: 'application/pdf' });
      
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'My Pratikruti Character Report',
          text: 'Check out my Pratikruti character assessment!',
        });
        track({ type: 'share_click' });
      } else {
        // Fallback to download
        downloadPdf(doc, filename);
      }
    } catch (err) {
      console.error('PDF share failed:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };
  
  if (loading) {
    return (
      <Layout maxWidth="5xl">
        <Loader />
      </Layout>
    );
  }
  
  if (error) {
    return (
      <Layout maxWidth="5xl">
        <div className="text-center py-16">
          <h2 className="text-3xl font-heading font-bold text-saffron mb-4">
            Something went wrong
          </h2>
          <p className="text-ink/70 mb-8">{error}</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-saffron text-white font-semibold rounded-lg hover:bg-saffron/90 transition-colors"
            >
              Retry
            </button>
            <Link
              to="/"
              className="px-6 py-3 bg-sage text-white font-semibold rounded-lg hover:bg-sage/90 transition-colors"
            >
              Go Home
            </Link>
          </div>
        </div>
      </Layout>
    );
  }
  
  if (!profile || !report) {
    return null;
  }
  
  return (
    <Layout maxWidth="5xl">
      {/* Hero Card */}
      <div className="relative bg-ivory rounded-2xl p-8 md:p-12 shadow-lg mb-8 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5">
          <Mandala className="w-full h-full text-saffron" />
        </div>
        
        <div className="relative z-10">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-saffron mb-2">
            {profile.person.name}
          </h1>
          
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-ink mb-3">Your Pratikruti Signature</h2>
            <SignatureChips signature={report.signature} />
          </div>
          
          <blockquote className="text-2xl md:text-3xl font-heading italic text-ink/80 leading-relaxed">
            "{report.characterStatement}"
          </blockquote>
        </div>
      </div>
      
      {/* Scores Grid */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Guna Scores */}
        <div className="bg-ivory rounded-2xl p-6 shadow-md">
          <h3 className="text-2xl font-heading font-bold text-saffron mb-4">3 Gunas</h3>
          {profile.guna.scores.map(s => (
            <ScoreBar
              key={s.id}
              label={s.label}
              percent={s.percent}
              isPrimary={s.archetype === profile.guna.primary}
            />
          ))}
          {profile.guna.tie && (
            <p className="text-xs text-ink/60 mt-2">* Blended profile detected</p>
          )}
        </div>
        
        {/* Dosha Scores */}
        <div className="bg-ivory rounded-2xl p-6 shadow-md">
          <h3 className="text-2xl font-heading font-bold text-saffron mb-4">3 Doshas</h3>
          {profile.dosha.scores.map(s => (
            <ScoreBar
              key={s.id}
              label={s.label}
              percent={s.percent}
              isPrimary={s.archetype === profile.dosha.primary}
            />
          ))}
          {profile.dosha.tie && (
            <p className="text-xs text-ink/60 mt-2">* Blended profile detected</p>
          )}
        </div>
      </div>
      
      {/* Archetypes */}
      <div className="bg-ivory rounded-2xl p-6 shadow-md mb-8">
        <h3 className="text-2xl font-heading font-bold text-saffron mb-4">Your Archetypes</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { label: 'Raashi', result: profile.raashi },
            { label: 'Nakshatra', result: profile.nakshatra },
            { label: 'Gotra', result: profile.gotra },
          ].map(({ label, result }) => (
            <div key={label}>
              <h4 className="font-semibold text-ink mb-2">{label}</h4>
              <div className="text-lg text-saffron font-semibold mb-1">
                {result.archetype}
              </div>
              <div className="text-xs text-ink/60 mb-2">
                {result.source === 'declared' ? (
                  <span className="px-2 py-0.5 bg-leaf/20 text-leaf rounded">Declared</span>
                ) : (
                  <span className="px-2 py-0.5 bg-sage/20 text-sage rounded">Assessed</span>
                )}
              </div>
              {result.top3 && (
                <div className="text-sm text-ink/70">
                  {result.top3.map((t, i) => (
                    <div key={i}>
                      {i + 1}. {t.archetype} ({t.percent}%)
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        
        {profile.indicators && profile.indicators.length > 0 && (
          <div className="mt-6 pt-6 border-t border-earth/20">
            <h4 className="font-semibold text-ink mb-2">Top Indicators</h4>
            <div className="flex flex-wrap gap-2">
              {profile.indicators.map((ind, i) => (
                <span key={i} className="px-3 py-1 bg-sandal rounded-lg text-sm">
                  {ind.label} ({ind.percent}%)
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Report Sections */}
      <div className="space-y-8 mb-8">
        <ReportSection title="Essence">
          <p className="text-ink leading-relaxed">{report.essence}</p>
        </ReportSection>
        
        <ReportSection title="Profile">
          <p className="text-ink leading-relaxed">{report.profile}</p>
        </ReportSection>
        
        <ReportSection title="Core Strengths">
          <BulletList items={report.coreStrengths} />
        </ReportSection>
        
        <ReportSection title="Potential Challenges">
          <BulletList items={report.potentialChallenges} />
        </ReportSection>
        
        <ReportSection title="Leadership Styles">
          <BulletList items={report.leadershipStyles} />
        </ReportSection>
        
        <ReportSection title="Suitable Roles">
          <BulletList items={report.suitableRoles} />
        </ReportSection>
        
        <ReportSection title="Development Summary">
          <p className="text-ink leading-relaxed">{report.developmentSummary}</p>
        </ReportSection>
        
        <ReportSection title="Top 5 Growth Priorities">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth/20">
                  <th className="text-left py-2 px-3 font-semibold text-ink">Area</th>
                  <th className="text-left py-2 px-3 font-semibold text-ink">Current</th>
                  <th className="text-left py-2 px-3 font-semibold text-ink">Future</th>
                  <th className="text-left py-2 px-3 font-semibold text-ink">Actions</th>
                </tr>
              </thead>
              <tbody>
                {report.growthPriorities.map((gp, i) => (
                  <tr key={i} className="border-b border-earth/10">
                    <td className="py-3 px-3 font-semibold text-saffron align-top">{gp.area}</td>
                    <td className="py-3 px-3 text-sm text-ink/80 align-top">{gp.current}</td>
                    <td className="py-3 px-3 text-sm text-ink/80 align-top">{gp.future}</td>
                    <td className="py-3 px-3 text-sm align-top">
                      <ul className="list-disc list-inside space-y-1">
                        {gp.actions.map((action, j) => (
                          <li key={j} className="text-ink/80">{action}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="md:hidden space-y-4">
            {report.growthPriorities.map((gp, i) => (
              <div key={i} className="p-4 bg-sandal rounded-lg">
                <h4 className="font-semibold text-saffron mb-2">{gp.area}</h4>
                <div className="mb-2">
                  <span className="text-xs font-semibold text-ink/60">Current:</span>
                  <p className="text-sm text-ink/80">{gp.current}</p>
                </div>
                <div className="mb-2">
                  <span className="text-xs font-semibold text-ink/60">Future:</span>
                  <p className="text-sm text-ink/80">{gp.future}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-ink/60">Actions:</span>
                  <ul className="list-disc list-inside space-y-1 mt-1">
                    {gp.actions.map((action, j) => (
                      <li key={j} className="text-sm text-ink/80">{action}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </ReportSection>
        
        <ReportSection title="Growth Formula">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold text-leaf mb-3">Continue Doing</h4>
              <ul className="space-y-2">
                {report.growthFormula.continueDoing.map((item, i) => (
                  <li key={i} className="text-sm text-ink/80 flex items-start">
                    <span className="text-leaf mr-2">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-saffron mb-3">Reduce</h4>
              <ul className="space-y-2">
                {report.growthFormula.reduce.map((item, i) => (
                  <li key={i} className="text-sm text-ink/80 flex items-start">
                    <span className="text-saffron mr-2">↓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sage mb-3">Develop</h4>
              <ul className="space-y-2">
                {report.growthFormula.develop.map((item, i) => (
                  <li key={i} className="text-sm text-ink/80 flex items-start">
                    <span className="text-sage mr-2">↑</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ReportSection>
        
        <ReportSection title="Personal Growth Statement">
          <p className="text-ink leading-relaxed">{report.personalGrowthStatement}</p>
        </ReportSection>
      </div>
      
      {/* Share Bar */}
      {shareHash && <ShareBar hash={shareHash} onDownloadPdf={handleDownloadPdf} />}
      
      {/* Download PDF */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-saffron/10 to-turmeric/10 rounded-2xl p-6 mb-8 text-center"
      >
        <h3 className="text-xl font-heading font-bold text-maroon mb-3">
          Download Your Report
        </h3>
        <p className="text-sm text-ink/70 mb-4">
          Save a professionally formatted PDF of your complete character report
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="px-6 py-3 bg-saffron text-white font-semibold rounded-lg hover:bg-saffron/90 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {downloadingPdf ? 'Generating PDF...' : '📄 Download PDF'}
          </button>
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              onClick={handleSharePdf}
              disabled={downloadingPdf}
              className="px-6 py-3 bg-sage text-white font-semibold rounded-lg hover:bg-sage/90 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              📤 Share PDF
            </button>
          )}
        </div>
      </motion.div>
      
      {/* Retake Button */}
      <div className="text-center mt-8 no-print mb-8">
        <button
          onClick={handleRetake}
          className="px-6 py-3 bg-sage text-white font-semibold rounded-lg hover:bg-sage/90 transition-colors"
        >
          Retake Assessment
        </button>
      </div>
      
      <Footer />
    </Layout>
  );
}
