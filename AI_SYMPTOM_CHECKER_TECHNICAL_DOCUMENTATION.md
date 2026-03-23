# AI Symptom Checker - Complete Technical Documentation

## Overview

The "AI Symptom Checker" is a **rule-based expert system** that analyzes patient symptoms using keyword matching and provides medical recommendations. It's not a true AI/ML system, but rather an intelligent pattern-matching system that simulates AI behavior.

---

## 1. Technology Stack

### Frontend
- **Language**: JavaScript (ES6+)
- **Framework**: Vanilla JavaScript (no framework)
- **HTML/CSS**: Standard web technologies
- **API Communication**: Fetch API for HTTP requests

### Backend
- **Language**: JavaScript (Node.js)
- **Framework**: Express.js (web framework)
- **Database**: MySQL (via mysql2 driver)
- **Validation**: express-validator library

### Architecture
- **Pattern**: RESTful API
- **Communication**: JSON over HTTP
- **Request Method**: POST
- **Response Format**: JSON

---

## 2. System Architecture

```
User Input (Symptoms) 
    ↓
Frontend (symptom-checker.js)
    ↓
HTTP POST Request
    ↓
Backend API (/api/symptoms/analyze)
    ↓
Keyword Matching Algorithm
    ↓
Database Query (MySQL)
    ↓
Response (Prediction + Doctor Recommendations)
    ↓
Frontend Display
```

---

## 3. Algorithm: Keyword-Based Pattern Matching

### Core Concept
The system uses a **rule-based expert system** approach, not machine learning. It works by:

1. **Predefined Knowledge Base**: A symptom-to-specialization mapping table
2. **Pattern Matching**: Comparing user input against known symptom keywords
3. **Rule Application**: Applying medical logic rules based on matched symptoms
4. **Recommendation Engine**: Suggesting doctors based on matched specializations

### Algorithm Steps

#### Step 1: Input Processing
```javascript
const symptoms = req.body.symptoms;  // User input
const symptomsLower = symptoms.toLowerCase();  // Normalize to lowercase
```

**Why lowercase?** Ensures case-insensitive matching (e.g., "Cough" = "cough" = "COUGH")

#### Step 2: Keyword Matching
```javascript
const symptomMap = {
  'cold': { specializations: [...], condition: '...', severity: '...', advice: '...' },
  'cough': { specializations: [...], condition: '...', severity: '...', advice: '...' },
  // ... more mappings
};

// Check each keyword
for (const [keyword, data] of Object.entries(symptomMap)) {
  if (symptomsLower.includes(keyword)) {
    // Match found!
  }
}
```

**Algorithm Type**: **Linear Search with String Matching**
- **Time Complexity**: O(n × m) where n = number of keywords, m = length of input
- **Space Complexity**: O(1) - constant space for the map

#### Step 3: Severity Assessment
```javascript
// Priority: high > moderate > mild
if (data.severity === 'high' || (data.severity === 'moderate' && overallSeverity === 'mild')) {
  overallSeverity = data.severity;
}
```

**Logic**: Uses a priority system where higher severity overrides lower severity.

#### Step 4: Specialization Aggregation
```javascript
const recommendedSpecializations = new Set();
data.specializations.forEach(spec => recommendedSpecializations.add(spec));
```

**Data Structure**: Uses JavaScript `Set` to avoid duplicate specializations.

#### Step 5: Database Query
```javascript
// SQL Query with dynamic parameters
SELECT d.*, u.email, u.first_name, u.last_name, u.phone
FROM doctors d 
INNER JOIN users u ON u.id=d.user_id 
WHERE u.role = 'doctor' 
AND (d.specialization IN (?, ?, ?) OR d.specialization LIKE ?)
LIMIT 5
```

**Query Type**: 
- **INNER JOIN**: Combines doctors and users tables
- **IN clause**: Matches exact specializations
- **LIKE clause**: Fuzzy matching for partial matches
- **LIMIT**: Returns top 5 results

---

## 4. Knowledge Base Structure

### Symptom Mapping Table

Each symptom entry contains:
```javascript
{
  keyword: 'cough',
  specializations: ['Pulmonology', 'General Practice', 'Internal Medicine'],
  condition: 'Cough',
  severity: 'moderate',
  advice: 'Medical advice text...'
}
```

### Categories Covered

1. **Respiratory**: cold, cough, breathing problems, chest pain
2. **Fever & Infections**: fever
3. **Neurological**: headache, dizziness
4. **Dermatological**: skin rash
5. **Gastrointestinal**: stomach pain, nausea
6. **Musculoskeletal**: joint pain, back pain
7. **Gender-Specific**: women's health, men's health

---

## 5. Code Flow (Detailed)

### Frontend Flow (symptom-checker.js)

