import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isAdminEnabled, verifyToken, extractBearerToken } from '../_lib/auth.js';
import { getDb, initDb } from '../_lib/db.js';

interface StatsResponse {
  range: string;
  kpis: {
    visits: number;
    visitsChange: number;
    testsStarted: number;
    testsStartedChange: number;
    testsCompleted: number;
    testsCompletedChange: number;
    completionRate: number;
    completionRateChange: number;
    pdfDownloads: number;
    pdfDownloadsChange: number;
    shares: number;
    sharesChange: number;
    reportsGenerated: number;
    reportsGeneratedChange: number;
    reportsFailed: number;
    reportsFailedChange: number;
    rateLimited: number;
    rateLimitedChange: number;
  };
  daily: Array<{ date: string; visits: number; starts: number; completions: number }>;
  weekly: Array<{ week: string; visits: number; starts: number; completions: number }>;
  monthly: Array<{ month: string; visits: number; starts: number; completions: number }>;
  funnel: { visits: number; starts: number; completions: number; pdfs: number };
  testTypeSplit: { quick: number; full: number };
  deviceSplit: { mobile: number; desktop: number; tablet: number };
  providerSplit: Array<{ provider: string; count: number; avgDuration: number }>;
  topGunas: Array<{ guna: string; count: number }>;
  topDoshas: Array<{ dosha: string; count: number }>;
  topNakshatras: Array<{ nakshatra: string; count: number }>;
  topRaashis: Array<{ raashi: string; count: number }>;
  topGotras: Array<{ gotra: string; count: number }>;
  hourlyReports: Array<{ hour: string; count: number }>;
  rateLimitedLast24h: number;
}

