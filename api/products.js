const {
  getProductBySlug,
  listProducts,
} = require('./_lib/admin-products');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  if (req.query?.merchant === 'xml') {
    const { merchantFeed } = require('./_lib/merchant');
    const fs = require('fs');
    const path = require('path');
    const built = path.join(process.cwd(), 'api/_lib/catalog.xml');
    const xml = fs.readFileSync(fs.existsSync(built) ? built : path.join(process.cwd(), 'google-merchant-feed.xml'), 'utf8');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    try {
      const products = await listProducts(false);
      return res.status(200).end(merchantFeed(xml, products));
    } catch (error) {
      console.error('Merchant catalog unavailable:', error.message);
      res.setHeader('X-Merchant-Catalog', 'static-only');
      return res.status(200).end(xml);
    }
  }

  try {
    const slug = String((req.query && req.query.slug) || '').trim();
    if (slug) {
      const product = await getProductBySlug(slug, false);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      return res.status(200).json({ product });
    }

    const products = await listProducts(false);
    return res.status(200).json({ products });
  } catch (error) {
    console.error('Public products error:', error.message);
    return res.status(503).json({ error: 'Product catalog is temporarily unavailable' });
  }
};
