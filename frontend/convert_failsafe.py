#!/usr/bin/env python3
import pandas as pd
import json
import os

# Settings
CSV_PATH = '/Users/dusty/Desktop/Pixies_Pantry_Final/pixies_dyspensr_cluster_mapped_import.csv'
OUTPUT_PATH = os.path.join(os.path.dirname(__file__), 'products.json')

def convert():
    print("🔍 Reading CSV...")
    df = pd.read_csv(CSV_PATH)

    print(f"📋 Total rows found: {len(df)}")
    print(f"📋 Available columns: {df.columns.tolist()}")

    # --- THE AUDITOR'S DEBUG CHECK ---
    if 'Status' in df.columns:
        print(f"📊 Unique values in 'Status': {df['Status'].unique()}")
    else:
        print("⚠️ WARNING: No 'Status' column found. Filtering will fail.")

    print("🎯 Filtering products...")

    # RELAXED FILTERING:
    # Include all products unless explicitly 'Out of Stock'
    if 'Status' in df.columns:
        mask = df['Status'].fillna('Active') != 'Out of Stock'  # Treat NaN as 'Active'
    else:
        mask = [True] * len(df)  # No 'Status' column? Include all rows
    
    df_filtered = df[mask].copy()

    print(f"✅ Saving {len(df_filtered)} products to {OUTPUT_PATH}")

    # Convert to JSON
    products = []
    for _, row in df_filtered.iterrows():
        products.append({
            "name": row['Woo Name'],
            "price": float(row['Retail Price']),
            "image": row['Image URL'],
            "sku": row['SKU'],
            "collection": row['Primary Cluster'],
            "tags": row['Woo Tags'].split(', ') if pd.notna(row['Woo Tags']) else [],
            "description": row['Mapping Reason'] if pd.notna(row['Mapping Reason']) else '',
            "compatibility": row['Mapped Attribute: pa_compatibility'] if pd.notna(row['Mapped Attribute: pa_compatibility']) else 'Universal',
            "material": row.get('Material', 'Not Specified'),  # Add if column exists
            "stock": 'In Stock' if str(row['Status']) != 'Out of Stock' else 'Out of Stock',
            "seo_description": row.get('Meta Description', ''),
        })

    with open(OUTPUT_PATH, 'w') as f:
        json.dump(products, f, indent=2)

    print("🚀 Done!")

if __name__ == "__main__":
    convert()