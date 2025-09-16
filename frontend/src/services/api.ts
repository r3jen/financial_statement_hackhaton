const API_BASE_URL = 'http://localhost:8000';

export interface FinancialMetric {
  tahun: number;
  name: string;
  value: number;
}

export interface AnalysisResult {
  success: boolean;
  message: string;
  records_count: number;
  sample_data: FinancialMetric[];
  pivot_data?: any[];
  years_analyzed?: number[];
  is_pivot_format?: boolean;
  raw_data?: any[];
  pivot_dataframe?: any[];
}

export interface SaveFileRequest {
  data: any[];
  filename: string;
  format: 'pivot' | 'long';
}

export interface SaveFileResponse {
  success: boolean;
  message: string;
  filename: string;
  file_path: string;
  download_url: string;
  format: string;
}

export interface FinancialAnalysisResponse {
  success: boolean;
  message: string;
  filename: string;
  original_data: any[];
  financial_summary: any[];
  complete_analysis: any[];
  columns: string[];
  analysis_sections: {
    financial_highlight: string;
    financial_ratio: string;
    wi_cycle: string;
  };
}

export interface AvailableFile {
  filename: string;
  size_bytes: number;
  size_mb: number;
  download_url: string;
}

export interface ResultsList {
  available_files: AvailableFile[];
  total_files: number;
}

export interface FinancialInsights {
  overall_assessment: {
    health_score: string;
    category: string;
    executive_summary: string;
  };
  key_strengths: string[];
  areas_of_concern: string[];
  financial_trends: {
    revenue_trend: string;
    profitability_trend: string;
    working_capital_trend: string;
  };
  strategic_recommendations: Array<{
    priority: string;
    action: string;
    expected_impact: string;
    timeline: string;
  }>;
  risk_factors: string[];
  opportunities: string[];
}

export interface InsightsResponse {
  success: boolean;
  message: string;
  insights: FinancialInsights;
  metadata: {
    data_points_analyzed: number;
    ai_model: string;
    analysis_type: string;
  };
}

class FinancialAnalysisAPI {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  // Health check
  async checkHealth(): Promise<any> {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      return await response.json();
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }

  // Upload dan analisis PDF
  async analyzePDFs(files: File[]): Promise<AnalysisResult> {
    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append('files', file);
      });

      const response = await fetch(`${this.baseURL}/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Upload failed');
      }

      return await response.json();
    } catch (error) {
      console.error('PDF analysis failed:', error);
      throw error;
    }
  }

  // List semua file hasil
  async getResultsList(): Promise<ResultsList> {
    try {
      const response = await fetch(`${this.baseURL}/results`);
      if (!response.ok) {
        throw new Error('Failed to fetch results');
      }
      return await response.json();
    } catch (error) {
      console.error('Failed to get results list:', error);
      throw error;
    }
  }

  // Download file CSV
  async downloadCSV(filename: string): Promise<Blob> {
    try {
      const response = await fetch(`${this.baseURL}/results/${filename}`);
      if (!response.ok) {
        throw new Error('Failed to download file');
      }
      return await response.blob();
    } catch (error) {
      console.error('Download failed:', error);
      throw error;
    }
  }

  // Get sample data
  async getSampleData(): Promise<FinancialMetric[]> {
    try {
      const response = await fetch(`${this.baseURL}/sample-data`);
      if (!response.ok) {
        throw new Error('Failed to fetch sample data');
      }
      const data = await response.json();
      return data.sample_data;
    } catch (error) {
      console.error('Failed to get sample data:', error);
      throw error;
    }
  }

  // Save analysis result to CSV
  async saveAnalysisResult(request: SaveFileRequest): Promise<SaveFileResponse> {
    try {
      const response = await fetch(`${this.baseURL}/save-analysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Save failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Save analysis failed:', error);
      throw error;
    }
  }

  // Analisis CSV file yang sudah tersedia
  async analyzeCSVFile(filename: string): Promise<FinancialAnalysisResponse> {
    try {
      const response = await fetch(`${this.baseURL}/analyze-csv/${filename}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Analysis failed');
      }

      return await response.json();
    } catch (error) {
      console.error('CSV analysis failed:', error);
      throw error;
    }
  }

  // Generate financial insights menggunakan Gemini AI
  async generateFinancialInsights(analysisData: any[]): Promise<InsightsResponse> {
    try {
      const response = await fetch(`${this.baseURL}/financial-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          analysis_data: analysisData
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Insights generation failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Financial insights generation failed:', error);
      throw error;
    }
  }

  // Update CSV data dengan nilai yang sudah diedit
  async updateCSVData(filename: string, data: FinancialMetric[]): Promise<{success: boolean, message: string}> {
    try {
      const response = await fetch(`${this.baseURL}/update-csv-data/${filename}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: data
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Update failed');
      }

      return await response.json();
    } catch (error) {
      console.error('CSV update failed:', error);
      throw error;
    }
  }
}

export const financialAnalysisAPI = new FinancialAnalysisAPI();
export default FinancialAnalysisAPI;
