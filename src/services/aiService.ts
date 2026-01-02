// Gemini API Configuration - Direct client-side calls
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL_NAME = 'gemini-3-flash-preview';

export type StrictnessLevel = 'mild' | 'spicy' | 'extra-spicy';

export interface FinancialData {
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
    topExpenseCategories: { category: string; amount: number }[];
    topIncomeCategories: { category: string; amount: number }[];
    currency: string;
    locale: string;
    goal?: string;
    strictness?: StrictnessLevel;
}

export interface AIAdviceResponse {
    score: number;
    summary: string;
    currentStatus: string;
    futureOutlook: string;
    actionPlan: string;
    tips: string[];
    encouragement: string;
}

// Helper to call Gemini API
const callGemini = async (prompt: string): Promise<string> => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
        throw new Error('Gemini API key is not configured. Add VITE_GEMINI_API_KEY to your .env file.');
    }

    const url = `${GEMINI_API_BASE}/${MODEL_NAME}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.4,
                maxOutputTokens: 3000,
            },
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('Gemini API Error:', response.status, errorText);
        throw new Error(`Gemini API error: ${response.status}`);
    }

    const result = await response.json();
    const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
        throw new Error('No response from Gemini API');
    }

    return responseText;
};

// Parse JSON from Gemini response
const parseGeminiJson = <T>(responseText: string): T => {
    let cleanedResponse = responseText.trim();
    cleanedResponse = cleanedResponse
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

    const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        cleanedResponse = jsonMatch[0];
    }

    return JSON.parse(cleanedResponse);
};

// Strictness level prompts
const getStrictnessPrompt = (level: StrictnessLevel): string => {
    switch (level) {
        case 'mild':
            return `EVALUATION STYLE: 🌸 NORMAL (Gentle & Encouraging)
Be very generous and supportive! Focus on positives.

Scoring (be kind!):
- 85-100: Any positive savings = wonderful!
- 70-84: Breaking even = you're doing great!
- 55-69: Just tracking expenses = amazing start!
- 50-54: Only for serious overspending

Tone: Be their biggest cheerleader. Celebrate small wins. Use warm, supportive language.`;

        case 'spicy':
            return `EVALUATION STYLE: 🌶️ SPICY (Balanced & Honest)
Be honest but constructive. Balance praise with real feedback.

Scoring (balanced):
- 80-100: Strong savings (20%+ of income)
- 60-79: Positive savings, room to grow
- 40-59: Breaking even or small shortfall
- 20-39: Significant overspending

Tone: Be a trusted friend who tells the truth kindly. Acknowledge achievements, but don't sugarcoat areas needing work.`;

        case 'extra-spicy':
            return `EVALUATION STYLE: 🔥 ABNORMAL (Strict & Direct)
Be brutally honest. No sugarcoating. Real talk only.

Scoring (strict):
- 90-100: Exceptional (30%+ savings rate)
- 70-89: Good (20%+ savings rate)
- 50-69: Mediocre (10%+ savings rate)
- 30-49: Poor (any savings)
- 0-29: Critical (negative savings)

Tone: Be a tough-love coach. Direct, blunt, no excuses. Push them to be better. Still constructive, but don't hold back.`;
    }
};

// Main AI Advice with integrated future simulation
export const getFinancialAdvice = async (
    data: FinancialData
): Promise<AIAdviceResponse> => {
    const expenseSummary = data.topExpenseCategories
        .map((c) => `${c.category}: ${c.amount}`)
        .join(', ');
    const incomeSummary = data.topIncomeCategories
        .map((c) => `${c.category}: ${c.amount}`)
        .join(', ');

    const hasGoal = data.goal && data.goal.trim() !== '';
    const goalSection = hasGoal
        ? `User's Financial Goal: "${data.goal}"`
        : 'User has no specific goal - provide general financial health evaluation.';

    const strictness = data.strictness || 'mild';
    const strictnessPrompt = getStrictnessPrompt(strictness);

    const prompt = `You are a financial advisor helping users understand their "Distance from Their Future" - how aligned their current finances are with where they want to be.

${strictnessPrompt}

Financial Data:
- Monthly Income: ${data.totalIncome} ${data.currency}
- Monthly Expenses: ${data.totalExpenses} ${data.currency}  
- Monthly Savings: ${data.netBalance} ${data.currency}
- Top Expenses: ${expenseSummary || 'None recorded'}
- Top Income: ${incomeSummary || 'None recorded'}

${goalSection}

Analyze this data and respond with a JSON object. Include a FUTURE SIMULATION - you decide the appropriate timeframe based on their situation.

{
  "score": <number based on strictness level above>,
  "summary": "<one sentence about their situation - match the tone to strictness level>",
  "currentStatus": "<2-3 sentences analyzing current situation>",
  "futureOutlook": "<2-3 sentences predicting future. Be specific with numbers and timeframes.>",
  "actionPlan": "<2-3 sentences with specific actions>",
  "tips": ["<tip 1>", "<tip 2>", "<tip 3>"],
  "encouragement": "<1-2 sentences of encouragement matching the strictness tone>"
}

Return ONLY JSON.`;

    const responseText = await callGemini(prompt);
    const parsed = parseGeminiJson<{
        score?: number;
        summary?: string;
        currentStatus?: string;
        futureOutlook?: string;
        actionPlan?: string;
        tips?: string[];
        encouragement?: string;
    }>(responseText);

    return {
        score: typeof parsed.score === 'number' ? parsed.score : 50,
        summary: parsed.summary || 'Analysis complete.',
        currentStatus: parsed.currentStatus || '',
        futureOutlook: parsed.futureOutlook || '',
        actionPlan: parsed.actionPlan || '',
        tips: Array.isArray(parsed.tips) ? parsed.tips : [],
        encouragement: parsed.encouragement || '',
    };
};
