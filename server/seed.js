const bcrypt = require('bcryptjs');
const { validateEnv } = require('./config/env');
const connectDB = require('./config/db');
const User = require('./models/User');
const Asset = require('./models/Asset');
const Vulnerability = require('./models/Vulnerability');

validateEnv();

async function seed() {
  await connectDB();

  const adminEmail = 'admin@cstas.local';
  const analystEmail = 'analyst@cstas.local';

  if (!(await User.findOne({ email: adminEmail }))) {
    await User.create({
      name: 'Security Admin',
      email: adminEmail,
      passwordHash: await bcrypt.hash('Admin@1234', 12),
      role: 'administrator',
    });
    console.log('Created admin: admin@cstas.local / Admin@1234');
  }

  if (!(await User.findOne({ email: analystEmail }))) {
    await User.create({
      name: 'SOC Analyst',
      email: analystEmail,
      passwordHash: await bcrypt.hash('Analyst@1234', 12),
      role: 'analyst',
    });
    console.log('Created analyst: analyst@cstas.local / Analyst@1234');
  }

  const defaultAssets = [
    { name: 'auth-gateway-01', assetType: 'server', criticality: 90, exposure: 80, owner: 'IAM Team' },
    { name: 'web-portal-01', assetType: 'application', criticality: 85, exposure: 90, owner: 'Web Team' },
    { name: 'db-primary-01', assetType: 'database', criticality: 95, exposure: 20, owner: 'Data Team' },
  ];

  for (const asset of defaultAssets) {
    await Asset.updateOne({ name: asset.name }, { $setOnInsert: asset }, { upsert: true });
  }

  if ((await Vulnerability.countDocuments()) === 0) {
    await Vulnerability.create([
      {
        assetName: 'web-portal-01',
        affectedService: 'nginx / TLS',
        title: 'Outdated TLS 1.1 Cipher Suite Enabled',
        severity: 'medium',
        scanner: 'OpenVAS',
        evidence: 'Nmap ssl-enum-ciphers detected TLSv1.1',
        status: 'open',
        remediationOwner: 'Web Team',
      },
      {
        assetName: 'auth-gateway-01',
        affectedService: 'OpenSSH 8.2',
        title: 'SSH Weak MAC Algorithms Supported',
        severity: 'low',
        scanner: 'Nmap',
        evidence: 'hmac-sha1 enabled on port 22',
        status: 'in_progress',
        remediationOwner: 'IAM Team',
      },
    ]);
  }

  console.log('Database seeding complete.');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
