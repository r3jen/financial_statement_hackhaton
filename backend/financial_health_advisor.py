import json
import requests
from typing import Dict, List, Any, Optional

# Use same config as existing financial_analyzer.py
import os
GROQ_API_KEY = os.getenv("GROQ_API_KEY") or "YOUR_GROQ_API_KEY_HERE"

# Model Llama 70B dari GroqCloud
GROQ_MODEL = "llama3-70b-8192"
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

GROQ_CONFIG = {
    "temperature": 0.1,  # Lower temperature for more consistent financial analysis
    "top_p": 0.95,
    "max_tokens": 4096,
}

class FinancialHealthAdvisor:
    def __init__(self):
        self.groq_api_key = GROQ_API_KEY
        self.groq_model = GROQ_MODEL
        self.groq_api_url = GROQ_API_URL
        self.groq_config = GROQ_CONFIG
    
    def format_financial_context(self, analysis_data: List[Dict]) -> str:
        """Format analysis data untuk context GroqCloud Llama 70B - dinamis untuk semua tahun"""
        try:
            # Detect available years dynamically
            year_columns = set()
            for row in analysis_data:
                for key in row.keys():
                    if key.startswith('Dec-') and key != 'FINANCIAL HIGHLIGHT':
                        year_columns.add(key)
            
            # Sort years for consistent order
            year_columns = sorted(list(year_columns))
            
            # Parse sections dari analysis data
            sections = {
                'financial_highlight': [],
                'financial_ratio': [],
                'wi_cycle': []
            }
            
            current_section = 'financial_highlight'
            
            for row in analysis_data:
                highlight = row.get('FINANCIAL HIGHLIGHT', '')
                
                if highlight == 'FINANCIAL RATIO':
                    current_section = 'financial_ratio'
                    continue
                elif highlight == 'WI CYCLE':
                    current_section = 'wi_cycle'
                    continue
                elif highlight == '':
                    continue
                
                sections[current_section].append(row)
            
            # Format untuk GroqCloud Llama 70B
            context = "=== FINANCIAL ANALYSIS SUMMARY ===\n\n"
            context += f"Periode Analisis: {', '.join(year_columns)}\n\n"
            
            # Financial Highlights
            context += "FINANCIAL HIGHLIGHTS:\n"
            for item in sections['financial_highlight']:
                name = item.get('FINANCIAL HIGHLIGHT', '')
                year_values = []
                for year_col in year_columns:
                    value = item.get(year_col, '')
                    # Extract year from column name (Dec-2021 -> 2021)
                    year = year_col.replace('Dec-', '')
                    year_values.append(f"{year}={value}")
                
                context += f"• {name}: {', '.join(year_values)}\n"
            
            context += "\nFINANCIAL RATIOS:\n"
            for item in sections['financial_ratio']:
                name = item.get('FINANCIAL HIGHLIGHT', '')
                year_values = []
                for year_col in year_columns:
                    value = item.get(year_col, '')
                    year = year_col.replace('Dec-', '')
                    year_values.append(f"{year}={value}")
                
                context += f"• {name}: {', '.join(year_values)}\n"
            
            context += "\nWORKING CAPITAL CYCLE:\n"
            for item in sections['wi_cycle']:
                name = item.get('FINANCIAL HIGHLIGHT', '')
                year_values = []
                for year_col in year_columns:
                    value = item.get(year_col, '')
                    year = year_col.replace('Dec-', '')
                    year_values.append(f"{year}={value}")
                
                context += f"• {name}: {', '.join(year_values)}\n"
            
            return context
            
        except Exception as e:
            print(f"Error formatting context: {e}")
            return "Error formatting financial data"
    
    def create_analysis_prompt(self, financial_context: str) -> str:
        """Create structured prompt untuk GroqCloud Llama 70B - dinamis untuk semua tahun"""
        return f"""
Anda adalah expert financial analyst berpengalaman. Analisis data keuangan perusahaan berikut dan berikan insights mendalam dalam bahasa Indonesia.

{financial_context}

Berikan analisis dalam format JSON yang valid berikut:
{{
    "overall_assessment": {{
        "health_score": "angka 1-100",
        "category": "EXCELLENT/GOOD/MODERATE/WEAK/POOR",
        "executive_summary": "ringkasan kondisi keuangan dalam 2-3 kalimat"
    }},
    "key_strengths": [
        "kekuatan utama 1 dengan penjelasan singkat",
        "kekuatan utama 2 dengan penjelasan singkat",
        "kekuatan utama 3 dengan penjelasan singkat"
    ],
    "areas_of_concern": [
        "area perhatian 1 dengan dampak",
        "area perhatian 2 dengan dampak"
    ],
    "financial_trends": {{
        "revenue_trend": "analisis trend pendapatan sepanjang periode yang tersedia",
        "profitability_trend": "analisis trend profitabilitas sepanjang periode",
        "working_capital_trend": "analisis efisiensi working capital sepanjang periode"
    }},
    "strategic_recommendations": [
        {{
            "priority": "HIGH",
            "action": "rekomendasi aksi spesifik prioritas tinggi",
            "expected_impact": "dampak yang diharapkan",
            "timeline": "jangka waktu implementasi"
        }},
        {{
            "priority": "MEDIUM", 
            "action": "rekomendasi aksi prioritas menengah",
            "expected_impact": "dampak yang diharapkan",
            "timeline": "jangka waktu implementasi"
        }}
    ],
    "risk_factors": [
        "faktor risiko 1 yang perlu diwaspadai",
        "faktor risiko 2 yang perlu diwaspadai"
    ],
    "opportunities": [
        "peluang perbaikan 1",
        "peluang perbaikan 2"
    ]
}}

PANDUAN ANALISIS:
- Analisis trend berdasarkan periode data yang tersedia (bisa 2 tahun, 3 tahun, atau lebih)
- Jika hanya ada 1 tahun data, fokus pada analisis absolut dan perbandingan dengan standar industri
- Jika ada multiple tahun, analisis trend growth, volatilitas, dan konsistensi
- Berikan insights praktis untuk pengambilan keputusan manajemen
- Gunakan bahasa yang mudah dipahami
- Prioritaskan rekomendasi berdasarkan dampak dan feasibility
- Health score berdasarkan: profitabilitas, likuiditas, efisiensi, dan pertumbuhan
- Sesuaikan analisis dengan jumlah periode data yang tersedia

Berikan HANYA response JSON yang valid, tanpa teks tambahan.
"""
    
    def generate_with_groq(self, prompt: str) -> str:
        """Generate response menggunakan GroqCloud Llama 70B"""
        headers = {
            'Authorization': f'Bearer {self.groq_api_key}',
            'Content-Type': 'application/json'
        }
        data = {
            'model': self.groq_model,
            'messages': [{"role": "user", "content": prompt}],
            'temperature': self.groq_config["temperature"],
            'top_p': self.groq_config["top_p"],
            'max_tokens': self.groq_config["max_tokens"]
        }
        
        response = requests.post(self.groq_api_url, headers=headers, json=data, timeout=120)
        response.raise_for_status()
        
        result = response.json()
        if result.get("choices") and result["choices"][0].get("message"):
            return result["choices"][0]["message"]["content"]
        else:
            raise Exception("Invalid response format from GroqCloud")

    def parse_groq_response(self, response_text: str) -> Dict[str, Any]:
        """Parse dan validate response dari GroqCloud Llama 70B"""
        try:
            # Clean response text (remove markdown formatting if any)
            cleaned_text = response_text.strip()
            if cleaned_text.startswith('```json'):
                cleaned_text = cleaned_text.replace('```json', '').replace('```', '').strip()
            elif cleaned_text.startswith('```'):
                cleaned_text = cleaned_text.replace('```', '').strip()
            
            # Parse JSON
            parsed_response = json.loads(cleaned_text)
            
            # Validate structure
            required_fields = ['overall_assessment', 'key_strengths', 'areas_of_concern', 
                             'strategic_recommendations', 'risk_factors', 'opportunities']
            
            for field in required_fields:
                if field not in parsed_response:
                    raise ValueError(f"Missing required field: {field}")
            
            return parsed_response
            
        except json.JSONDecodeError as e:
            print(f"JSON parsing error: {e}")
            return self.create_fallback_response("Invalid JSON response dari GroqCloud")
        except Exception as e:
            print(f"Response parsing error: {e}")
            return self.create_fallback_response(f"Error parsing response: {str(e)}")
    
    def create_fallback_response(self, error_msg: str) -> Dict[str, Any]:
        """Create fallback response jika GroqCloud gagal"""
        return {
            "overall_assessment": {
                "health_score": "N/A",
                "category": "UNABLE_TO_ASSESS",
                "executive_summary": f"Tidak dapat menganalisis data: {error_msg}"
            },
            "key_strengths": ["Data analysis sedang tidak tersedia"],
            "areas_of_concern": ["Silakan coba lagi nanti"],
            "financial_trends": {
                "revenue_trend": "Data tidak tersedia",
                "profitability_trend": "Data tidak tersedia", 
                "working_capital_trend": "Data tidak tersedia"
            },
            "strategic_recommendations": [{
                "priority": "LOW",
                "action": "Coba generate insights kembali",
                "expected_impact": "Mendapatkan analisis yang akurat",
                "timeline": "Segera"
            }],
            "risk_factors": ["Analysis engine temporarily unavailable"],
            "opportunities": ["Retry analysis untuk insights lengkap"]
        }
    
    def analyze_financial_health(self, analysis_data: List[Dict]) -> Dict[str, Any]:
        """Main function untuk analisis kesehatan keuangan"""
        try:
            print("🤖 Starting AI financial health analysis...")
            
            # Format context untuk GroqCloud Llama 70B
            financial_context = self.format_financial_context(analysis_data)
            print(f"📊 Context prepared: {len(financial_context)} characters")
            
            # Create prompt
            prompt = self.create_analysis_prompt(financial_context)
            
            # Generate analysis dengan GroqCloud Llama 70B
            print("🧠 Generating insights with GroqCloud Llama 70B...")
            response_text = self.generate_with_groq(prompt)
            
            if not response_text:
                raise Exception("Empty response dari GroqCloud")
            
            print("✅ GroqCloud response received")
            
            # Parse response
            insights = self.parse_groq_response(response_text)
            
            return {
                "success": True,
                "insights": insights,
                "message": "AI financial health analysis berhasil"
            }
            
        except Exception as e:
            print(f"❌ Error in financial health analysis: {e}")
            return {
                "success": False,
                "error": str(e),
                "insights": self.create_fallback_response(str(e)),
                "message": "Gagal menganalisis kesehatan keuangan"
            }

# Test function
if __name__ == "__main__":
    # Test dengan sample data
    sample_data = [
        {"FINANCIAL HIGHLIGHT": "Sales", "Dec-2021": "148835383689.00", "Dec-2022": "172915891923.00"},
        {"FINANCIAL HIGHLIGHT": "COGS", "Dec-2021": "141216994835.00", "Dec-2022": "164963822778.00"},
        {"FINANCIAL HIGHLIGHT": "FINANCIAL RATIO"},
        {"FINANCIAL HIGHLIGHT": "Revenue Growth", "Dec-2021": "0.00", "Dec-2022": "16.18%"},
    ]
    
    advisor = FinancialHealthAdvisor()
    result = advisor.analyze_financial_health(sample_data)
    
    print("=== TEST RESULT ===")
    print(json.dumps(result, indent=2, ensure_ascii=False))
