import { GoogleGenAI, Type } from "@google/genai";

const readEnv = (...names: string[]) => {
  const viteEnv = (import.meta as any).env || {};
  const nodeEnv: Record<string, string | undefined> = {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    XIAOMI_API_KEY: process.env.XIAOMI_API_KEY,
    XIAOMI_BASE_URL: process.env.XIAOMI_BASE_URL,
    XIAOMI_MODEL: process.env.XIAOMI_MODEL,
    TENCENT_API_KEY: process.env.TENCENT_API_KEY,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  };
  return names.map((name) => viteEnv[name] || nodeEnv[name]).find(Boolean);
};

const getRequiredEnv = (providerName: string, ...names: string[]) => {
  const value = readEnv(...names);
  if (!value) {
    throw new Error(`${providerName} API Key 未配置，请在环境变量中设置：${names.join(' 或 ')}`);
  }
  return value;
};

const getAI = () => {
  const apiKey = getRequiredEnv('Gemini', 'VITE_GEMINI_API_KEY', 'GEMINI_API_KEY');
  if (!apiKey) {
    throw new Error("Gemini API Key 未配置，请在环境变量中设置。");
  }
  return new GoogleGenAI({ apiKey });
};

const geminiModel = "gemini-3.1-pro-preview";

function extractJSON(text: string) {
  try {
    return JSON.parse(text);
  } catch (e) {
    const match = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
    if (match && match[1]) {
      try {
        return JSON.parse(match[1]);
      } catch (e2) {}
    }
    // Fallback if some pretext exists
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    const firstBracket = text.indexOf('[');
    const lastBracket = text.lastIndexOf(']');
    
    let isArray = false;
    if (firstBracket !== -1 && lastBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
      isArray = true;
    }
    
    try {
      if (isArray) {
        return JSON.parse(text.substring(firstBracket, lastBracket + 1));
      } else {
        return JSON.parse(text.substring(firstBrace, lastBrace + 1));
      }
    } catch (e3) {
      throw new Error("Failed to parse JSON response: " + text);
    }
  }
}

function normalizeArrayResponse(value: any) {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'object') throw new Error('AI 返回格式不正确：期望数组。');
  const values = Object.values(value);
  const firstArray = values.find(Array.isArray);
  if (firstArray) return firstArray;
  for (const item of values) {
    if (item && typeof item === 'object') {
      try {
        return normalizeArrayResponse(item);
      } catch (e) {}
    }
  }
  if ('title' in value || 'topic' in value) return [value];
  throw new Error('AI 返回格式不正确：期望数组。');
}

