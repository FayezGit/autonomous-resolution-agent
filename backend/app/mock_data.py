"""
Mock data seeder for orders and policies.
"""
from datetime import datetime, timedelta
import random
from sqlalchemy.orm import Session
from app.models import Order, Policy
from app.chroma_client import chroma_client


# Sample product data by category
PRODUCTS = {
    "Crockery": [
        "Ceramic Dinner Plate Set",
        "Glass Coffee Mugs (Set of 4)",
        "Porcelain Tea Set",
        "Stainless Steel Cutlery Set",
        "Ceramic Serving Bowl",
        "Glass Water Pitcher",
        "Porcelain Soup Bowl",
        "Ceramic Baking Dish",
        "Glass Salad Bowl",
        "Porcelain Dinner Plate"
    ],
    "Clothing": [
        "Cotton T-Shirt",
        "Denim Jeans",
        "Wool Sweater",
        "Silk Blouse",
        "Cotton Pants",
        "Leather Jacket",
        "Cotton Dress",
        "Wool Scarf",
        "Cotton Shorts",
        "Silk Scarf"
    ],
    "Electronics": [
        "Smartphone",
        "Laptop Computer",
        "Wireless Headphones",
        "Tablet",
        "Smart Watch",
        "Bluetooth Speaker",
        "Gaming Mouse",
        "USB-C Cable",
        "Power Bank",
        "Wireless Charger"
    ],
    "Fashion": [
        "Designer Handbag",
        "Leather Wallet",
        "Sunglasses",
        "Fashion Watch",
        "Jewelry Set",
        "Designer Belt",
        "Fashion Scarf",
        "Designer Sunglasses",
        "Leather Gloves",
        "Fashion Hat"
    ],
    "Footwear": [
        "Running Shoes",
        "Leather Boots",
        "Casual Sneakers",
        "Dress Shoes",
        "Sandals",
        "Athletic Shoes",
        "Hiking Boots",
        "Canvas Sneakers",
        "Formal Shoes",
        "Sports Sandals"
    ]
}


