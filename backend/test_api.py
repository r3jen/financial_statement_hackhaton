#!/usr/bin/env python3
"""
Script untuk testing API endpoints
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health check endpoint"""
    print("🔍 Testing health check...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"✅ Health check: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"❌ Health check failed: {e}")
    print()

def test_root():
    """Test root endpoint"""
    print("🔍 Testing root endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/")
        print(f"✅ Root endpoint: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"❌ Root endpoint failed: {e}")
    print()

def test_sample_data():
    """Test sample data endpoint"""
    print("🔍 Testing sample data endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/sample-data")
        print(f"✅ Sample data: {response.status_code}")
        data = response.json()
        print(f"Records found: {len(data['sample_data'])}")
        print(f"First record: {data['sample_data'][0]}")
    except Exception as e:
        print(f"❌ Sample data failed: {e}")
    print()

def test_results_list():
    """Test results list endpoint"""
    print("🔍 Testing results list endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/results")
        print(f"✅ Results list: {response.status_code}")
        data = response.json()
        print(f"Available files: {data['total_files']}")
        for file in data['available_files']:
            print(f"  - {file['filename']} ({file['size_mb']} MB)")
    except Exception as e:
        print(f"❌ Results list failed: {e}")
    print()

def test_upload_sample():
    """Test upload dengan file dummy (akan gagal karena bukan PDF)"""
    print("🔍 Testing upload endpoint...")
    try:
        # Buat file dummy
        with open("test_dummy.txt", "w") as f:
            f.write("This is a test file")
        
        with open("test_dummy.txt", "rb") as f:
            files = {"files": ("test_dummy.txt", f, "text/plain")}
            response = requests.post(f"{BASE_URL}/analyze", files=files)
            print(f"✅ Upload test: {response.status_code}")
            if response.status_code == 400:
                print("Expected error for non-PDF file")
                print(f"Response: {response.json()}")
        
        # Cleanup
        import os
        if os.path.exists("test_dummy.txt"):
            os.remove("test_dummy.txt")
            
    except Exception as e:
        print(f"❌ Upload test failed: {e}")
    print()

def main():
    """Run all tests"""
    print("🚀 Starting API Tests...")
    print("=" * 50)
    
    # Test basic endpoints
    test_health()
    test_root()
    test_sample_data()
    test_results_list()
    
    # Test upload (akan gagal karena bukan PDF)
    test_upload_sample()
    
    print("=" * 50)
    print("✅ All tests completed!")
    print("\n📖 API Documentation: http://localhost:8000/docs")
    print("🔍 Health Check: http://localhost:8000/health")

if __name__ == "__main__":
    main()