async function callOpenAICompatible(url: string, model: string, authHeader: string, prompt: string, schema: any) {
  const systemPrompt = `You must respond with valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': authHeader
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('Invalid response from AI provider');
  
  return extractJSON(content);
}

async function callAnthropic(apiKey: string, prompt: string, schema: any) {
  const systemPrompt = `You must respond with valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`;
  
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        { role: 'user', content: prompt + "\n\nPlease output ONLY valid JSON." }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API Error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data.content?.[0]?.text;
  if (!content) throw new Error('Invalid response from Anthropic provider');
  
  return extractJSON(content);
}

async function callAI(prompt: string, schema: any, provider: string = 'xiaomi') {
  if (provider === 'gemini') {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: geminiModel,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    return JSON.parse(response.text);
  } else if (provider === 'tencent') {
    const apiKey = getRequiredEnv('腾讯云混元', 'VITE_TENCENT_API_KEY', 'TENCENT_API_KEY');
    return callOpenAICompatible(
      'https://api.hunyuan.cloud.tencent.com/v1/chat/completions',
      'hunyuan-pro',
      `Bearer ${apiKey}`,
      prompt,
      schema
    );
  } else if (provider === 'openai') {
    const apiKey = getRequiredEnv('OpenAI', 'VITE_OPENAI_API_KEY', 'OPENAI_API_KEY');
    return callOpenAICompatible(
      'https://api.openai.com/v1/chat/completions',
      'gpt-4o',
      `Bearer ${apiKey}`,
      prompt,
      schema
    );
  } else if (provider === 'anthropic') {
    const apiKey = getRequiredEnv('Anthropic', 'VITE_ANTHROPIC_API_KEY', 'ANTHROPIC_API_KEY');
    return callAnthropic(apiKey, prompt, schema);
  } else if (provider === 'xiaomi') {
    const apiKey = getRequiredEnv('小米 MiMo', 'VITE_XIAOMI_API_KEY', 'XIAOMI_API_KEY');
    const baseUrl = readEnv('VITE_XIAOMI_BASE_URL', 'XIAOMI_BASE_URL') || 'https://token-plan-cn.xiaomimimo.com/v1';
    const model = (readEnv('VITE_XIAOMI_MODEL', 'XIAOMI_MODEL') || 'mimo-v2.5-pro').toLowerCase();
    return callOpenAICompatible(
      `${baseUrl.replace(/\/+$/, '')}/chat/completions`,
      model,
      `Bearer ${apiKey}`,
      prompt,
      schema
    );
  }

  throw new Error(`不支持的模型服务商：${provider}`);
}

export async function generateDiagnosis(accountHandle: string, niche: string, apiProvider?: string) {
  const prompt = `你是一位专业的社交媒体增长策略师。
请基于以下信息诊断这个账号：
账号/昵称: "${accountHandle}"
内容赛道/领域: "${niche}"

请直接使用中文回复，并务必具有深度分析能力、建设性和实用性。提供：
1. 一段引人注目的账号人设/定位总结 (summary)。
2. 3个该赛道目前最核心的差异化优势或机会点 (strengths)。
3. 3个许多新手会踩坑的误区或该账号可能的短板 (weaknesses)。
4. 一段高度凝练的阶段性爆发增长策略 (strategy)。`;

  return callAI(prompt, {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING },
      strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
      strategy: { type: Type.STRING },
    },
    required: ["summary", "strengths", "weaknesses", "strategy"]
  }, apiProvider);
}

export async function generateTopics(profileResult: any, apiProvider?: string) {
  const prompt = `基于以下诊断分析：
${JSON.stringify(profileResult)}
请用中文直接给出 4 个具有爆款潜质、且人设契合度高的内容选题切入点。
确保选题接地气、痛点抓得准，并且易于传播。
必须返回 JSON 对象，格式为 {"items":[{"id":"","title":"","score":0,"rationale":"","format":""}]}。`;

  return normalizeArrayResponse(await callAI(prompt, {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        title: { type: Type.STRING },
        score: { type: Type.INTEGER, description: "Viral potential score from 1 to 100" },
        rationale: { type: Type.STRING },
        format: { type: Type.STRING, description: "e.g., Short Video, Carousel, Text Post" }
      },
      required: ["id", "title", "score", "rationale", "format"]
    }
  }, apiProvider));
}

export async function generateContentDraft(topicTitle: string, format: string, apiProvider?: string) {
  const prompt = `你是一位顶尖的文案大师。请用中文为以下选题撰写一篇可直接落地的草稿：
选题："${topicTitle}"
呈现形式："${format}"

请提供以下内容：
1. 一个带有网感和情绪价值的吸睛标题 (title)。
2. 完整的口播脚本或图文正文大纲 (script)。
3. 极具视觉冲击力、适合放在封面上的钩子文案 (coverText)。
4. 5个带流量的精准标签/Hashtag (tags)。
5. 2条用于自己首评破冰、或回复热门评论的“神评论”语料 (comments)。`;

  return callAI(prompt, {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      script: { type: Type.STRING },
      coverText: { type: Type.STRING },
      tags: { type: Type.ARRAY, items: { type: Type.STRING } },
      comments: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ["title", "script", "coverText", "tags", "comments"]
  }, apiProvider);
}

export async function generateCalendar(topics: any[], apiProvider?: string) {
  const prompt = `作为专业社交媒体运营，基于以下选题库：
${JSON.stringify(topics)}
请用中文制定一个科学的 7 天发布排期节奏。其中可以包含几天的调整期/日常花絮/互动选题。
必须返回 JSON 对象，格式为 {"items":[{"day":"","topic":"","format":"","optimalTime":""}]}。`;

  return normalizeArrayResponse(await callAI(prompt, {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        day: { type: Type.STRING, description: "e.g., Day 1, Day 2..." },
        topic: { type: Type.STRING, description: "The content topic or activity" },
        format: { type: Type.STRING },
        optimalTime: { type: Type.STRING }
      },
      required: ["day", "topic", "format", "optimalTime"]
    }
  }, apiProvider));
}

export async function generateReview(calendar: any, apiProvider?: string) {
  const prompt = `请用中文模拟一次账号运营的周复盘会。该账号过去一周执行了以下排期：
${JSON.stringify(calendar)}
请进行沉浸式的模拟数据分析，假定这是一个真实的沙盘推演：指出可能大爆的数据亮点，分析可能扑街的数据漏斗，最后给出 3 个一针见血的下一阶段行动指令。`;

  return callAI(prompt, {
    type: Type.OBJECT,
    properties: {
      performance: { type: Type.STRING },
      nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ["performance", "nextSteps"]
  }, apiProvider);
}
