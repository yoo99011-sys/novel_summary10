# 소설 요약 도우미 (Next.js + Gemini AI)

이 프로젝트는 Next.js와 Vercel Serverless Function을 사용하여 Google Gemini AI의 `gemini-2.5-flash` 모델로 소설 텍스트를 정해진 양식에 따라 요약하는 웹 애플리케이션입니다.

## 🔑 설정 방법

1.  **API 키 설정:**
    * Google AI Studio에서 Gemini API 키를 발급받습니다.
    * 프로젝트 루트에 있는 `.env.local` 파일에 키를 다음과 같이 입력합니다:
        ```
        GEMINI_API_KEY="발급받은_키"
        ```

2.  **종속성 설치:**
    ```bash
    npm install
    # 또는 
    yarn install
    ```

3.  **로컬 개발 서버 실행:**
    ```bash
    npm run dev
    ```

## 🚀 Vercel 배포

Vercel에 배포할 때, 보안을 위해 `.env.local` 파일 대신 Vercel 대시보드에서 환경 변수를 설정해야 합니다.

1.  Vercel 프로젝트 대시보스로 이동합니다.
2.  **Settings (설정) -> Environment Variables (환경 변수)** 섹션으로 이동합니다.
3.  다음 환경 변수를 추가하고 값을 설정합니다:
    * **Name:** `GEMINI_API_KEY`
    * **Value:** `[발급받은 Gemini API 키]`
    * **Environments:** Development, Preview, Production 모두 체크.
