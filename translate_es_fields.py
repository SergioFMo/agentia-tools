#!/usr/bin/env python3
"""
Translation script to translate English fields in pros_es, cons_es, and best_for_es to proper Spanish.
Uses MyMemory Translation API (free, no auth required).
"""

import json
import re
import time
import sys
import requests

# API Configuration
MYMEMORY_API = "https://api.mymemory.translated.net/get"

def translate_text(text, max_retries=3):
    """Translate text from English to Spanish using MyMemory API."""
    if not text or not isinstance(text, str):
        return text
    
    # Skip short strings
    if len(text) < 3:
        return text
    
    # Skip if already looks like Spanish (contains common Spanish words)
    spanish_indicators = [' de ', ' la ', ' el ', ' en ', ' con ', ' para ', ' por ', ' que ', ' es ', ' una ', ' uno ', ' y ', ' o ', ' pero ', ' así', 'más', ' bien', ' permite', 'facilita', 'ofrece', 'ayuda', 'mejora', 'reduce', 'aumenta', 'amplio', ' fácil', ' rápido', ' eficiente', 'ahorra', 'mejor']
    text_lower = text.lower()
    spanish_count = sum(1 for ind in spanish_indicators if ind in text_lower)
    if spanish_count >= 2:
        return text  # Likely already Spanish
    
    # Clean text
    original_text = text.strip()
    
    for attempt in range(max_retries):
        try:
            params = {
                'q': original_text,
                'langpair': 'en|es'
            }
            response = requests.get(MYMEMORY_API, params=params, timeout=10)
            if response.status_code == 200:
                data = response.json()
                if data.get('responseStatus') == 200:
                    translated = data['responseData']['translatedText']
                    if translated and translated != original_text:
                        return translated
                    return original_text
            time.sleep(0.5)  # Rate limiting
        except Exception as e:
            if attempt < max_retries - 1:
                time.sleep(1)
            else:
                return original_text
    
    return original_text

def is_english_text(text):
    """Check if text appears to be in English (not properly translated)."""
    if not text or not isinstance(text, str):
        return False
    
    # Common English phrases that indicate untranslated content
    english_patterns = [
        'Time Efficiency', 'Contextual Continuity', 'Proactive Intelligence',
        'Enterprise Ready', 'User Familiarity', 'High Pricing Barrier',
        'Early-Stage Development', 'Agentic Security Concerns', 'Seamless Integration',
        'Advanced Context Window', 'Broad LLM Support', 'Cost-Effective',
        'Quick Setup', 'Collaboration Features', 'Real-Time Updates',
        'Time-Saving', 'Easy to', 'Fast', 'Enhanced', 'Flexible',
        'Comprehensive', 'Increased', 'Improved', 'Strong',
        'Limited', 'Initial', 'Rapid', 'Beautiful', 'Friendly', 'Free',
        'Full', 'Wide', 'Versatile', 'Scalable', 'Secure',
        'Professional', 'Advanced', 'Smart', 'Intelligent', 'Automated',
        'Better', 'Higher', 'Lower', 'Easier', 'Faster', 'Slower',
        'Simplifies', 'Enables', 'Ensures', 'Provides', 'Offers', 'Delivers',
        'Reduces', 'Minimizes', 'Maximizes', 'Improves', 'Accelerates'
    ]
    
    for pattern in english_patterns:
        if text.startswith(pattern) or text.startswith(pattern.lower()):
            return True
        # Also check if a phrase is at the beginning of text
        if text.startswith(pattern + ':') or text.startswith(pattern.lower() + ':'):
            return True
    return False

def translate_field_item(item):
    """Translate a single item in pros_es, cons_es, or best_for_es."""
    if not item or not isinstance(item, str):
        return item
    
    if not is_english_text(item):
        return item
    
    # Translate the text
    return translate_text(item)

def main():
    # Load data
    input_file = '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.remaining_tools.json'
    output_file = '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.remaining_tools.json'
    
    print(f"Loading data from {input_file}...")
    with open(input_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    print(f"Loaded {len(data)} tools")
    
    # Process each tool
    total_updated = 0
    total_items_translated = 0
    
    for i, tool in enumerate(data):
        name = tool.get('name', 'Unknown')
        print(f"\n[{i+1}/{len(data)}] Processing: {name}")
        
        updated_tool = False
        
        for field in ['pros_es', 'cons_es', 'best_for_es']:
            if tool.get(field) and isinstance(tool[field], list):
                original_list = tool[field]
                translated_items = []
                
                for item in original_list:
                    if is_english_text(item):
                        translated = translate_field_item(item)
                        if translated != item:
                            translated_items.append(translated)
                            total_items_translated += 1
                            print(f"  [{field}] {item[:60]}...")
                            print(f"        -> {translated[:60]}...")
                        else:
                            translated_items.append(item)
                    else:
                        translated_items.append(item)
                
                tool[field] = translated_items
        
        # Check if any field was updated
        for field in ['pros_es', 'cons_es', 'best_for_es']:
            if tool.get(field) and isinstance(tool[field], list):
                for j, (orig, new) in enumerate(zip(original_list, tool[field])):
                    if orig != new:
                        updated_tool = True
                        break
        
        if updated_tool:
            total_updated += 1
        
        # Small delay to avoid rate limiting
        time.sleep(0.3)
    
    # Save updated data
    print(f"\n{'='*50}")
    print(f"Saving updated data to {output_file}...")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"\nTranslation complete!")
    print(f"Tools updated: {total_updated}")
    print(f"Total items translated: {total_items_translated}")
    print(f"Output saved to: {output_file}")

if __name__ == '__main__':
    main()