# Policy clauses for seeding
POLICY_CLAUSES = [
    # General policies
    {
        "policy_id": "POL-GEN-001",
        "product_category": None,  # Applies to all
        "title": "Return Time Window",
        "text": "All return requests must be initiated within 30 days of the original purchase date. The 30-day period begins on the date of purchase as shown on your receipt or order confirmation. To be eligible for return, items must be in their original condition, unused, and with all original tags, labels, and packaging intact. Items that show signs of wear, use, or damage caused by the customer are not eligible for return under this policy. The return window cannot be extended except in cases of documented shipping delays or errors on our part. If you miss the 30-day window, your return request will be automatically rejected unless there are extenuating circumstances that require manual review."
    },
    {
        "policy_id": "POL-GEN-002",
        "product_category": None,
        "title": "Physical Damage Reporting",
        "text": "Physical damage to products must be reported to our customer service team within 7 days of delivery. This includes any visible defects, cracks, breaks, scratches, dents, or other physical imperfections that were present upon receipt. When reporting physical damage, you must provide clear, high-quality photographs that clearly show the extent and nature of the damage from multiple angles. Photos should be well-lit and in focus. Failure to report damage within the 7-day window may result in denial of your return request. For items damaged during shipping, we require photos of both the damaged item and the packaging it arrived in. All damage claims are subject to verification by our quality inspection team."
    },
    {
        "policy_id": "POL-GEN-003",
        "product_category": None,
        "title": "Original Packaging Requirements",
        "text": "Items must be returned in their original manufacturer packaging with all original accessories, documentation, manuals, warranty cards, and promotional materials included. This includes original boxes, protective materials, tags, labels, and any included cables, chargers, or adapters. Items returned without original packaging may be subject to a restocking fee or may be rejected entirely. The original packaging helps protect the item during return shipping and allows us to verify that the correct item is being returned. If original packaging is damaged or missing, please contact customer service before initiating your return to discuss options. Special packaging requirements may apply to fragile or high-value items."
    },
    
    # Electronics-specific
    {
        "policy_id": "POL-ELEC-001",
        "product_category": "Electronics",
        "title": "Electronics Functional Damage Policy",
        "text": "Functional damage or malfunctions in electronics products require manual inspection by our technical team. This includes issues such as devices that won't power on, software crashes, connectivity problems, display malfunctions, audio issues, or any other functional defects that prevent the device from operating as intended. To process a functional damage return, you must provide video evidence clearly demonstrating the malfunction. The video should show the device being operated normally and the specific issue occurring. Videos should be at least 30 seconds long and clearly show the problem. All functional damage returns are subject to technical verification by our repair center. If the issue cannot be reproduced or is determined to be user-caused, the return may be denied. Manufacturing defects that affect functionality are covered, but damage from misuse, water exposure, or unauthorized modifications is not eligible."
    },
    {
        "policy_id": "POL-ELEC-002",
        "product_category": "Electronics",
        "title": "Electronics Physical Damage Coverage",
        "text": "Physical damage to electronics such as cracked screens, broken buttons, damaged ports, visible dents, scratches on displays, or other cosmetic or structural defects must be reported within 7 days of delivery with clear, detailed images. Manufacturing defects in physical components (such as screen defects, button malfunctions, or case imperfections) are eligible for return. However, user-caused damage from drops, impacts, or mishandling is not covered under our standard return policy. When reporting physical damage, provide multiple high-resolution photos showing the damage from different angles, including close-up shots of the affected area. For screen damage, include photos with the screen both on and off. Physical damage that occurred during shipping is fully covered if reported within the required timeframe with photos of both the damaged item and packaging."
    },
    {
        "policy_id": "POL-ELEC-003",
        "product_category": "Electronics",
        "title": "Electronics Warranty and Manufacturer Coverage",
        "text": "All electronics products are covered by manufacturer warranty, which typically ranges from 90 days to 2 years depending on the product type and manufacturer. Functional issues that are covered under manufacturer warranty may require processing through the warranty claim system rather than our standard return process. Warranty claims are handled directly with the manufacturer or through our authorized service centers. If your device is still under warranty and experiencing functional issues, we can assist you in initiating a warranty claim. Manufacturing defects are always eligible for return or replacement through our return process. However, warranty-related repairs or replacements may take longer than standard returns. Keep your purchase receipt and warranty documentation for warranty claims."
    },
    
    # Crockery-specific
    {
        "policy_id": "POL-CROCK-001",
        "product_category": "Crockery",
        "title": "Crockery Breakage and Damage Policy",
        "text": "Broken, chipped, cracked, or otherwise damaged crockery items can be returned within 30 days of purchase if the damage occurred during shipping or was a manufacturing defect. To qualify for return due to shipping damage, you must report the issue within 48 hours of delivery and provide clear photos showing both the damaged item and the packaging it arrived in. Manufacturing defects such as cracks in the glaze, warping, bubbles in the material, or structural weaknesses are eligible for return. However, customer-caused damage from normal use, accidental drops, thermal shock (placing hot items on cold surfaces or vice versa), or improper handling is not eligible for return. Each piece of damaged crockery must be photographed individually, and the damage must be clearly visible. Partial sets with only some damaged pieces may be eligible for partial refund or replacement of damaged items only."
    },
    {
        "policy_id": "POL-CROCK-002",
        "product_category": "Crockery",
        "title": "Crockery Return Condition Requirements",
        "text": "Crockery items must be unused, unwashed, and in their original packaging for returns. Items must show no signs of use, including food residue, water stains, dishwasher marks, or wear patterns. All original protective materials, such as bubble wrap, foam inserts, or cardboard separators, should be included. Items that have been used, even once, may be rejected for return unless the return is due to a manufacturing defect discovered after first use. Stains, scratches from utensils, or any signs that the item has been in contact with food or liquids will disqualify it from return. The original packaging helps protect items during return shipping and is required for acceptance. If you've discarded the original packaging, contact customer service before returning, as alternative arrangements may be possible for defective items."
    },
    
    # Clothing-specific
    {
        "policy_id": "POL-CLOTH-001",
        "product_category": "Clothing",
        "title": "Clothing Manufacturing Defects Policy",
        "text": "Clothing items with manufacturing defects are eligible for return within 30 days of purchase. Manufacturing defects include but are not limited to: torn or loose seams, missing or broken buttons, zippers that don't function properly, fabric flaws such as holes, snags, or irregularities in the weave, color bleeding or fading that occurs before first wash, misaligned patterns or prints, incorrect sizing that doesn't match the labeled size, and structural issues like detached linings or faulty elastic. To process a defect return, provide clear photos showing the specific defect. The defect must be clearly visible and attributable to manufacturing rather than wear or misuse. Minor cosmetic issues that don't affect functionality may not qualify. Items with defects discovered after washing may still be eligible if the defect is clearly a manufacturing issue and not caused by improper care."
    },
    {
        "policy_id": "POL-CLOTH-002",
        "product_category": "Clothing",
        "title": "Clothing Return Condition Standards",
        "text": "Clothing items must be unworn, unwashed, and with all original tags and labels attached for returns. Items must be in the same condition as when received, with no signs of wear, odors, stains, deodorant marks, makeup, or any other use. The original tags must be intact and attached to the garment. Items that have been tried on briefly may still be acceptable if they show no signs of wear, but items worn for extended periods or in situations that could cause wear are not eligible. Stained, damaged, or soiled items will be rejected. Items that have been altered, including hemming, taking in or letting out seams, or any modifications, are not eligible for return. Perfume, smoke, or other odors will disqualify items from return. All original packaging, such as garment bags or tissue paper, should be included when possible."
    },
    
    # Fashion-specific
    {
        "policy_id": "POL-FASH-001",
        "product_category": "Fashion",
        "title": "Fashion Accessories Return Policy",
        "text": "Fashion accessories including handbags, wallets, belts, scarves, jewelry, and other fashion items with manufacturing defects can be returned within 30 days of purchase. Defects include broken clasps, missing stones, tarnishing that occurs before first use, stitching issues, material flaws, or hardware malfunctions. All accessories must be unused and in original condition with tags and protective materials included. Luxury items (typically those over $500) require additional authentication and verification processes, which may extend the return processing time. Luxury items must be returned with all authenticity cards, certificates, and original luxury packaging. Counterfeit items will be rejected and may be reported to authorities. Items showing signs of use, wear, or damage are not eligible for return unless the damage is a clear manufacturing defect."
    },
    
    # Footwear-specific
    {
        "policy_id": "POL-FOOT-001",
        "product_category": "Footwear",
        "title": "Footwear Manufacturing Defects",
        "text": "Footwear with manufacturing defects such as sole separation, broken or defective laces, material flaws, stitching issues, glue problems, structural defects, or manufacturing imperfections can be returned within 30 days of purchase. The defect must be clearly visible and attributable to manufacturing rather than wear. Provide clear photos showing the specific defect from multiple angles. Defects that appear after minimal wear may still qualify if they're clearly manufacturing issues (such as premature sole separation or material failure). However, normal wear patterns, scuffing from trying on, or damage from use are not covered. Manufacturing defects in the upper material, sole construction, or hardware are eligible for return or replacement."
    },
    {
        "policy_id": "POL-FOOT-002",
        "product_category": "Footwear",
        "title": "Footwear Return Condition Requirements",
        "text": "Footwear must be completely unworn and in original packaging for returns. Items must show absolutely no signs of wear, including: no scuffing on soles, no creasing in the upper material, no dirt or marks, no odor, and no signs of having been walked in. The original tags must be attached, and all original packaging including boxes, tissue paper, and any included accessories must be included. Items that have been tried on indoors on clean surfaces may still be acceptable if they show zero signs of wear, but any visible wear will result in rejection. Footwear that has been worn outdoors, even briefly, is not eligible for return. The soles must be completely clean and show no signs of contact with any surface other than the original packaging."
    },
    {
        "policy_id": "POL-FOOT-003",
        "product_category": "Footwear",
        "title": "Footwear Size Exchange Policy",
        "text": "Size-related returns and exchanges for footwear are accepted within 14 days of purchase if items are completely unworn, unmarked, and in original condition with all tags attached. The item must be in the same condition as when received, with no signs of wear, scuffing, or use. Size exchanges are only available if we have the requested size in stock. If the requested size is unavailable, you may receive a refund instead. Size exchanges are not available for clearance, final sale, or custom items. The 14-day window is strict and cannot be extended. Items returned for size exchange must be in original packaging with all original materials included. If you're unsure about sizing, we recommend trying items on indoors on clean surfaces only, as any visible wear will disqualify the item from exchange."
    },
    
    # Additional General Policies
    {
        "policy_id": "POL-GEN-004",
        "product_category": None,
        "title": "Refund Processing Timeline and Methods",
        "text": "Refunds are processed within 5-7 business days after we receive and verify your returned item. Business days exclude weekends and holidays. The refund will be credited to your original payment method. For credit card purchases, the refund will appear on your statement within 1-2 billing cycles depending on your bank's processing time. For debit card purchases, refunds typically appear within 3-5 business days. PayPal refunds are usually processed within 24-48 hours. Gift card purchases will be refunded as store credit. The refund amount will match what you originally paid, including any applicable taxes. If you used a discount code or promotion, the refund will reflect the actual amount paid, not the original item price. Processing begins once we've inspected and accepted the returned item."
    },
    {
        "policy_id": "POL-GEN-005",
        "product_category": None,
        "title": "Return Shipping Costs and Responsibilities",
        "text": "Customers are generally responsible for return shipping costs unless the item was defective, incorrect, or damaged during shipping. For eligible returns (defective items, wrong items received, or shipping damage), we provide prepaid return shipping labels at no cost to you. For other returns, you must pay return shipping. Return shipping costs are non-refundable. We recommend using a trackable shipping method and keeping your shipping receipt until the return is processed. If you choose to use your own shipping method, we are not responsible for items lost in transit. For high-value items, we may require signature confirmation upon delivery. International returns may have additional shipping costs and customs fees that are the customer's responsibility. Free return labels are automatically generated for approved defective or incorrect item returns."
    },
    {
        "policy_id": "POL-GEN-006",
        "product_category": None,
        "title": "Items Damaged During Shipping",
        "text": "Items that arrive damaged during shipping must be reported to our customer service team within 48 hours of delivery. This includes items with visible damage to the product itself or damage to the packaging that may have affected the product. When reporting shipping damage, you must provide clear photographs showing: the damaged item from multiple angles, the damaged packaging, and any visible impact points or crush damage. Keep the original packaging and all packing materials until your claim is resolved. For shipping damage, we will provide either a full refund or a replacement item at no additional cost to you, including free return shipping. The choice between refund and replacement may depend on item availability. We will file a claim with the shipping carrier on your behalf. Do not discard damaged items or packaging until you receive confirmation that your claim has been processed."
    },
    {
        "policy_id": "POL-GEN-007",
        "product_category": None,
        "title": "Wrong Item Received Policy",
        "text": "If you receive the wrong item (different product, wrong size, wrong color, or different model than ordered), contact our customer service immediately, within 7 days of delivery. We will provide a prepaid return shipping label at no cost to you. Once we receive the incorrect item, we will expedite shipment of the correct item to you. If the correct item is no longer available, we will provide a full refund including original shipping costs. You are not responsible for return shipping costs for wrong items. Keep the incorrect item in its original packaging until you receive return instructions. We may ask for photos to verify the incorrect item before processing the return. The correct item will be shipped via expedited service at no additional charge. If you've already opened or used the incorrect item, contact customer service to discuss options."
    },
    
    # Additional Electronics Policies
    {
        "policy_id": "POL-ELEC-004",
        "product_category": "Electronics",
        "title": "Electronics Return Window and Packaging Requirements",
        "text": "Electronics can be returned within 15 days of purchase if unopened and in original sealed manufacturer packaging. The seal must be intact, and the packaging must not show any signs of tampering. Unopened electronics in sealed packaging can be returned for any reason (including change of mind) within this 15-day window. However, opened electronics can only be returned if there is a verified defect or malfunction. Opened items require defect verification through our technical inspection process. Once an electronic device is opened and used, it can only be returned if it has a manufacturing defect or functional issue. The 15-day window is shorter than our standard 30-day policy due to the rapid depreciation of electronics and to prevent abuse. Software issues, compatibility problems, or buyer's remorse are not valid reasons for returning opened electronics unless there's an actual defect."
    },
    {
        "policy_id": "POL-ELEC-005",
        "product_category": "Electronics",
        "title": "Electronics Data Privacy and Security",
        "text": "Before returning any electronic device, you are responsible for removing all personal data, including contacts, photos, documents, apps, accounts, and any other personal information. Perform a factory reset or complete data wipe according to the device manufacturer's instructions. We are not responsible for any personal data, files, or information left on returned devices. Returned devices may be inspected, refurbished, or resold, and any remaining data could be accessible to others. We strongly recommend backing up your data before initiating a return. If you're unable to remove data due to device malfunction, contact customer service before returning. We cannot guarantee data recovery or return of devices with remaining personal information. For devices with locked accounts or activation locks, you must remove these before returning or the device may be rejected."
    },
    {
        "policy_id": "POL-ELEC-006",
        "product_category": "Electronics",
        "title": "Electronics Accessories and Components",
        "text": "All original accessories, cables, chargers, adapters, documentation, manuals, warranty cards, and promotional materials must be included with electronics returns. This includes any items that came in the original box, such as USB cables, power adapters, charging docks, protective cases, screen protectors, or other bundled accessories. Missing accessories will result in either a partial refund (deducting the value of missing items) or rejection of the return entirely, depending on the value and importance of the missing items. Replacement accessories or third-party accessories are not acceptable substitutes. All items must be in their original condition and packaging. If you've lost or damaged an accessory, contact customer service before returning to discuss options. High-value missing accessories may result in return rejection."
    },
    {
        "policy_id": "POL-ELEC-007",
        "product_category": "Electronics",
        "title": "Electronics Battery Issues and Warranty",
        "text": "Battery-related issues in electronics, including rapid draining, failure to charge, overheating, swelling, or complete battery failure, must be reported within 90 days of purchase. Defective batteries are covered under manufacturer warranty and are eligible for replacement or repair. Battery issues that occur within the first 90 days are typically considered manufacturing defects. After 90 days, battery issues may be covered under extended warranty if applicable. To process a battery-related return, provide detailed information about the battery issue, including when it started, how it manifests, and any relevant photos or videos. Swollen batteries are a safety concern and should be reported immediately - do not continue using devices with swollen batteries. Battery capacity degradation over time due to normal use is not considered a defect. Only premature failure or manufacturing defects are covered."
    },
    {
        "policy_id": "POL-ELEC-008",
        "product_category": "Electronics",
        "title": "Electronics Water Damage Exclusion",
        "text": "Water damage to electronics, including damage from liquid spills, submersion, rain, humidity, or condensation, is not covered under our standard return policy. Water damage is considered user-caused damage and is excluded from returns and refunds. All returned electronics are inspected for water damage indicators, which are present in most modern devices. These indicators change color when exposed to moisture and provide clear evidence of water exposure. If water damage indicators are activated, the return will be automatically rejected. Water damage can cause immediate or delayed failure of electronic components and is not a manufacturing defect. This policy applies regardless of how the water damage occurred, including accidental spills, weather exposure, or other incidents. Water damage voids manufacturer warranties in most cases. If you experience water damage, contact the manufacturer directly for potential repair options, though repairs are typically at your expense."
    },
    
    # Additional Crockery Policies
    {
        "policy_id": "POL-CROCK-003",
        "product_category": "Crockery",
        "title": "Crockery Shipping Damage Claims",
        "text": "Crockery items damaged during shipping must be reported within 48 hours of delivery with clear photographs. Photos must show the damaged item from multiple angles, the damaged packaging, and any visible impact points. Keep all original packaging and packing materials until your claim is resolved. For shipping damage, we will provide either a full replacement of the damaged item(s) or a full refund, at your choice. Replacement items will be shipped at no additional cost. If only some pieces in a set are damaged, we can replace just the damaged pieces. Shipping damage claims are processed quickly, typically within 2-3 business days. We will file a claim with the shipping carrier on your behalf. Do not discard damaged items until you receive confirmation that your claim has been processed and replacement or refund has been issued."
    },
    {
        "policy_id": "POL-CROCK-004",
        "product_category": "Crockery",
        "title": "Crockery Sets Return Policy",
        "text": "Partial returns of crockery sets are not accepted under any circumstances. Complete sets must be returned together in a single return shipment for processing. This includes dinnerware sets, tea sets, serving sets, or any other multi-piece crockery collections. All pieces from the set must be included in the return, even if only some pieces are defective or damaged. If you attempt to return only part of a set, the return will be rejected. If some pieces are damaged and others are not, you must return the entire set, and we will provide a full refund or replacement of the complete set. This policy ensures set integrity and prevents incomplete sets from being resold. If you've lost or broken some pieces from a set, contact customer service to discuss options, as partial returns cannot be processed."
    },
    {
        "policy_id": "POL-CROCK-005",
        "product_category": "Crockery",
        "title": "Crockery Manufacturing Quality Standards",
        "text": "Crockery items with manufacturing defects can be returned within 30 days of purchase. Manufacturing defects include glaze imperfections such as bubbles, pinholes, uneven application, or color inconsistencies; structural cracks that appear before first use; warping or distortion that prevents proper stacking or use; material flaws such as inclusions, bubbles in the ceramic body, or weak spots; and firing defects that affect appearance or functionality. Minor cosmetic variations that don't affect use are generally not considered defects. To qualify as a manufacturing defect, the issue must be clearly visible and attributable to the manufacturing process rather than shipping damage or use. Provide clear photos showing the defect from multiple angles. Manufacturing defects are eligible for full refund or replacement. Items with defects discovered after first use may still qualify if the defect is clearly a manufacturing issue."
    },
    
    # Additional Clothing Policies
    {
        "policy_id": "POL-CLOTH-003",
        "product_category": "Clothing",
        "title": "Clothing Size Exchange Policy",
        "text": "Size exchanges for clothing are accepted within 14 days of purchase if items are completely unworn, unwashed, unaltered, and with all original tags attached. The item must be in the exact same condition as when received, with no signs of wear, odors, or use. Size exchanges are only available if we have the requested size in stock at the time of return. If the requested size is unavailable, you may receive a refund instead of an exchange. The 14-day window is strict and cannot be extended. Items must be returned in original packaging when possible. Size exchanges are not available for clearance items, final sale items, custom or personalized items, or items marked as non-returnable. If you're unsure about sizing, we recommend trying items on carefully indoors, ensuring no makeup, deodorant, or other substances come into contact with the garment."
    },
    {
        "policy_id": "POL-CLOTH-004",
        "product_category": "Clothing",
        "title": "Clothing Color and Fabric Defect Policy",
        "text": "Clothing items with color or fabric defects can be returned within 30 days of purchase. Color defects include excessive fading that occurs before first wash, color bleeding that affects other garments, uneven dye application, color inconsistencies, or colors that don't match the product description. Fabric defects include excessive pilling that occurs immediately, fabric flaws such as holes or weak spots, material defects, snags in the weave, or fabric that doesn't match the product description. However, normal pilling that occurs with wear, minor color variations that are within acceptable manufacturing tolerances, or fabric characteristics (such as natural variations in organic materials) are not considered defects. To qualify, the issue must be clearly visible and attributable to manufacturing. Provide clear photos showing the defect. Color or fabric issues discovered after washing may still qualify if they're clearly manufacturing defects and not caused by improper care."
    },
    {
        "policy_id": "POL-CLOTH-005",
        "product_category": "Clothing",
        "title": "Clothing Hygiene and Condition Standards",
        "text": "Clothing items must be in pristine, hygienic condition for returns. Items with any odors (including perfume, smoke, body odor, or food smells), stains (including makeup, deodorant, food, or other substances), or visible signs of use will be immediately rejected. Items must not have been worn for any extended period, even if they appear clean. Try-on marks, deodorant residue, makeup transfer, or any other signs of contact with the body or environment will disqualify items from return. Items must smell completely fresh with no odors whatsoever. If you've tried an item on, ensure you haven't applied any products that could transfer to the garment. Items that have been in contact with pets, smoke, or strong odors cannot be returned. The item must be in the exact same condition as when received, suitable for resale to another customer."
    },
    {
        "policy_id": "POL-CLOTH-006",
        "product_category": "Clothing",
        "title": "Final Sale and Clearance Item Policy",
        "text": "Items marked as final sale, clearance, or non-returnable cannot be returned for refund or exchange, except in cases of verified manufacturing defects. Final sale items are sold as-is at discounted prices, and the discount reflects the non-returnable nature of these items. However, if a final sale item has a clear manufacturing defect (such as torn seams, missing buttons, fabric flaws, or structural issues), it may be eligible for exchange for the same item in good condition, subject to availability. Size exchanges are not available for final sale items. Defect claims for final sale items must be reported within 7 days of delivery and require clear photographic evidence. Final sale items with defects discovered after use are not eligible for return. This policy applies to all items clearly marked as final sale, clearance, or non-returnable at the time of purchase."
    },
    
    # Additional Fashion Policies
    {
        "policy_id": "POL-FASH-002",
        "product_category": "Fashion",
        "title": "Luxury Fashion Items Return Policy",
        "text": "Luxury fashion items (typically those valued over $500) require additional authentication and verification processes before returns can be processed. Returns for luxury items must be initiated within 14 days of purchase, which is shorter than our standard 30-day policy. All luxury items must be returned with complete original packaging, authenticity cards, certificates of authenticity, dust bags, and any other included materials. Items must be in pristine, unworn condition with all tags and labels attached. Luxury items undergo detailed inspection to verify authenticity and condition. Counterfeit items will be rejected and may be reported to authorities. The authentication process may extend return processing time by 3-5 business days. Luxury items showing any signs of use, wear, or damage will be rejected. Due to the high value, we may require signature confirmation and insurance for luxury item returns."
    },
    {
        "policy_id": "POL-FASH-003",
        "product_category": "Fashion",
        "title": "Fashion Jewelry Defect Policy",
        "text": "Fashion jewelry with manufacturing defects can be returned within 30 days of purchase. Defects include broken or malfunctioning clasps, missing stones or gems, premature tarnishing that occurs before first wear, broken chains or links, faulty mechanisms, material defects, or structural issues. However, normal wear and tear, tarnishing that occurs with use, or damage from improper storage are not considered defects. Jewelry must be unworn and in original condition with all tags and protective materials. Items that have been worn, even briefly, may show signs that disqualify them from return. Provide clear photos showing any defects. Jewelry with defects discovered after first wear may still qualify if the defect is clearly a manufacturing issue. All original packaging, jewelry boxes, and protective materials must be included."
    },
    {
        "policy_id": "POL-FASH-004",
        "product_category": "Fashion",
        "title": "Fashion Accessories Return Condition",
        "text": "Fashion accessories including handbags, wallets, belts, scarves, hats, and other fashion items must be completely unused and in original packaging with all protective materials included for returns. Items must show no signs of use, including wear marks, scratches, scuffs, odors, or any contact with the body or environment. All original tags, labels, authenticity cards, dust bags, protective covers, and packaging materials must be included. Items that have been used, even once, are not eligible for return unless there's a verified manufacturing defect. Try-on marks, handling marks, or any visible signs of contact will result in rejection. Accessories must be in the exact same condition as when received, suitable for resale. Special care items like leather goods must not show any signs of handling or exposure to elements."
    },
    {
        "policy_id": "POL-FASH-005",
        "product_category": "Fashion",
        "title": "Leather Fashion Items Defect Policy",
        "text": "Leather fashion items with manufacturing defects can be returned within 30 days of purchase. Manufacturing defects include scratches or marks that were present upon receipt (not from use), discoloration or color inconsistencies, stitching issues such as loose threads or broken seams, structural defects, material flaws, or hardware malfunctions. However, natural variations in leather grain, minor color variations that are characteristic of natural leather, or normal leather characteristics are not considered defects. Leather items must be unworn and in pristine condition. Items showing any signs of use, handling, or wear will be rejected. All original packaging, dust bags, and protective materials must be included. Leather items are particularly sensitive to handling, so even brief contact can leave marks that disqualify items from return. Manufacturing defects must be clearly visible and attributable to production rather than handling or use."
    },
    
    # Additional Footwear Policies
    {
        "policy_id": "POL-FOOT-004",
        "product_category": "Footwear",
        "title": "Footwear Comfort and Fit Policy",
        "text": "Comfort-related returns for footwear are generally not accepted unless there is a clear manufacturing defect that affects fit or comfort. Subjective comfort preferences, such as finding shoes too tight, too loose, or uncomfortable for your foot shape, are not valid reasons for return. However, if there's a manufacturing defect such as incorrect sizing that doesn't match the labeled size, structural issues that affect fit, or manufacturing flaws that cause discomfort (such as exposed seams, misaligned insoles, or structural problems), the return may be accepted. Size exchanges are available within 14 days for unworn items. Comfort issues that arise from normal wear or breaking-in periods are not covered. If you're unsure about fit, we recommend trying shoes on carefully indoors on clean surfaces only, as any visible wear will disqualify them from return. Manufacturing defects affecting comfort must be clearly visible and verifiable."
    },
    {
        "policy_id": "POL-FOOT-005",
        "product_category": "Footwear",
        "title": "Footwear Sole Manufacturing Defects",
        "text": "Footwear with sole defects that are clearly manufacturing issues can be returned within 30 days of purchase. Manufacturing defects include premature sole separation (occurring before normal wear would cause it), uneven sole construction, material flaws in the sole, structural defects, glue failures, or manufacturing imperfections that affect functionality. However, normal wear patterns, scuffing from trying on, or sole wear from use are not considered defects. Sole defects must be clearly attributable to manufacturing rather than use or mishandling. Provide clear photos showing the defect from multiple angles, including close-ups of the affected area. Sole defects that appear after minimal wear may still qualify if they're clearly premature failures (such as sole separation after only a few wears). Manufacturing defects in sole construction, material quality, or attachment are eligible for return or replacement."
    },
    {
        "policy_id": "POL-FOOT-006",
        "product_category": "Footwear",
        "title": "Footwear Waterproof Performance Claims",
        "text": "Footwear advertised and sold as waterproof that fails to meet this performance standard can be returned within 90 days of purchase for a full refund. This policy applies to items specifically marketed with waterproof claims, water-resistant claims, or similar performance guarantees. To qualify, you must demonstrate that the footwear failed to perform as advertised under normal use conditions. This requires clear evidence such as photos or videos showing water penetration during normal use. The failure must occur within the first 90 days and under conditions that the product was advertised to handle. However, damage from extreme conditions beyond advertised specifications, improper care, or wear that compromises waterproofing is not covered. Waterproof failures due to manufacturing defects in seals, seams, or materials are eligible. Items must still be in returnable condition (unworn except for testing waterproof claims) to qualify. Contact customer service before returning waterproof claims to discuss testing requirements."
    },
    
    # Special Cases
    {
        "policy_id": "POL-SPEC-001",
        "product_category": None,
        "title": "Holiday Season Extended Return Windows",
        "text": "Items purchased during holiday seasons (typically November 1 through December 31) have extended return windows to accommodate gift purchases. The extended return deadline is typically January 31 of the following year, giving you approximately 60-90 days depending on your purchase date. The specific return deadline for holiday purchases will be clearly stated on your purchase receipt and order confirmation email. This extended window applies to all items purchased during the holiday period, regardless of when they were received or given as gifts. Items must still meet all other return condition requirements (unused, original packaging, tags attached, etc.). The extended window is designed to accommodate gift recipients who may receive items after the holidays. Check your receipt or contact customer service to confirm your specific return deadline for holiday purchases."
    },
    {
        "policy_id": "POL-SPEC-002",
        "product_category": None,
        "title": "Gift Return Policy and Store Credit",
        "text": "Gift returns without a receipt may be eligible for store credit at the current selling price of the item, subject to verification that the item was purchased from us. To process a gift return without a receipt, the item must be in new, unused condition with all tags and original packaging. We may require verification through order records or other methods. Gift returns with original proof of purchase (gift receipt or order confirmation) are eligible for full refund to the original payment method. Without proof of purchase, refunds are issued as store credit at current prices, which may be different from the original purchase price. Gift returns must be initiated within the standard return window (30 days) or extended holiday window if applicable. Items that have been used, opened, or show signs of wear are not eligible for gift return. Contact customer service for assistance with gift returns."
    },
    {
        "policy_id": "POL-SPEC-003",
        "product_category": None,
        "title": "Customized and Personalized Items Return Policy",
        "text": "Customized, personalized, monogrammed, or made-to-order items cannot be returned unless there is a verified manufacturing defect or error on our part. This includes items with custom text, names, dates, colors, sizes, or other personalization. Because these items are made specifically for you, they cannot be resold to other customers. Standard return policy does not apply to customized items. However, if there's an error in the customization (wrong text, misspelling, wrong color, etc.) that was our mistake, the item can be returned for correction or refund. Manufacturing defects in customized items are still covered. If you receive a customized item that doesn't match your specifications due to our error, contact customer service immediately. Customized items with defects unrelated to personalization (such as material flaws) may be eligible for return. All customization errors must be reported within 7 days of delivery."
    },
    {
        "policy_id": "POL-SPEC-004",
        "product_category": None,
        "title": "Sale and Discounted Items Return Policy",
        "text": "Items purchased on sale, with discounts, promotional codes, or special offers follow the same standard return policy as regular-priced items. All return condition requirements apply (unused, original packaging, tags attached, etc.). However, refunds for sale items will be for the actual amount you paid, not the original full retail price. If you used a discount code or purchased during a sale, your refund will reflect the discounted price you actually paid. This ensures fairness and prevents abuse of sale pricing. Sale items are eligible for the same 30-day return window as regular items. All standard return policies regarding condition, packaging, and eligibility apply to sale items. Items marked as final sale or clearance are subject to different policies (see final sale policy). Regular sale items that meet all return requirements are eligible for full refund of the amount paid."
    },
    {
        "policy_id": "POL-SPEC-005",
        "product_category": None,
        "title": "Restocking Fees and Return Condition Penalties",
        "text": "Some items may be subject to a restocking fee if returned without original packaging, if items show minor signs of use, or if items require additional processing. Restocking fees typically range from 10% to 20% of the item value and are deducted from your refund amount. Restocking fees apply when items are returned in less-than-perfect condition but are still acceptable for return. Items returned without original packaging may incur a 15% restocking fee. Items with minor signs of handling (but no actual use) may incur a 10% fee. High-value items or items that require special handling may have higher fees. Restocking fees are clearly communicated before processing your return. Items that are significantly damaged, heavily used, or missing major components may be rejected entirely rather than subject to restocking fees. Contact customer service if you have questions about potential restocking fees before returning."
    },
]