function getRangeInterval(range: string): { days: number; prevDays: number } {
  switch (range) {
    case '7d': return { days: 7, prevDays: 14 };
    case '30d': return { days: 30, prevDays: 60 };
    case '90d': return { days: 90, prevDays: 180 };
    default: return { days: 7, prevDays: 14 };
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  if (!isAdminEnabled()) {
    return res.status(503).json({ error: 'Admin disabled' });
  }
  
  const token = extractBearerToken(req.headers.authorization);
  if (!token || !verifyToken(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const db = getDb();
  if (!db) {
    return res.status(503).json({ error: 'Database not connected' });
  }

  try {
    await initDb();

    const range = (req.query.range as string) || '7d';
    const { days, prevDays } = getRangeInterval(range);

    const tz = 'Asia/Kolkata';

    // KPIs for current and previous period
    const currentStart = `NOW() AT TIME ZONE '${tz}' - INTERVAL '${days} days'`;
    const prevStart = `NOW() AT TIME ZONE '${tz}' - INTERVAL '${prevDays} days'`;
    const prevEnd = `NOW() AT TIME ZONE '${tz}' - INTERVAL '${days} days'`;

    const kpiQuery = `
      SELECT
        COUNT(*) FILTER (WHERE type = 'page_view' AND ts >= ${currentStart}) as visits,
        COUNT(*) FILTER (WHERE type = 'page_view' AND ts >= ${prevStart} AND ts < ${prevEnd}) as visits_prev,
        COUNT(*) FILTER (WHERE type = 'test_start' AND ts >= ${currentStart}) as starts,
        COUNT(*) FILTER (WHERE type = 'test_start' AND ts >= ${prevStart} AND ts < ${prevEnd}) as starts_prev,
        COUNT(*) FILTER (WHERE type = 'test_complete' AND ts >= ${currentStart}) as completions,
        COUNT(*) FILTER (WHERE type = 'test_complete' AND ts >= ${prevStart} AND ts < ${prevEnd}) as completions_prev,
        COUNT(*) FILTER (WHERE type = 'pdf_download' AND ts >= ${currentStart}) as pdfs,
        COUNT(*) FILTER (WHERE type = 'pdf_download' AND ts >= ${prevStart} AND ts < ${prevEnd}) as pdfs_prev,
        COUNT(*) FILTER (WHERE type = 'share_click' AND ts >= ${currentStart}) as shares,
        COUNT(*) FILTER (WHERE type = 'share_click' AND ts >= ${prevStart} AND ts < ${prevEnd}) as shares_prev,
        COUNT(*) FILTER (WHERE type = 'report_generated' AND ts >= ${currentStart}) as reports,
        COUNT(*) FILTER (WHERE type = 'report_generated' AND ts >= ${prevStart} AND ts < ${prevEnd}) as reports_prev,
        COUNT(*) FILTER (WHERE type = 'report_failed' AND ts >= ${currentStart}) as failures,
        COUNT(*) FILTER (WHERE type = 'report_failed' AND ts >= ${prevStart} AND ts < ${prevEnd}) as failures_prev,
        COUNT(*) FILTER (WHERE type = 'rate_limited' AND ts >= ${currentStart}) as limited,
        COUNT(*) FILTER (WHERE type = 'rate_limited' AND ts >= ${prevStart} AND ts < ${prevEnd}) as limited_prev
      FROM events
    `;

    const kpiResult = await db(kpiQuery);
    const kpi = kpiResult[0] || {};

    const visits = Number(kpi.visits || 0);
    const visitsPrev = Number(kpi.visits_prev || 0);
    const starts = Number(kpi.starts || 0);
    const startsPrev = Number(kpi.starts_prev || 0);
    const completions = Number(kpi.completions || 0);
    const completionsPrev = Number(kpi.completions_prev || 0);
    const pdfs = Number(kpi.pdfs || 0);
    const pdfsPrev = Number(kpi.pdfs_prev || 0);
    const shares = Number(kpi.shares || 0);
    const sharesPrev = Number(kpi.shares_prev || 0);
    const reports = Number(kpi.reports || 0);
    const reportsPrev = Number(kpi.reports_prev || 0);
    const failures = Number(kpi.failures || 0);
    const failuresPrev = Number(kpi.failures_prev || 0);
    const limited = Number(kpi.limited || 0);
    const limitedPrev = Number(kpi.limited_prev || 0);

    const completionRate = starts > 0 ? (completions / starts) * 100 : 0;
    const completionRatePrev = startsPrev > 0 ? (completionsPrev / startsPrev) * 100 : 0;

    // Daily data with zero-filling
    const dailyQuery = `
      WITH date_series AS (
        SELECT generate_series(
          date_trunc('day', ${currentStart}),
          date_trunc('day', NOW() AT TIME ZONE '${tz}'),
          '1 day'::interval
        ) AS date
      )
      SELECT
        to_char(ds.date, 'YYYY-MM-DD') as date,
        COALESCE(SUM(CASE WHEN e.type = 'page_view' THEN 1 ELSE 0 END), 0)::int as visits,
        COALESCE(SUM(CASE WHEN e.type = 'test_start' THEN 1 ELSE 0 END), 0)::int as starts,
        COALESCE(SUM(CASE WHEN e.type = 'test_complete' THEN 1 ELSE 0 END), 0)::int as completions
      FROM date_series ds
      LEFT JOIN events e ON date_trunc('day', e.ts AT TIME ZONE '${tz}') = ds.date
      GROUP BY ds.date
      ORDER BY ds.date
    `;

    const daily = await db(dailyQuery);

    // Weekly data
    const weeklyQuery = `
      WITH week_series AS (
        SELECT generate_series(
          date_trunc('week', ${currentStart}),
          date_trunc('week', NOW() AT TIME ZONE '${tz}'),
          '1 week'::interval
        ) AS week
      )
      SELECT
        to_char(ws.week, 'YYYY-MM-DD') as week,
        COALESCE(SUM(CASE WHEN e.type = 'page_view' THEN 1 ELSE 0 END), 0)::int as visits,
        COALESCE(SUM(CASE WHEN e.type = 'test_start' THEN 1 ELSE 0 END), 0)::int as starts,
        COALESCE(SUM(CASE WHEN e.type = 'test_complete' THEN 1 ELSE 0 END), 0)::int as completions
      FROM week_series ws
      LEFT JOIN events e ON date_trunc('week', e.ts AT TIME ZONE '${tz}') = ws.week
      GROUP BY ws.week
      ORDER BY ws.week
    `;

    const weekly = await db(weeklyQuery);

    // Monthly data
    const monthlyQuery = `
      WITH month_series AS (
        SELECT generate_series(
          date_trunc('month', ${currentStart}),
          date_trunc('month', NOW() AT TIME ZONE '${tz}'),
          '1 month'::interval
        ) AS month
      )
      SELECT
        to_char(ms.month, 'YYYY-MM') as month,
        COALESCE(SUM(CASE WHEN e.type = 'page_view' THEN 1 ELSE 0 END), 0)::int as visits,
        COALESCE(SUM(CASE WHEN e.type = 'test_start' THEN 1 ELSE 0 END), 0)::int as starts,
        COALESCE(SUM(CASE WHEN e.type = 'test_complete' THEN 1 ELSE 0 END), 0)::int as completions
      FROM month_series ms
      LEFT JOIN events e ON date_trunc('month', e.ts AT TIME ZONE '${tz}') = ms.month
      GROUP BY ms.month
      ORDER BY ms.month
    `;

    const monthly = await db(monthlyQuery);

    // Test type split
    const testTypeQuery = `
      SELECT test_type, COUNT(*)::int as count
      FROM events
      WHERE type = 'test_start' AND ts >= ${currentStart} AND test_type IS NOT NULL
      GROUP BY test_type
    `;
    const testTypeResult = await db(testTypeQuery);
    const testTypeSplit = {
      quick: Number(testTypeResult.find((r: any) => r.test_type === 'quick')?.count || 0),
      full: Number(testTypeResult.find((r: any) => r.test_type === 'full')?.count || 0),
    };

    // Device split
    const deviceQuery = `
      SELECT device, COUNT(*)::int as count
      FROM events
      WHERE type = 'page_view' AND ts >= ${currentStart} AND device IS NOT NULL
      GROUP BY device
    `;
    const deviceResult = await db(deviceQuery);
    const deviceSplit = {
      mobile: Number(deviceResult.find((r: any) => r.device === 'mobile')?.count || 0),
      desktop: Number(deviceResult.find((r: any) => r.device === 'desktop')?.count || 0),
      tablet: Number(deviceResult.find((r: any) => r.device === 'tablet')?.count || 0),
    };

    // Provider split with avg duration
    const providerQuery = `
      SELECT provider, COUNT(*)::int as count, AVG(duration_ms)::int as avg_duration
      FROM events
      WHERE type = 'report_generated' AND ts >= ${currentStart} AND provider IS NOT NULL
      GROUP BY provider
    `;
    const providerSplit = await db(providerQuery);

    // Top distributions (limit 10)
    const topGunas = await db(`
      SELECT guna, COUNT(*)::int as count
      FROM events
      WHERE type = 'test_complete' AND ts >= ${currentStart} AND guna IS NOT NULL
      GROUP BY guna
      ORDER BY count DESC
      LIMIT 10
    `);

    const topDoshas = await db(`
      SELECT dosha, COUNT(*)::int as count
      FROM events
      WHERE type = 'test_complete' AND ts >= ${currentStart} AND dosha IS NOT NULL
      GROUP BY dosha
      ORDER BY count DESC
      LIMIT 10
    `);

    const topNakshatras = await db(`
      SELECT nakshatra, COUNT(*)::int as count
      FROM events
      WHERE type = 'test_complete' AND ts >= ${currentStart} AND nakshatra IS NOT NULL
      GROUP BY nakshatra
      ORDER BY count DESC
      LIMIT 10
    `);

    const topRaashis = await db(`
      SELECT raashi, COUNT(*)::int as count
      FROM events
      WHERE type = 'test_complete' AND ts >= ${currentStart} AND raashi IS NOT NULL
      GROUP BY raashi
      ORDER BY count DESC
      LIMIT 10
    `);

    const topGotras = await db(`
      SELECT gotra, COUNT(*)::int as count
      FROM events
      WHERE type = 'test_complete' AND ts >= ${currentStart} AND gotra IS NOT NULL
      GROUP BY gotra
      ORDER BY count DESC
      LIMIT 10
    `);

    // Hourly reports for last 24h
    const hourlyQuery = `
      WITH hour_series AS (
        SELECT generate_series(
          date_trunc('hour', NOW() AT TIME ZONE '${tz}' - INTERVAL '23 hours'),
          date_trunc('hour', NOW() AT TIME ZONE '${tz}'),
          '1 hour'::interval
        ) AS hour
      )
      SELECT
        to_char(hs.hour, 'YYYY-MM-DD HH24:00') as hour,
        COALESCE(COUNT(e.id), 0)::int as count
      FROM hour_series hs
      LEFT JOIN events e ON date_trunc('hour', e.ts AT TIME ZONE '${tz}') = hs.hour AND e.type IN ('report_generated', 'report_failed')
      GROUP BY hs.hour
      ORDER BY hs.hour
    `;
    const hourlyReports = await db(hourlyQuery);

    // Rate limited in last 24h
    const rateLimitedLast24h = await db(`
      SELECT COUNT(*)::int as count
      FROM events
      WHERE type = 'rate_limited' AND ts >= NOW() - INTERVAL '24 hours'
    `);

    const response: StatsResponse = {
      range,
      kpis: {
        visits,
        visitsChange: visitsPrev > 0 ? ((visits - visitsPrev) / visitsPrev) * 100 : 0,
        testsStarted: starts,
        testsStartedChange: startsPrev > 0 ? ((starts - startsPrev) / startsPrev) * 100 : 0,
        testsCompleted: completions,
        testsCompletedChange: completionsPrev > 0 ? ((completions - completionsPrev) / completionsPrev) * 100 : 0,
        completionRate,
        completionRateChange: completionRatePrev > 0 ? completionRate - completionRatePrev : 0,
        pdfDownloads: pdfs,
        pdfDownloadsChange: pdfsPrev > 0 ? ((pdfs - pdfsPrev) / pdfsPrev) * 100 : 0,
        shares,
        sharesChange: sharesPrev > 0 ? ((shares - sharesPrev) / sharesPrev) * 100 : 0,
        reportsGenerated: reports,
        reportsGeneratedChange: reportsPrev > 0 ? ((reports - reportsPrev) / reportsPrev) * 100 : 0,
        reportsFailed: failures,
        reportsFailedChange: failuresPrev > 0 ? ((failures - failuresPrev) / failuresPrev) * 100 : 0,
        rateLimited: limited,
        rateLimitedChange: limitedPrev > 0 ? ((limited - limitedPrev) / limitedPrev) * 100 : 0,
      },
      daily,
      weekly,
      monthly,
      funnel: { visits, starts, completions, pdfs },
      testTypeSplit,
      deviceSplit,
      providerSplit,
      topGunas,
      topDoshas,
      topNakshatras,
      topRaashis,
      topGotras,
      hourlyReports,
      rateLimitedLast24h: Number(rateLimitedLast24h[0]?.count || 0),
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error('Stats error:', error);
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
}
