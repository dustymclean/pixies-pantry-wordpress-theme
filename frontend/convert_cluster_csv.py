#!/usr/bin/env python3
import pandas as pd
import json
import os

# Paths
csv_path = '/Users/dusty/Desktop/Pixies_Pantry_Final/pixies_dyspensr_cluster_mapped_import.csv'
output_path = os.path.join(os.path.dirname(__file__), 'products.json')

# Read CSV
print("🔍 Reading CSV...")
df = pd.read_csv(csv_path)
print("📋 First 5 rows (Status column):")
print(df['Status'].head())
print("\n📋 Unique Status values:", df['Status'].unique())

# Filter and map products
print("🎯 Filtering products...")
products = []
for _, row in df.iterrows():
    if str(row['Status']) == 'Out of Stock':
        continue  # Skip draft/out-of-stock items
    
    products.append({
        "name": row['Woo Name'],
        "price": float(row['Retail Price']),
        "image": row['Image URL'],
        "sku": row['SKU'],
        "collection": row['Primary Cluster'],
        "tags": row['Woo Tags'].split(', ') if pd.notna(row['Woo Tags']) else [],
        "description": row['Mapping Reason'] if pd.notna(row['Mapping Reason']) else '',
    })

# Save to products.json
print(f"✅ Saving {len(products)} products to {output_path}")
with open(output_path, 'w') as f:
    json.dump(products, f, indent=2)

print("🚀 Done!")