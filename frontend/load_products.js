const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

// Path to your CSV
const csvPath = path.join('/Users/dusty/Desktop/Dyspensr_Master_Catalog_Priced.csv');
const outputPath = path.join(__dirname, 'products.json');

// Read CSV and convert to JSON
const products = [];
fs.createReadStream(csvPath)
  .pipe(csv())
  .on('data', (row) => {
    if (row.Status === 'Active') {
      products.push({
        name: row['Product Name'],
        price: parseFloat(row['Your Online Price']),
        image: row['Image URL'],
        sku: row.SKU,
        collection: row.Collection || 'Uncategorized',
      });
    }
  })
  .on('end', () => {
    fs.writeFileSync(outputPath, JSON.stringify(products, null, 2));
    console.log(`✅ Saved ${products.length} products to ${outputPath}`);
  });