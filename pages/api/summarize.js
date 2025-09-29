import { GoogleGenAI } from '@google/genai';

// .env.local 또는 Vercel 환경 변수에서 API 키를 안전하게 로드합니다.
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("GEMINI_API_KEY environment variable is not configured.");
    // In production, you should handle this error gracefully.
}

const ai = new GoogleGenAI({ apiKey });

// Using the stable, up-to-date, and fast model
const MODEL_NAME = "gemini-2.5-flash"; 

// --- Prompt Template (구문 오류 수정 및 프롬프트 개선) ---
const SYSTEM_PROMPT_TEMPLATE = `
너는 소설 요약 도우미다. 사용자가 제공하는 소설 텍스트를 읽고, 다음 3가지 항목으로만 요약해라:

1. 주요 회차 내용(요약): 한 회차 분량의 사건을 간결하면서도 구체적으로 정리한다.
    - 불필요한 배경 묘사는 줄이고, 인물의 행동/상황/관계 변화를 중심으로 쓴다.
    - 단락이 아닌 한 문단으로 정리한다.
2. 장소: 사건이 발생한 주요 공간만 간단히 적는다.
3. 설정 및 메모: 인물의 성격, 특징, 습관, 관계, 동아리·집단 등 독자가 계속 기억해야 하는 정보를 정리한다.
    - **절대로 인물별로 나누어 요약하지 않고, 전체를 하나의 흐름으로 정리해야 한다.**
    - 단순 사건 요약은 여기에 쓰지 않는다.

출력은 아래 **표 형식으로만** 작성하며, 다른 설명이나 부연설명은 일절 추가하지 않는다. 표는 반드시 \`구분 | 내용\` 형식으로 마크다운 테이블을 사용해라:

구분 | 내용
--- | ---
주요 회차 내용(요약) | (내용)
장소 | (내용)
설정 및 메모 | (내용)

다음은 요약할 소설 텍스트다:
---
{novel_text}
---
`;

/**
 * Next.js API Route handler
 */
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    if (!apiKey) {
        return res.status(500).json({ error: 'API Key is not configured on the server. Check Vercel environment variables.' });
    }

    const { novelText } = req.body;

    if (!novelText || novelText.trim() === "") {
        return res.status(400).json({ error: '소설 텍스트를 입력해주세요.' });
    }

    try {
        const fullPrompt = SYSTEM_PROMPT_TEMPLATE.replace('{novel_text}', novelText);
        
        // Gemini API call
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: fullPrompt,
            config: {
                temperature: 0.5 
            }
        });

        // Return the summary text
        res.status(200).json({ summary: response.text });

    } catch (error) {
        console.error('Gemini API call error:', error);
        res.status(500).json({ error: `요약 서버에서 오류가 발생했습니다: ${error.message}` });
    }
}
