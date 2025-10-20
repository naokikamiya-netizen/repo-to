
import { GoogleGenAI } from "@google/genai";
import { ReportData } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function summarizeReport(reportData: ReportData): Promise<string> {
  const prompt = `
    あなたは、歩行分析インソールのワークショップを主催する理学療法士のアシスタントです。
    受講生が新しい分析アプリケーションを患者に使用した後のフィードバックレポートを提出しました。
    このレポートの要点を簡潔に、構造化して要約してください。各セクションから重要な情報を抽出し、
    適切な見出しの下に箇条書きで明確にまとめてください。

    --- レポート内容 ---
    提出者: ${reportData.submitterName}
    患者さんの年齢: ${reportData.patientAge}
    主訴: ${reportData.chiefComplaint}
    アプリでフィードバックされた時の患者さんの反応: ${reportData.patientReaction}
    撮影で苦労したこと: ${reportData.filmingDifficulties}
    こんな機能があったらもっと良かった: ${reportData.suggestedFeatures}
    アプリに関するポジティブな感想: ${reportData.positiveFeedback}
    アプリに関するネガティブな感想: ${reportData.negativeFeedback}
    --- レポート終了 ---

    あなたの要約は、ワークショップの講師が受講生の経験とフィードバックを迅速に理解できるように、読みやすく整理されている必要があります。
    要約はMarkdown形式で返してください。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error summarizing report with Gemini:", error);
    throw new Error("フィードバックの要約中にエラーが発生しました。");
  }
}