#!/usr/bin/env python3
"""
Test script untuk memverifikasi koneksi ke GroqCloud Llama 70B
"""

import os
import requests
import json

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = "llama3-70b-8192"
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

def test_groq_connection():
    """Test koneksi ke GroqCloud"""
    print("🔍 Testing GroqCloud Llama 70B connection...")
    
    if not GROQ_API_KEY or GROQ_API_KEY == "YOUR_GROQ_API_KEY_HERE":
        print("❌ Error: GROQ_API_KEY tidak ditemukan atau belum dikonfigurasi")
        print("   Pastikan file .env ada dengan GROQ_API_KEY yang valid")
        return False
    
    try:
        headers = {
            'Authorization': f'Bearer {GROQ_API_KEY}',
            'Content-Type': 'application/json'
        }
        
        # Test prompt sederhana
        data = {
            'model': GROQ_MODEL,
            'messages': [
                {"role": "user", "content": "Hello! Please respond with 'Connection successful' in Indonesian."}
            ],
            'temperature': 0.1,
            'max_tokens': 50
        }
        
        print(f"📡 Sending request to GroqCloud...")
        print(f"   Model: {GROQ_MODEL}")
        print(f"   API URL: {GROQ_API_URL}")
        
        response = requests.post(GROQ_API_URL, headers=headers, json=data, timeout=30)
        response.raise_for_status()
        
        result = response.json()
        
        if result.get("choices") and result["choices"][0].get("message"):
            response_text = result["choices"][0]["message"]["content"]
            print(f"✅ GroqCloud Llama 70B connection successful!")
            print(f"📝 Response: {response_text}")
            return True
        else:
            print("❌ Invalid response format from GroqCloud")
            print(f"   Response: {result}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Network error: {e}")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False

def test_financial_analyzer():
    """Test fungsi financial analyzer dengan model baru"""
    print("\n🔍 Testing Financial Analyzer...")
    
    try:
        from financial_analyzer import get_groq_model
        result = get_groq_model()
        if result:
            print("✅ Financial Analyzer connection successful!")
            return True
        else:
            print("❌ Financial Analyzer connection failed")
            return False
    except Exception as e:
        print(f"❌ Financial Analyzer error: {e}")
        return False

def test_financial_health_advisor():
    """Test fungsi financial health advisor dengan model baru"""
    print("\n🔍 Testing Financial Health Advisor...")
    
    try:
        from financial_health_advisor import FinancialHealthAdvisor
        advisor = FinancialHealthAdvisor()
        print("✅ Financial Health Advisor initialized successfully!")
        return True
    except Exception as e:
        print(f"❌ Financial Health Advisor error: {e}")
        return False

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 GROQCLOUD LLAMA 70B CONNECTION TEST")
    print("=" * 60)
    
    # Test 1: Basic connection
    basic_test = test_groq_connection()
    
    # Test 2: Financial Analyzer
    analyzer_test = test_financial_analyzer()
    
    # Test 3: Financial Health Advisor
    advisor_test = test_financial_health_advisor()
    
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    print(f"Basic GroqCloud Connection: {'✅ PASS' if basic_test else '❌ FAIL'}")
    print(f"Financial Analyzer: {'✅ PASS' if analyzer_test else '❌ FAIL'}")
    print(f"Financial Health Advisor: {'✅ PASS' if advisor_test else '❌ FAIL'}")
    
    if all([basic_test, analyzer_test, advisor_test]):
        print("\n🎉 All tests passed! GroqCloud Llama 70B integration is ready!")
    else:
        print("\n⚠️  Some tests failed. Please check the configuration.")
        print("\nSetup instructions:")
        print("1. Get API key from https://console.groq.com/")
        print("2. Create .env file with GROQ_API_KEY=your_key_here")
        print("3. Install dependencies: pip install -r requirements.txt")
    
    print("=" * 60)
