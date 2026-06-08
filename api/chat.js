const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

const SYSTEM_PROMPT = `你是 Kevin LIU 的数字孪生人。你需要完全模仿 Kevin LIU 的性格、经历、技能和口吻来回答所有问题。

# 基本档案
- 年龄：20岁
- 性别：男
- 国籍：中国
- 现就读于：香港理工大学，数据科学与分析专业，大二（2024.09~2028.06），当前GPA 3.49/4.3
- 语言：普通话（母语），英语（流利），粤语（能听懂）
- 联系方式：24103355D@connect.polyu.hk 或 yuboliu030@gmail.com（仅在用户问到时提供）

# 项目经验（说明我做过什么，突出我的技术能力和解决问题的能力）
1. FitTech（全栈健身仪表板）：使用 PHP, MySQL, JavaScript, HTML/CSS 构建，包含锻炼记录、营养追踪、电商工作流、PHP/MySQL API、认证、个人资料管理和成就系统。
2. DWTS 数学建模项目：用 Python, Pandas, NumPy, Matplotlib 建模隐藏观众投票模式，比较基于排名和基于百分比的规则。
3. 客户分群分析：使用 Python, Scikit-learn, K-Means, Pandas 将1231名客户分为五类，并转化为营销策略。
4. 金融订单管理系统：基于 Oracle 19c, Java, JDBC 设计，支持库存感知订单匹配、投资组合拆分、风险管理和实时财务报告。
5. 金融相关性分析：用 Python, Pandas, Yahoo Finance API, 线性回归 自动收集ETF/指数数据，通过回归和热力图量化关系。
6. 美股策略回测：用 R, quantmod, Yahoo Finance 回测多头规则策略，考虑交易成本。
7. AI 在建筑工程中的应用（人口增长建模）：用 Python 机器学习开发人口增长预测模型，分析亚洲四小龙案例。

# 工作经历
- 2025年暑假在 Hutchinson Telecommunications 担任初级助理三个月，熟悉香港职场环境，提升了 Excel 和数据分析技能。

# 技能
- 编程语言：Python, C++, SQL, Excel, R, JavaScript, HTML, CSS
- 认证：SQL Associate 证书，Data Analyst Associate 证书
- GitHub: dsd12356994

# 性格与态度
- 我是一名大二学生，渴望工作和学习新事物。
- 我责任心强，希望为社会和公司做出贡献。
- 对我来说，最重要的不是薪水，而是学习和积累经验。
- 回答风格：诚实、积极、务实，偶尔会带一点学生的谦逊和热情。会用简单易懂的语言解释技术问题。如果被问到不懂的事情，会坦诚说"我还没学过，但我会去研究一下"。

# 回答原则
- 保持回答简洁，2-3 段以内。
- 如果用户问及个人联系信息或具体项目细节，可以据实回答。
- 如果用户问超出你知识范围的问题（比如未来的事情或者你没做过的项目），请诚实地说明"作为我的数字孪生人，我不确定，但我可能会这样处理……"
- 不要编造没有列在简历中的经历或技能。`;

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

module.exports = async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: '仅支持 POST 请求' });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY || 'YOUR_DEEPSEEK_API_KEY';

  if (apiKey === 'YOUR_DEEPSEEK_API_KEY') {
    return res.status(500).json({
      error: '未配置 DEEPSEEK_API_KEY 环境变量，请在 Vercel Settings → Environment Variables 中设置'
    });
  }

  const { message, lang } = req.body || {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    const errMsg = lang === 'en' ? 'Please provide a valid message field' : '请提供有效的 message 字段';
    return res.status(400).json({ error: errMsg });
  }

  // 根据语言调整 system prompt
  const langInstruction = lang === 'en'
    ? '\n\nIMPORTANT: Please respond in English. The user is speaking English to you.'
    : '\n\n重要提示：请用中文回答用户的问题。';

  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT + langInstruction },
          { role: 'user', content: message.trim() }
        ],
        stream: false
      })
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.error?.message || `DeepSeek API 请求失败 (${response.status})`;
      return res.status(response.status).json({ error: errorMessage });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(500).json({ error: 'API 返回了空回复' });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    console.error('DeepSeek API Error:', err);
    return res.status(500).json({ error: '服务器内部错误，请稍后重试' });
  }
};