```javascript
// 1. User submits form
form.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  // 2. Get symptoms from textarea
  const symptoms = symptomsInput.value.trim();
  
  // 3. Send POST request to backend
  const response = await fetch('http://localhost:3001/api/symptoms/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symptoms })
  });
  
  // 4. Parse JSON response
  const data = await response.json();
  
  // 5. Display results
  predictionText.textContent = data.prediction;
  displayDoctors(data.recommendedDoctors);
});
```

### Backend Flow (server/index.js)

```javascript
// 1. Receive request
app.post('/api/symptoms/analyze', [validation], async (req, res) => {
  const { symptoms } = req.body;
  
  // 2. Initialize data structures
  let matchedConditions = [];
  let recommendedSpecializations = new Set();
  let overallSeverity = 'mild';
  
  // 3. Keyword matching loop
  for (const [keyword, data] of Object.entries(symptomMap)) {
    if (symptomsLower.includes(keyword)) {
      matchedConditions.push({ keyword, ...data });
      data.specializations.forEach(spec => recommendedSpecializations.add(spec));
      // Update severity
    }
  }
  
  // 4. Build prediction text
  let prediction = `Based on your symptoms: ${primaryCondition}...`;
  
  // 5. Query database for doctors
  const [doctors] = await pool.query(SQL_QUERY, params);
  
  // 6. Format response
  return res.json({
    prediction,
    recommendedDoctors,
    // ...
  });
});
```

---

## 6. Database Schema

### Tables Used

1. **doctors** table:
   - `id`, `user_id`, `name`, `specialization`, `address`, etc.

2. **users** table:
   - `id`, `email`, `first_name`, `last_name`, `phone`, `role`

### Query Strategy

```sql
-- Primary query: Match by exact specialization
SELECT ... WHERE d.specialization IN ('Pulmonology', 'General Practice')

-- Fallback query: Match by partial specialization
SELECT ... WHERE d.specialization LIKE '%General%'
```

**Why two queries?** 
- First query is precise but might return no results
- Fallback ensures we always return some doctors

---

## 7. Algorithm Classification

### Type: Rule-Based Expert System

**Characteristics:**
- ✅ Predefined rules (symptom mappings)
- ✅ Pattern matching (keyword search)
- ✅ Deterministic (same input = same output)
- ❌ No learning capability
- ❌ No neural networks
- ❌ No machine learning

### Why Not "True AI"?

**True AI/ML would:**
- Learn from data
- Improve over time
- Use neural networks or statistical models
- Handle ambiguous cases better

**Our System:**
- Uses hardcoded rules
- Doesn't learn
- Simple pattern matching
- Fast and predictable

**However**, it's called "AI" because:
- It simulates intelligent behavior
- Provides automated recommendations
- Appears intelligent to users
- Uses "AI-like" terminology in UI

---

## 8. Key Algorithms Used

### 1. String Matching Algorithm
```javascript
symptomsLower.includes(keyword)
```
- **Type**: Substring search
- **Method**: JavaScript's built-in `includes()` method
- **Complexity**: O(n) where n = string length

### 2. Set Operations
```javascript
const recommendedSpecializations = new Set();
recommendedSpecializations.add(spec);
```
- **Purpose**: Remove duplicate specializations
- **Complexity**: O(1) for add operations

### 3. Priority-Based Severity Selection
```javascript
if (severity === 'high' || (severity === 'moderate' && current === 'mild')) {
  overallSeverity = severity;
}
```
- **Type**: Priority queue logic
- **Purpose**: Select highest severity level

### 4. SQL Query Optimization
- Uses **IN clause** for exact matches
- Uses **LIKE clause** for fuzzy matches
- **LIMIT 5** to restrict results
- **INNER JOIN** for efficient data retrieval

---

## 9. Limitations & Considerations

### Limitations

1. **No True Learning**
   - Can't improve from user feedback
   - Rules are static

2. **Keyword Dependency**
   - Only matches exact keywords
   - Misses synonyms (e.g., "sore throat" vs "throat pain")
   - Doesn't understand context

3. **No Medical Diagnosis**
   - Provides suggestions, not diagnoses
   - Not a replacement for professional medical advice

4. **Limited Symptom Coverage**
   - Only handles predefined symptoms
   - Can't handle complex or rare conditions

5. **No Confidence Scoring**
   - Doesn't indicate how certain the match is
   - Binary match/no-match

### Security Considerations

1. **Input Validation**
   - Uses `express-validator` to validate input
   - Prevents SQL injection via parameterized queries
   - Sanitizes user input

2. **Error Handling**
   - Try-catch blocks for database operations
   - Graceful fallbacks if queries fail

---

## 10. How to Explain to Faculty

### If Asked: "Is this real AI?"

**Answer:**
"This is a **rule-based expert system** that simulates AI behavior. It uses keyword pattern matching rather than machine learning. While it's not true AI in the machine learning sense, it provides intelligent, automated recommendations based on predefined medical knowledge rules."

### If Asked: "How does it work?"

