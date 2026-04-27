#!/usr/bin/env python3
import csv
import os

# Paths
csv_path = "/Users/dusty/Desktop/Dyspensr_Master_Catalog_Priced.csv"
output_path = "/Users/dusty/Desktop/Pixies_Pantry_Final/frontend/brands.html"
template_path = "/Users/dusty/Desktop/Pixies_Pantry_Final/frontend/brands_template.html"

# Read the CSV
brands = {}
with open(csv_path, mode='r', encoding='utf-8') as file:
    reader = csv.DictReader(file)
    for row in reader:
        brand = row.get("Brand", "").strip()
        if not brand:
            continue
        if brand not in brands:
            brands[brand] = []
        
        product = {
            "name": row.get("Product Name", "").strip(),
            "price": row.get("Your Online Price", "").strip(),
            "image_url": row.get("Image URL", "").strip(),
            "sku": row.get("SKU", "").strip(),
            "url_handle": row.get("URL Handle", "").strip()
        }
        if product["image_url"] and product["name"] and product["price"]:
            brands[brand].append(product)

# Generate HTML for each brand
brand_html = ""
for brand, products in brands.items():
    if not products:
        continue
    
    brand_html += f"""<div class="brand-item">
    <h3>{brand}</h3>
    <div class="brand-products">"""
    
    for product in products:
        brand_html += f"""
        <div class="product-card">
            <a href="/products/{product['url_handle']}">
                <img src="{product['image_url']}" alt="{product['name']}">
                <h4>{product['name']}</h4>
                <p>${product['price']}</p>
            </a>
        </div>"""
    
    brand_html += """
    </div>
</div>"""

# Read the template
with open(template_path, mode='r', encoding='utf-8') as file:
    template = file.read()

# Replace the placeholder
updated_html = template.replace("<!-- PRODUCTS_PLACEHOLDER -->", brand_html)

# Write the updated file
with open(output_path, mode='w', encoding='utf-8') as file:
    file.write(updated_html)

print(f"Updated {output_path} with {len(brands)} brands and {sum(len(p) for p in brands.values())} products.")