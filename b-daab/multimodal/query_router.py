"""
b-daab Bengali Data Agent Benchmark
Multimodal Module: Natural Language to SQL Query Router

Leverages the official @google/genai Python SDK to translate ambiguous human inputs
(Bengali / English / Banglish) into precise SQL queries mapped against extracted layout schemas,
executes SQL safely on DataFrames using DuckDB, and generates natural language explanations.
"""

import os
import re
import duckdb
import pandas as pd
import logging
from typing import Dict, Any, Tuple
from google import genai
from google.genai import types

logger = logging.getLogger("b-daab.multimodal.query_router")

class BengaliDataSQLAgent:
    def __init__(self, use_llm: bool = True):
        self.use_llm = use_llm
        self.gemini_client = None
        
        # Load API keys and instantiate official client safely holding telemetry signatures
        api_key = os.environ.get("GEMINI_API_KEY")
        if use_llm and api_key:
            try:
                # Official modern google-genai initialization pattern
                self.gemini_client = genai.Client(api_key=api_key)
                logger.info("Successfully established official Google GenAI Client.")
            except Exception as e:
                logger.error(f"Failed to bootstrap Gemini Client interface: {e}. Defaulting to rule-base fallback engine.")
                self.gemini_client = None

    def _sanitize_sql(self, sql_text: str) -> str:
        """Strips markdown styling codes, line breaks, and system comments out of SQL blocks."""
        # Remove markdown block wrap ```sql ... ```
        sql_text = re.sub(r'```sql', '', sql_text, flags=re.IGNORECASE)
        sql_text = re.sub(r'```', '', sql_text)
        
        # Strip trailing characters, comments and semicolons
        sql_text = sql_text.strip().replace('\n', ' ')
        sql_text = re.sub(r';+$', '', sql_text)
        return sql_text.strip()

    def generate_sql_rules_fallback(self, query: str, df: pd.DataFrame) -> str:
        """
        Regex-based rule engine that acts as a robust offline parsing fallback.
        Supports high-accuracy translation of basic aggregation/query fields in Bengali.
        """
        query_lower = query.lower()
        cols = [c.lower() for c in df.columns]
        
        # Determine target aggregate and select columns
        select_cols = f"{', '.join([f'\"{c}\"' for c in df.columns])}"
        
        # 1. Check for Highest / Max values
        # Bengali indicators: 'সর্বোচ্চ', 'সবচেয়ে বেশি', 'কোন department এ', 'highest', 'max'
        is_max = any(phrase in query_lower for phrase in ["সর্বোচ্চ", "সবচেয়ে বেশি", "সবচেয়ে বেশি", "highest", "max", "কোনটি", "কোন"])
        is_total = any(phrase in query_lower for phrase in ["মোট", "যোগফল", "সর্বমোট", "total", "sum", "কত"])
        is_avg = any(phrase in query_lower for phrase in ["গড়", "গড়পড়তা", "average", "avg", "mean"])
        
        # Locate potential numeric values column
        numeric_col = None
        for c in df.columns:
            # Check if column name suggests numeric parameters like "rate", "price", "count", "qty", "hours", "টাকা", "মূল্য"
            c_low = c.lower()
            if any(term in c_low for term in ["price", "total", "qty", "count", "hours", "rate", "টাকা", "মূল্য", "পরিমাণ", "দল", "জমা"]):
                numeric_col = c
                break
        
        # If no explicit match, pick the first column possessing numeric casting elements
        if not numeric_col:
            for c in df.columns:
                try:
                    pd.to_numeric(df[c].astype(str).str.replace(r'[\$,\s\a-zA-Z]', '', regex=True))
                    numeric_col = c
                    break
                except:
                    continue
                    
        # Calculate rule queries
        if is_max and numeric_col:
            # Query maximum entry
            return f"SELECT * FROM df ORDER BY CAST(REGEXP_REPLACE(CAST(\"{numeric_col}\" AS VARCHAR), '[^0-9.]', '', 'g') AS DOUBLE) DESC LIMIT 1"
        elif is_total and numeric_col:
            # Calculate sum
            return f"SELECT SUM(CAST(REGEXP_REPLACE(CAST(\"{numeric_col}\" AS VARCHAR), '[^0-9.]', '', 'g') AS DOUBLE)) as total_sum FROM df"
        elif is_avg and numeric_col:
            # Calculate mean
            return f"SELECT AVG(CAST(REGEXP_REPLACE(CAST(\"{numeric_col}\" AS VARCHAR), '[^0-9.]', '', 'g') AS DOUBLE)) as average_value FROM df"
            
        # Standard select all
        return f"SELECT {select_cols} FROM df LIMIT 10"

    def execute_query(self, query: str, df: pd.DataFrame) -> Tuple[str, pd.DataFrame, str]:
        """
        Main runner:
        1. Translates natural language queries to an executable SQL query.
        2. Executes the SQL securely on the local DataFrame using DuckDB.
        3. Generates a readable bilingual response explanation.
        """
        # Formulate SQL schema string to give context to Gemini
        columns_detail = ", ".join([f"'{col}' (sample values: {df[col].dropna().head(2).tolist()})" for col in df.columns])
        
        prompt = f"""
        You are an advanced Text-to-SQL compiler serving as the core query router for the B-DAAB (Bengali Data Agent Benchmark).
        Your job is to translate natural language inquiries (written in English, Bengali, or hybrid Banglish) into an executable SQL query.
        
        Target DataFrame 'df' contains details parsed from a business document or table layout.
        
        DataFrame columns schema layout:
        {columns_detail}
        
        Rules:
        1. Always query from table 'df'.
        2. Clean the numeric and dollar strings before running calculations. For instance, to cast strings containing money or commas like '$9,000.00' to double:
           CAST(REGEXP_REPLACE(CAST("Column_Name" AS VARCHAR), '[^0-9.]', '', 'g') AS DOUBLE)
        3. Keep your SQL response clean and succinct. Only output the raw executable SQL query. Do not wrap in system warnings, code comments, or notes.
        
        User natural language query: "{query}"
        
        SQL Query:
        """
        
        sql_query = ""
        explanation = ""
        execution_successful = False
        result_df = pd.DataFrame()

        # Try executing using Gemini API first
        if self.use_llm and self.gemini_client:
            try:
                response = self.gemini_client.models.generateContent(
                    model="gemini-3.5-flash",
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.1,
                        max_output_tokens=300
                    )
                )
                raw_sql = response.text
                sql_query = self._sanitize_sql(raw_sql)
                logger.info(f"Translated query via Gemini LLM -> SQL: {sql_query}")
            except Exception as e:
                logger.warning(f"Gemini translation failed: {e}. Reverting to offline heuristics compiler.")
                sql_query = ""

        # Apply rule-based heuristics if LLM was skipped or returned erroneous syntax
        if not sql_query:
            sql_query = self.generate_sql_rules_fallback(query, df)
            logger.info(f"Translated query via Local Heuristics -> SQL: {sql_query}")

        # Execute query on the dataframe via DuckDB
        try:
            # DuckDB automatically registers 'df' variable in scope and allows running SQL queries directly!
            result_df = duckdb.query(sql_query).to_df()
            execution_successful = True
            logger.info("Executed DuckDB mapping query successfully.")
        except Exception as e:
            logger.error(f"DuckDB Syntax Error: {e}. Executing standard fallback row recovery.")
            # Standard row fallback
            sql_query = "SELECT * FROM df LIMIT 5"
            result_df = duckdb.query(sql_query).to_df()

        # Generate a friendly natural language response explaining the extracted data
        if execution_successful and len(result_df) > 0:
            val_samples = result_df.head(2).to_dict(orient='records')
            
            explain_prompt = f"""
            Formulate a friendly, concise, and professional research response (in Bengali, with English metrics where necessary) explaining the query results.
            
            Original User Query: "{query}"
            Executed SQL: "{sql_query}"
            Output Dataframe schema/values: {val_samples}
            
            Return a single cohesive, highly relevant paragraph answering the user's specific question based purely on the output credentials.
            """
            
            if self.use_llm and self.gemini_client:
                try:
                    explain_res = self.gemini_client.models.generateContent(
                        model="gemini-3.5-flash",
                        contents=explain_prompt,
                        config=types.GenerateContentConfig(temperature=0.3)
                    )
                    explanation = explain_res.text.strip()
                except:
                    pass
            
            if not explanation:
                # Built-in fallback explanatory template builder
                row_txt = " | ".join([f"{k}: {v}" for k, v in val_samples[0].items()]) if val_samples else "No data"
                explanation = f"DuckDB-এর ম্যাপিং অনুযায়ী আপনার প্রশ্নের ডেটা পাওয়া গেছে। ফলাফল সারি: {row_txt}। SQL অনুদিত স্ক্রিপ্ট: `{sql_query}`"
        else:
            explanation = "দুঃখিত, কোনো উপযুক্ত ডাটা উপাদান খুঁজে পাওয়া যায়নি বা ডাটাবেজ খালি রয়েছে।"

        return sql_query, result_df, explanation

if __name__ == "__main__":
    print("[SQL Agent Check] Initializing Text-to-SQL mapping test...")
    # Prepare dummy billing dataframe
    test_data = {
        "Department": ["Cardiology", "Neurology", "Pediatrics"],
        "Patient_Count": ["45 patients", "110 patients", "89 patients"],
        "Operation_Cost": ["$12,000", "$45,000", "$8,300"]
    }
    test_df = pd.DataFrame(test_data)
    
    agent = BengaliDataSQLAgent(use_llm=False)
    sql, res, desc = agent.execute_query("Highest patient count কোন department এ?", test_df)
    
    print(f"\n--- Diagnostic Execution Metrics ---")
    print(f"Generated SQL:  {sql}")
    print(f"Execution Output:\n{res}")
    print(f"Explanation:    {desc}")