def seed_orders(db: Session, num_orders_per_product: int = 1) -> None:
    """
    Seed orders table with mock data.
    Creates orders for products in the PRODUCTS dictionary.
    No limit - can be called repeatedly to keep adding orders.
    
    Args:
        db: Database session
        num_orders_per_product: Number of orders to create per product (default: 1, no upper limit)
    """
    print("Seeding orders...")
    
    customer_id = "user_001"
    
    # Get the highest existing order counter to continue numbering
    existing_orders = db.query(Order).order_by(Order.order_id.desc()).first()
    if existing_orders:
        # Extract number from existing order_id (e.g., "ORD-001234" -> 1234)
        try:
            order_counter = int(existing_orders.order_id.split('-')[1]) + 1
        except (ValueError, IndexError):
            order_counter = 1000
    else:
        order_counter = 1000
    
    total_created = 0
    
    for category, products in PRODUCTS.items():
        for product_name in products:
            # Create specified number of orders per product (no limit - can be any number)
            for _ in range(num_orders_per_product):
                # Random purchase date within last 60 days
                days_ago = random.randint(0, 60)
                purchase_date = datetime.utcnow() - timedelta(days=days_ago)
                
                order = Order(
                    order_id=f"ORD-{order_counter:06d}",
                    customer_id=customer_id,
                    product_name=product_name,
                    product_category=category,
                    purchase_date=purchase_date,
                    status="delivered"
                )
                
                db.add(order)
                order_counter += 1
                total_created += 1
    
    db.commit()
    print(f"Seeded {total_created} new orders ({num_orders_per_product} per product) across {len(PRODUCTS)} categories")


