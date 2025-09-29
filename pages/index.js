import React, { useState, useMemo } from 'react';
import Head from 'next/head';

// Gemini 응답(Markdown Table)을 React/HTML Table로 변환하는 함수
const renderSummaryTable = (markdown) => {
    if (!markdown) return null;

    // 1. Markdown 텍스트를 줄 단위로 분리
    const lines = markdown.trim().split('\n').filter(line => line.trim() !== '');

    // 2. 헤더 구분선 제외 (--- 라인)
    const dataLines = lines.filter(line => !line.startsWith('---'));

    // 3. 데이터 파싱
    // 각 라인을 '|' 기준으로 분리하고, 앞뒤 공백을 제거
    const parsedData = dataLines.map(line => {
        // 첫 번째와 마지막 '|'는 무시하고, 가운데 '|'만 사용
        const parts = line.split('|').map(p => p.trim()).filter(p => p !== '');
        return parts;
    });

    if (parsedData.length < 2) {
        // 표 형식이 아닌 경우 원본 텍스트를 <pre>로 반환
        return <pre className="text-sm overflow-auto">{markdown}</pre>;
    }

    const headers = parsedData[0];
    const rows = parsedData.slice(1);

    return (
        <table className="summary-table w-full">
            <thead>
                <tr className="bg-gray-200">
                    {headers.map((header, index) => (
                        <th key={index} className="p-3 border-b-2 border-gray-300 text-left text-sm font-semibold text-gray-700">
                            {header}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
                        {row.map((cell, cellIndex) => (
                            <td key={cellIndex} 
                                className={`p-3 text-gray-800 align-top 
                                            ${cellIndex === 0 ? 'font-medium bg-gray-50 w-1/4' : 'w-3/4'}`}
                            >
                                {/* 요약 내용은 줄 바꿈을 인식하도록 <p> 태그 사용 */}
                                <p style={{ whiteSpace: 'pre-wrap' }}>{cell}</p>
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

export default function Home() {
    const [novelText, setNovelText] = useState("");
    const [summary, setSummary] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const renderedTable = useMemo(() => renderSummaryTable(summary), [summary]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSummary(null);

        if (novelText.trim() === "") {
            setError("요약할 소설 텍스트를 입력해주세요.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('/api/summarize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ novelText }),
            });

            const data = await response.json();

            if (response.ok) {
                setSummary(data.summary);
            } else {
                setError(data.error || "알 수 없는 요약 오류가 발생했습니다.");
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setError("네트워크 연결 또는 서버 응답에 문제가 있습니다.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container">
            <Head>
                <title>소설 요약 도우미 | Gemini AI (Next.js)</title>
                <link rel="icon" href="/favicon.ico" />
            </Head>

            <main>
                <h1>📚 소설 회차 요약 도우미</h1>
                <p>Gemini AI를 사용하여 소설 텍스트를 정해진 양식대로 요약합니다.</p>

                {error && (
                    <div className="error-message">
                        <strong>오류 발생!</strong> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <textarea
                        value={novelText}
                        onChange={(e) => setNovelText(e.target.value)}
                        placeholder="여기에 소설 텍스트(한 회차 분량)를 입력하세요..."
                        required
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading}>
                        {isLoading ? '요약 중...' : 'AI로 요약하기 🚀'}
                    </button>
                </form>

                {summary && (
                    <div className="result-box">
                        <h2>✨ 요약 결과</h2>
                        <div className="summary-content">
                            {/* 개선된 HTML 테이블 렌더링 */}
                            {renderedTable}
                        </div>
                    </div>
                )}
            </main>

            <style jsx global>{`
                /* Global and Base Styles */
                html, body {
                    padding: 0; margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                    background-color: #f4f7f6; color: #333;
                }
                * { box-sizing: border-box; }
                .container { max-width: 1000px; margin: 40px auto; padding: 0 20px; }
                main { background-color: #fff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); }
                h1 { color: #1a73e8; text-align: center; margin-bottom: 20px; font-weight: 600; }
                p { text-align: center; margin-bottom: 30px; color: #5f6368; }
                /* Form and Buttons */
                form { display: flex; flex-direction: column; gap: 20px; }
                textarea { width: 100%; padding: 15px; border: 1px solid #ccc; border-radius: 8px; font-size: 16px; min-height: 300px; resize: vertical; transition: border-color 0.3s; }
                textarea:focus { border-color: #1a73e8; outline: none; }
                button { padding: 12px 20px; background-color: #1a73e8; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 18px; font-weight: 500; transition: background-color 0.3s; }
                button:hover:not(:disabled) { background-color: #155cb8; }
                button:disabled { background-color: #a0c3ff; cursor: not-allowed; }
                /* Results */
                .result-box { margin-top: 40px; padding: 25px; border-top: 3px solid #1a73e8; background-color: #e8f0fe; border-radius: 8px; }
                h2 { color: #1a73e8; margin-top: 0; border-bottom: 1px solid #1a73e8; padding-bottom: 10px; margin-bottom: 20px; font-weight: 500; text-align: left; }
                .error-message { color: #d93025; background-color: #fce8e6; padding: 15px; border-radius: 8px; border: 1px solid #d93025; margin-bottom: 20px; font-weight: 500; }
                /* Custom Table Style for Summary */
                .summary-table { border-collapse: collapse; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05); background-color: #fff; border-radius: 8px; overflow: hidden; }
                .summary-table th:first-child, .summary-table td:first-child { width: 25%; font-weight: bold; }
                .summary-table td p { margin: 0; line-height: 1.6; }
            `}</style>
        </div>
    );
}