**Answer:**
"1. User enters symptoms as text
2. System normalizes input to lowercase
3. Compares input against a predefined symptom-to-specialization mapping table
4. Matches keywords using substring search
5. Aggregates matched specializations
6. Queries database for doctors with matching specializations
7. Returns predictions and doctor recommendations"

### If Asked: "What algorithm does it use?"

**Answer:**
"The core algorithm is **linear keyword pattern matching**:
- Time Complexity: O(n × m) where n = number of keywords, m = input length
- Uses JavaScript's `includes()` method for substring matching
- Implements priority-based severity assessment
- Uses Set data structure for efficient specialization deduplication"

### If Asked: "Why not use Machine Learning?"

**Answer:**
"Machine learning would require:
- Large labeled medical datasets
- Training time and computational resources
- Continuous retraining
- More complex deployment

Our rule-based approach is:
- ✅ Faster to implement
- ✅ More transparent (explainable)
- ✅ No training data needed
- ✅ Predictable and debuggable
- ✅ Suitable for MVP/prototype stage

For production, we could enhance it with ML later."

### If Asked: "What are the technical challenges?"

**Answer:**
"1. **Keyword Ambiguity**: Same symptom can have multiple names
2. **Context Understanding**: Can't understand symptom relationships
3. **Scalability**: Adding new symptoms requires code changes
4. **Accuracy**: Limited to predefined patterns
5. **Medical Accuracy**: Requires medical expert validation"

---

## 11. Code Structure

### Frontend Files
- `symptom-checker.html` - UI interface
- `symptom-checker.js` - Client-side logic

### Backend Files
- `server/index.js` - API endpoint (line ~957)

### Key Functions

**Frontend:**
- `setLoadingState()` - UI feedback
- `displayDoctors()` - Render doctor cards
- `bookAppointment()` - Navigate to booking

**Backend:**
- Symptom matching loop
- Severity assessment logic
- Database query construction
- Response formatting

---

## 12. Future Enhancements (For Discussion)

### Possible Improvements

1. **NLP Integration**
   - Use natural language processing for better understanding
   - Handle synonyms and variations

2. **Machine Learning**
   - Train model on medical symptom data
   - Improve accuracy over time

3. **Symptom Scoring**
   - Confidence scores for matches
   - Weighted recommendations

4. **Medical Knowledge Base**
   - Integration with medical databases
   - More comprehensive symptom coverage

5. **Multi-language Support**
   - Handle symptoms in different languages

---

## 13. Testing the System

### Test Cases

1. **Single Symptom**: "I have a cough"
   - Should match: cough
   - Should suggest: Pulmonology, General Practice

2. **Multiple Symptoms**: "cough, fever, and chest pain"
   - Should match: cough, fever, chest pain
   - Should prioritize: high severity (chest pain)

3. **No Match**: "I feel tired"
   - Should default: General Practice
   - Should show: General practitioners

4. **Edge Cases**:
   - Empty input → Validation error
   - Very long input → Handled
   - Special characters → Sanitized

---

## 14. Performance Metrics

### Response Time
- **Expected**: < 500ms (database query + processing)
- **Bottleneck**: Database query (depends on doctor count)

### Scalability
- **Current**: Handles ~1000 doctors efficiently
- **Limitation**: Linear search through symptom map
- **Optimization**: Could use hash map for O(1) lookup

### Accuracy
- **Keyword Match**: 100% for exact keywords
- **Medical Accuracy**: Depends on mapping quality
- **Coverage**: ~15 common symptoms

---

## 15. Summary for Presentation

### What It Is
A rule-based expert system that analyzes symptoms using keyword matching and recommends appropriate doctors.

### How It Works
1. User inputs symptoms
2. System matches keywords against medical knowledge base
3. Identifies relevant medical specializations
4. Queries database for matching doctors
5. Returns predictions and recommendations

### Technology
- **Frontend**: JavaScript, HTML, CSS
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Algorithm**: Keyword pattern matching

### Key Features
- ✅ Fast response time
- ✅ Explainable results
- ✅ No training required
- ✅ Easy to maintain
- ⚠️ Limited to predefined patterns

---

## 16. Sample Questions & Answers

**Q: What programming languages are used?**
A: JavaScript (both frontend and backend), SQL for database queries.

**Q: What data structures are used?**
A: Arrays, Objects, Sets (for deduplication), and database tables.

**Q: How accurate is it?**
A: 100% accurate for keyword matching, but medical accuracy depends on the quality of the symptom-to-specialization mapping.

**Q: Can it learn?**
A: No, it's a static rule-based system. It doesn't learn from data.

**Q: What's the time complexity?**
A: O(n × m) for keyword matching, where n = number of keywords, m = input length. Database query is O(k) where k = number of doctors.

**Q: How would you improve it?**
A: Add NLP for better text understanding, implement ML for pattern learning, expand symptom database, add confidence scoring.

---

This documentation covers everything you need to know to explain the system to your faculty! 📚







