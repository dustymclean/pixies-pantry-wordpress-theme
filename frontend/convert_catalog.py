#!/usr/bin/env python3
import pandas as pd
import json
import os

# Paths
csv_path = '/Users/dusty/Desktop/Dyspensr_Master_Catalog_Priced.csv'
output_path = os.path.join(os.path.dirname(__file__), 'products.json')

# Read CSV
print("🔍 Reading CSV...")
df = pd.read_csv(csv_path)

# Filter active products and exclude wraps/display units
print("🎯 Filtering products...")
products = []
for _, row in df.iterrows():
    if row['Status'] != 'Active':
        continue
    if 'wrap' in str(row['Product Name']).lower() or 'display' in str(row['Product Name']).lower():
        continue
    
    products.append({
        "name": row['Product Name'],
        "price": float(row['Your Online Price']),
        "image": row['Image URL'],
        "sku": row['SKU'],
        "collection": row.get('Collection', 'Uncategorized'),
        "description": row.get('Meta Description', ''),
        "stock": int(row.get('Case Qty', 0))  # Assuming Case Qty = stock
    })

# Save to products.json
print(f"✅ Saving {len(products)} products to {output_path}")
with open(output_path, 'w') as f:
    json.dump(products, f, indent=2)

print("🚀 Done!")