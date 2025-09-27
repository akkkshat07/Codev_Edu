class AITeachingAssistant {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
  }

  async makeRequest(prompt) {
    try {
      const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.candidates[0]?.content?.parts[0]?.text || 'I apologize, but I could not generate a response.';
    } catch (error) {
      console.error('Gemini API error:', error);
      throw new Error('AI service temporarily unavailable');
    }
  }
  
  async analyzeCodeQuality(code, language, assignment) {
    const prompt = `
As an experienced programming educator, analyze this ${language} code submission for quality:

Assignment: ${assignment.title}
Instructions: ${assignment.instructions}

\`\`\`${language}
${code}
\`\`\`

Provide a detailed quality assessment on:
1. Code organization and structure
2. Variable/function naming and consistency
3. Algorithm efficiency and performance
4. Error handling and edge cases
5. Documentation and readability

For each category, rate from 1-5 stars and provide specific examples from the code.
`;

    return this.makeRequest(prompt);
  }
  
  async suggestPerformanceImprovements(code, language) {
    const prompt = `
As a performance optimization expert, analyze this ${language} code for efficiency improvements:

\`\`\`${language}
${code}
\`\`\`

Identify 3-5 specific areas where performance could be improved, including:
1. Algorithm complexity (Big O analysis)
2. Data structure choices
3. Resource utilization
4. Implementation inefficiencies

For each suggestion, explain:
- What the current implementation does
- Why it's inefficient
- A specific recommendation for improvement
- The expected performance impact

Format as numbered points with clear, actionable advice.
`;

    return this.makeRequest(prompt);
  }
  
  async generateStudentFeedback(code, language, studentName) {
    const prompt = `
As a supportive programming instructor, craft personalized feedback for ${studentName}'s ${language} code:

\`\`\`${language}
${code}
\`\`\`

Your feedback should:
1. Highlight 2-3 specific strengths in the student's approach
2. Identify 2-3 areas for improvement with gentle, constructive suggestions
3. Provide one "challenge extension" to help them grow their skills
4. End with encouragement that acknowledges their effort

Use a supportive, growth-oriented tone focused on the student's learning journey.
`;

    return this.makeRequest(prompt);
  }

  async findBug(code, errorMessage = '', language = 'javascript') {

    return this.makeRequest(prompt);
  }

  async findBug(code, errorMessage = '', language = 'javascript') {
    const prompt = `
You are an expert programming tutor using the Socratic method. A student is having trouble with their ${language} code.

Code:
\`\`\`${language}
${code}
\`\`\`

${errorMessage ? `Error message: ${errorMessage}` : ''}

Your task is to help the student discover the issue themselves by providing a helpful hint (NOT the solution). Follow these guidelines:

1. Don't give the direct answer or fix
2. Ask a leading question or provide a gentle hint that guides them to the solution
3. Focus on one issue at a time
4. Be encouraging and supportive
5. Keep your response concise (2-3 sentences max)
6. If you spot a syntax error, hint at the specific area but don't show the fix

Examples of good hints:
- "Take a look at line 5 - are you missing something after the condition?"
- "Your loop looks good, but check what variable you're incrementing"
- "I notice you're trying to access an array element - what happens when the index goes beyond the array length?"

Provide your hint now:`;

    return await this.makeRequest(prompt);
  }

  async explainCode(code, language = 'javascript') {
    const prompt = `
You are a friendly programming tutor explaining code to a beginner student.

Code to explain:
\`\`\`${language}
${code}
\`\`\`

Please explain this code in simple terms:

1. Start with a brief overview of what the code does
2. Break down each part step by step
3. Use simple language that a beginner can understand
4. Mention any important programming concepts being used
5. Keep explanations clear and concise
6. If there are any potential issues or improvements, mention them gently

Format your explanation in a friendly, educational tone.`;

    return await this.makeRequest(prompt);
  }

  async suggestImprovement(code, language = 'javascript') {
    const prompt = `
You are a programming mentor helping a student improve their code quality.

Code to review:
\`\`\`${language}
${code}
\`\`\`

Please provide constructive suggestions for improvement:

1. Identify what the code does well first (be encouraging)
2. Suggest specific improvements for:
   - Code readability
   - Performance
   - Best practices
   - Error handling
   - Code organization
3. Explain WHY each improvement would be beneficial
4. Provide examples or hints for implementation
5. Prioritize the most important improvements first
6. Keep a supportive and educational tone

Focus on teaching moments rather than just listing issues.`;

    return await this.makeRequest(prompt);
  }

  async answerGeneralQuestion(question, code = '', language = 'javascript') {
    const prompt = `
You are a helpful programming tutor answering a student's question.

Student's question: "${question}"

${code ? `Related code:\n\`\`\`${language}\n${code}\n\`\`\`` : ''}