def seed_policies(db: Session) -> None:
    """
    Seed policies table and ChromaDB with policy clauses.
    
    Args:
        db: Database session
    """
    print("Seeding policies...")
    
    # Clear existing policies (optional)
    # db.query(Policy).delete()
    # chroma_client.collection.delete()  # Clear ChromaDB collection
    
    for policy_data in POLICY_CLAUSES:
        # Check if policy already exists
        existing = db.query(Policy).filter(
            Policy.policy_id == policy_data["policy_id"]
        ).first()
        
        if existing:
            print(f"Policy {policy_data['policy_id']} already exists, skipping...")
            continue
        
        # Add to SQLite
        policy = Policy(
            policy_id=policy_data["policy_id"],
            product_category=policy_data["product_category"],
            title=policy_data["title"],
            text=policy_data["text"]
        )
        db.add(policy)
        
        # Add to ChromaDB
        chroma_client.add_policy(
            policy_id=policy_data["policy_id"],
            policy_text=policy_data["text"],
            metadata={
                "product_category": policy_data["product_category"] or "all",
                "title": policy_data["title"]
            }
        )
    
    db.commit()
    print(f"Seeded {len(POLICY_CLAUSES)} policies")


def seed_all(db: Session) -> None:
    """Seed all mock data."""
    print("Starting data seeding...")
    seed_orders(db)
    seed_policies(db)
    print("Data seeding complete!")


if __name__ == "__main__":
    # For direct execution
    from app.db import SessionLocal, init_db
    
    init_db()
    db = SessionLocal()
    try:
        seed_all(db)
    finally:
        db.close()

