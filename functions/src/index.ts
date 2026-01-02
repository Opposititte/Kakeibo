import * as functions from 'firebase-functions';

// Gemini API Configuration
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL_NAME = 'gemini-3-flash-preview';

interface FinancialData {
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
    topExpenseCategories: { category: string; amount: number }[];
    topIncomeCategories: { category: string; amount: number }[];
    currency: string;
    locale: string;
}

interface AIAdviceResponse {
    advice: string;
    tips: string[];
    score: number;
    summary: string;
}

export const getFinancialAdvice = functions.https.onCall(
    async (request: functions.https.CallableRequest<FinancialData>): Promise<AIAdviceResponse> => {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new functions.https.HttpsError(
                'failed-precondition',
                'Gemini API key is not configured. Set GEMINI_API_KEY in Firebase environment.'
            );
        }

        const data = request.data;
        if (!data) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'Financial data is required.'
            );
        }

        const url = `${GEMINI_API_BASE}/${MODEL_NAME}:generateContent?key=${apiKey}`;

        const expenseSummary = data.topExpenseCategories
            .map((c: { category: string; amount: number }) => `${c.category}: ${c.amount}`)
            .join(', ');
        const incomeSummary = data.topIncomeCategories
            .map((c: { category: string; amount: number }) => `${c.category}: ${c.amount}`)
            .join(', ');

        const prompt = `You are a friendly and helpful personal finance advisor analyzing a user's financial data.

Financial Summary:
- Total Income: ${data.totalIncome} ${data.currency}
- Total Expenses: ${data.totalExpenses} ${data.currency}
- Net Balance: ${data.netBalance} ${data.currency}
- Top Expense Categories: ${expenseSummary || 'None recorded'}
- Top Income Categories: ${incomeSummary || 'None recorded'}

Please analyze this financial data and respond with ONLY a JSON object in this exact format:
{
  "score": <number from 0-100 representing financial health>,
  "summary": "<one sentence summary of their financial situation>",
  "advice": "<2-3 paragraphs of personalized financial advice>",
  "tips": ["<tip 1>", "<tip 2>", "<tip 3>"]
}

Guidelines:
- Score 80-100 = Excellent financial health
- Score 60-79 = Good, but room for improvement
- Score 40-59 = Needs attention
- Score below 40 = Requires immediate action
- Give actionable, specific tips based on their spending patterns
- Be encouraging and supportive in your tone
- If net balance is positive, praise their savings habit
- If net balance is negative, focus on constructive solutions
- Return ONLY the JSON, no markdown or extra text`;

        const requestBody = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 2048,
            },
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Gemini API Error:', response.status, errorText);
                throw new functions.https.HttpsError(
                    'internal',
                    `Gemini API error: ${response.status}`
                );
            }

            const result = await response.json();
            const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!responseText) {
                throw new functions.https.HttpsError(
                    'internal',
                    'No response from Gemini API'
                );
            }

            // Clean and parse JSON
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

            const parsed = JSON.parse(cleanedResponse);

            return {
                score: typeof parsed.score === 'number' ? parsed.score : 50,
                summary: parsed.summary || 'Analysis complete.',
                advice: parsed.advice || 'Unable to generate detailed advice.',
                tips: Array.isArray(parsed.tips) ? parsed.tips : [],
            };
        } catch (error) {
            console.error('Error calling Gemini:', error);
            if (error instanceof functions.https.HttpsError) {
                throw error;
            }
            throw new functions.https.HttpsError(
                'internal',
                'Failed to get AI advice. Please try again.'
            );
        }
    }
);
