const axios = require('axios');
const { VIRUSTOTAL_API_KEY, ABUSEIPDB_API_KEY } = require('../config/env');

const enrichmentCache = new Map();
const CACHE_TTL_MS = 30 * 60 * 1000;

async function enrichIP(ip) {
  if (!ip) return null;

  const cached = enrichmentCache.get(ip);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const result = {
    indicator: ip,
    provider: 'Local/Mock',
    reputation: 'unknown',
    confidenceScore: 0,
    checkedAt: new Date().toISOString(),
  };

  if (ABUSEIPDB_API_KEY) {
    try {
      const response = await axios.get('https://api.abuseipdb.com/api/v2/check', {
        params: { ipAddress: ip, maxAgeInDays: 90 },
        headers: { Key: ABUSEIPDB_API_KEY, Accept: 'application/json' },
        timeout: 4000,
      });
      const data = response.data?.data;
      result.provider = 'AbuseIPDB';
      result.confidenceScore = data?.abuseConfidenceScore ?? 0;
      result.reputation = result.confidenceScore >= 50 ? 'malicious' : result.confidenceScore > 10 ? 'suspicious' : 'clean';
      result.countryCode = data?.countryCode;
    } catch (err) {
      result.provider = 'AbuseIPDB (error fallback)';
      result.error = 'Quota or network error';
    }
  } else if (ip.startsWith('185.220.') || ip.startsWith('45.155.') || ip === '198.51.100.42') {
    result.provider = 'CSTAS-Simulated-TI';
    result.reputation = 'malicious';
    result.confidenceScore = 88;
  }

  enrichmentCache.set(ip, { data: result, cachedAt: Date.now() });
  return result;
}

async function enrichHash(hash) {
  if (!hash || !VIRUSTOTAL_API_KEY) {
    return {
      indicator: hash,
      provider: 'Local/Mock',
      reputation: hash === 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' ? 'clean' : 'suspicious',
      checkedAt: new Date().toISOString(),
    };
  }

  try {
    const response = await axios.get(`https://www.virustotal.com/api/v3/files/${hash}`, {
      headers: { 'x-apikey': VIRUSTOTAL_API_KEY },
      timeout: 4000,
    });
    const stats = response.data?.data?.attributes?.last_analysis_stats || {};
    return {
      indicator: hash,
      provider: 'VirusTotal',
      maliciousCount: stats.malicious || 0,
      reputation: (stats.malicious || 0) > 2 ? 'malicious' : 'clean',
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    return { indicator: hash, provider: 'VirusTotal (error fallback)', reputation: 'unknown' };
  }
}

module.exports = { enrichIP, enrichHash };