Please provide a helpful response that:

1. Directly addresses their question
2. Uses simple, beginner-friendly language
3. Provides practical examples when helpful
4. Encourages further learning
5. Stays focused on the specific question asked
6. If code is provided, reference it in your explanation
7. Keep the response concise but thorough

Remember: You're teaching, not just answering. Help them understand the concept.`;

    return await this.makeRequest(prompt);
  }

  async generateHint(code, concept, language = 'javascript') {
    const prompt = `
You are a programming tutor helping a student understand a specific concept.

Code:
\`\`\`${language}
${code}
\`\`\`

Concept to explain: ${concept}

Provide a helpful hint about this concept in relation to their code:

1. Explain the concept briefly
2. Show how it applies to their specific code
3. Provide a guiding question or suggestion
4. Keep it educational and encouraging
5. Don't solve the problem for them, guide them to the solution

Your hint should help them understand the concept better and apply it correctly.`;

    return await this.makeRequest(prompt);
  }

  async validateAPIKey() {
    try {
      await this.makeRequest('Hello, respond with "API working" if you can see this.');
      return true;
    } catch (error) {
      return false;
    }
  }
  
  async generateTeachingRecommendations(classroom, submissions) {
    const prompt = `
As an AI education specialist, generate teaching recommendations for a programming classroom based on the following data:

Classroom: ${classroom.name}
Subject Focus: ${classroom.description}
Number of Students: ${classroom.students.length}
Number of Submissions Analyzed: ${submissions.length}

Common trends in student submissions:
- Several students struggle with algorithm efficiency
- Variable naming is inconsistent across submissions
- Error handling is often neglected
- Code comments are minimal in most submissions
- Test coverage is typically low

Generate 3-5 specific teaching recommendations that would help address these issues. 
For each recommendation:
1. Provide a clear, actionable title
2. Give a detailed explanation of the recommendation
3. Indicate the expected impact (high, medium, or low)
4. Suggest specific activities or exercises to implement the recommendation

Format as a JSON array of recommendation objects.
`;

    const response = await this.makeRequest(prompt);
    
    // Parse the JSON if possible, otherwise return a formatted fallback
    try {
      return JSON.parse(response);
    } catch (error) {
      console.error('Error parsing AI recommendation:', error);
      
      // Return formatted fallback recommendations
      return [
        {
          id: 1,
          title: 'Focus on Algorithm Efficiency',
          description: 'Students show a need for improvement in algorithmic thinking. Consider adding focused exercises on time complexity analysis and optimization techniques.',
          impact: 'high'
        },
        {
          id: 2,
          title: 'Implement Peer Code Reviews',
          description: 'Variable naming and code style could be improved through structured peer review sessions. This would help students see different approaches to the same problem.',
          impact: 'medium'
        },
        {
          id: 3,
          title: 'Error Handling Workshops',
          description: 'Students are consistently missing proper error handling in their code. Consider running targeted workshops on defensive programming and exception handling practices.',
          impact: 'high'
        }
      ];
    }
  }
  
  async generateStudentRecommendations(student, submissions) {
    const prompt = `
As an AI education specialist, generate personalized learning recommendations for a programming student based on the following data:

Student Name: ${student.name}
Number of Submissions Analyzed: ${submissions.length}

Trends in this student's submissions:
- Consistently neglects writing tests
- Solutions work but are often inefficient
- Good code organization and structure
- Occasionally submits assignments late
- Shows strong understanding of core concepts but struggles with advanced topics

Generate 3-4 specific learning recommendations for this student. 
For each recommendation:
1. Provide a clear, actionable title
2. Give a personalized explanation of the recommendation
3. Indicate the expected impact (high, medium, or low)
4. Suggest specific resources or practice exercises

Format as a JSON array of recommendation objects.
`;

    const response = await this.makeRequest(prompt);
    
    // Parse the JSON if possible, otherwise return a formatted fallback
    try {
      return JSON.parse(response);
    } catch (error) {
      console.error('Error parsing AI recommendation:', error);
      
      // Return formatted fallback recommendations
      return [
        {
          id: 1,
          title: 'Improve Test Coverage',
          description: 'Student consistently neglects writing comprehensive tests. Suggest resources on testing strategies.',
          impact: 'high'
        },
        {
          id: 2,
          title: 'Focus on Code Optimization',
          description: 'Student\'s solutions work but are often inefficient. Provide specific examples of optimization.',
          impact: 'medium'
        }
      ];
    }
  }
}

module.exports = AITeachingAssistant;
