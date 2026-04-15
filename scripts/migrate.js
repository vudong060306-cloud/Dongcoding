const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

function loadEnvLocal() {
  const envPath = path.join(__dirname, '../.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf-8');
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) return;
    const [key, ...rest] = trimmed.split('=');
    if (!(key in process.env)) {
      process.env[key] = rest.join('=');
    }
  });
}

loadEnvLocal();

async function migrate() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Vui lòng đặt biến môi trường MONGODB_URI');
    process.exit(1);
  }

  const client = new MongoClient(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  try {
    await client.connect();
    const db = client.db();
    const filePath = path.join(__dirname, '../db.json');
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);

    const collections = [
      'danh_muc',
      'san_pham',
      'chi_tiet_sp',
      'user',
      'don_hang',
      'chi_tiet_don_hang',
      'vouchers',
      'reviews',
    ];

    for (const name of collections) {
      if (Array.isArray(data[name]) && data[name].length > 0) {
        const col = db.collection(name);
        await col.deleteMany({});
        await col.insertMany(data[name]);
        console.log(`Inserted ${data[name].length} documents into ${name}`);
      }
    }

    console.log('✅ Migration completed');
  } catch (error) {
    console.error('Migration error:', error);
  } finally {
    await client.close();
  }
}

migrate();
