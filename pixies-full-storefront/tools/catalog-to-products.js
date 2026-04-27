// Minimal CSV-to-product scaffold. Replace parser as needed for your catalog columns.
// Run: node tools/catalog-to-products.js ./catalog.csv
import fs from 'fs';
const file = process.argv[2];
if (!file) throw new Error('Usage: node catalog-to-products.js ./catalog.csv');
const raw = fs.readFileSync(file, 'utf8');
const [head, ...rows] = raw.trim().split(/\r?\n/);
const cols = head.split(',').map(x => x.trim());
const out = rows.map(row => {
  const vals = row.split(',');
  const obj = Object.fromEntries(cols.map((c,i)=>[c, vals[i] || '']));
  return {
    sku: obj.sku || obj.SKU,
    name: obj.product_name || obj.name || obj.Name,
    price: Number(obj.retail_price || obj.price || 0),
    registry_cluster: obj.registry_cluster || 'Needs Classification',
    system_role: obj.system_role || 'Needs Role',
    compatibility_group: obj.compatibility_group || 'Universal',
    publish_status: obj.publish_status || 'Needs Review'
  };
});
fs.writeFileSync('products.normalized.json', JSON.stringify(out, null, 2));
console.log(`Wrote ${out.length} products to products.normalized.json`);
