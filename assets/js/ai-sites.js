(function () {
  'use strict';

  var CATEGORIES = [
    {
      name: '对话与助手',
      sites: [
        { name: 'ChatGPT', url: 'https://chatgpt.com', desc: 'OpenAI 对话助手，问答、写作与多模态生成。', icon: 'assets/media/ai/chatgpt.png', mark: 'GPT', hue: 160 },
        { name: 'Claude', url: 'https://claude.ai', desc: 'Anthropic 助手，长文本写作与代码分析。', icon: 'assets/media/ai/claude.png', mark: 'C', hue: 20 },
        { name: 'Gemini', url: 'https://gemini.google.com', desc: 'Google 多模态助手，整合搜索与办公套件。', icon: 'assets/media/ai/gemini.png', mark: 'G', hue: 217 },
        { name: 'DeepSeek', url: 'https://www.deepseek.com', desc: '深度求索对话模型，推理与编程表现突出。', icon: 'assets/media/ai/deepseek.png', mark: 'DS', hue: 230 },
        { name: 'Kimi', url: 'https://kimi.moonshot.cn', desc: '月之暗面助手，长文本阅读与资料整理。', icon: 'assets/media/ai/kimi.png', mark: 'K', hue: 260 },
        { name: '豆包', url: 'https://www.doubao.com', desc: '字节跳动 AI 助手，对话、写作与图片生成。', icon: 'assets/media/ai/doubao.png', mark: '豆', hue: 225 },
        { name: '文心一言', url: 'https://yiyan.baidu.com', desc: '百度大模型助手，中文问答与内容创作。', icon: 'assets/media/ai/yiyan.png', mark: '文', hue: 235 },
        { name: '通义千问', url: 'https://tongyi.aliyun.com', desc: '阿里大模型助手，办公与文档处理。', icon: 'assets/media/ai/tongyi.png', mark: '通', hue: 245 },
        { name: '智谱清言', url: 'https://chatglm.cn', desc: '智谱 AI 助手，通用问答与智能体。', icon: 'assets/media/ai/chatglm.png', mark: '智', hue: 250 },
        { name: '腾讯元宝', url: 'https://yuanbao.tencent.com', desc: '腾讯 AI 助手，接入混元与 DeepSeek。', icon: 'assets/media/ai/yuanbao.png', mark: '元', hue: 210 }
      ]
    },
    {
      name: '编程开发',
      sites: [
        { name: 'GitHub Copilot', url: 'https://github.com/features/copilot', desc: 'GitHub 官方 AI 编程助手，补全与对话。', icon: 'assets/media/ai/copilot.png', mark: 'CP', hue: 200 },
        { name: 'Cursor', url: 'https://cursor.com', desc: 'AI 优先的代码编辑器，整库理解与改写。', icon: 'assets/media/ai/cursor.png', mark: 'C', hue: 220 },
        { name: 'Windsurf', url: 'https://windsurf.com', desc: 'AI 原生 IDE，Agent 式多文件开发。', icon: 'assets/media/ai/windsurf.png', mark: 'W', hue: 175 },
        { name: 'v0', url: 'https://v0.dev', desc: 'Vercel 的 AI 界面生成器，自然语言出页面。', icon: 'assets/media/ai/v0.png', mark: 'v0', hue: 265 },
        { name: 'Bolt', url: 'https://bolt.new', desc: '浏览器内 AI 全栈应用生成与部署。', icon: 'assets/media/ai/bolt.png', mark: 'B', hue: 210 },
        { name: 'Lovable', url: 'https://lovable.dev', desc: '对话式生成 Web 应用，前后端一体。', icon: 'assets/media/ai/lovable.png', mark: 'L', hue: 5 },
        { name: 'Replit', url: 'https://replit.com', desc: '在线 IDE，内置 AI 助手与一键部署。', icon: 'assets/media/ai/replit.png', mark: 'R', hue: 24 }
      ]
    },
    {
      name: '图像与设计',
      sites: [
        { name: 'Midjourney', url: 'https://www.midjourney.com', desc: '高质量 AI 绘画，风格化出图与放大。', icon: 'assets/media/ai/midjourney.png', mark: 'MJ', hue: 250 },
        { name: 'Stable Diffusion', url: 'https://stability.ai', desc: 'Stability AI 开源图像生成模型平台。', icon: 'assets/media/ai/stability.png', mark: 'SD', hue: 265 },
        { name: 'Ideogram', url: 'https://ideogram.ai', desc: '擅长文字排版的 AI 生图工具。', icon: 'assets/media/ai/ideogram.png', mark: 'Id', hue: 15 },
        { name: 'Recraft', url: 'https://www.recraft.ai', desc: '面向设计的矢量与位图 AI 生成。', icon: 'assets/media/ai/recraft.png', mark: 'R', hue: 280 },
        { name: 'Adobe Firefly', url: 'https://firefly.adobe.com', desc: 'Adobe 官方生成式图像与设计工具。', icon: 'assets/media/ai/firefly.png', mark: 'FF', hue: 355 },
        { name: '即梦', url: 'https://jimeng.jianying.com', desc: '剪映出品的 AI 图片与视频创作。', icon: 'assets/media/ai/jimeng.png', mark: '梦', hue: 330 },
        { name: 'LiblibAI', url: 'https://www.liblib.art', desc: '国内 Stable Diffusion 模型与作品社区。', icon: 'assets/media/ai/liblib.png', mark: 'LL', hue: 260 }
      ]
    },
    {
      name: '视频与音频',
      sites: [
        { name: 'Runway', url: 'https://runwayml.com', desc: 'AI 视频生成与编辑平台。', icon: 'assets/media/ai/runway.png', mark: 'R', hue: 210 },
        { name: 'Pika', url: 'https://pika.art', desc: '文本或图片生成短视频。', icon: 'assets/media/ai/pika.png', mark: 'P', hue: 48 },
        { name: 'Luma', url: 'https://lumalabs.ai', desc: 'Dream Machine 视频与三维生成。', icon: 'assets/media/ai/luma.png', mark: 'L', hue: 270 },
        { name: '可灵', url: 'https://klingai.kuaishou.com', desc: '快手 AI 视频生成，支持图生视频。', icon: 'assets/media/ai/kling.png', mark: '灵', hue: 20 },
        { name: 'Sora', url: 'https://sora.com', desc: 'OpenAI 视频生成模型。', icon: 'assets/media/ai/sora.png', mark: 'S', hue: 200 },
        { name: 'Suno', url: 'https://suno.com', desc: '文本生成歌曲与配乐。', icon: 'assets/media/ai/suno.png', mark: 'S', hue: 300 },
        { name: 'ElevenLabs', url: 'https://elevenlabs.io', desc: 'AI 语音合成、配音与克隆。', icon: 'assets/media/ai/elevenlabs.png', mark: '11', hue: 190 }
      ]
    },
    {
      name: '搜索与研究',
      sites: [
        { name: 'Perplexity', url: 'https://www.perplexity.ai', desc: '带引用来源的 AI 搜索引擎。', icon: 'assets/media/ai/perplexity.png', mark: 'P', hue: 185 },
        { name: 'Phind', url: 'https://www.phind.com', desc: '面向开发者的技术搜索与问答。', icon: 'assets/media/ai/phind.png', mark: 'Ph', hue: 215 },
        { name: 'NotebookLM', url: 'https://notebooklm.google.com', desc: 'Google 文档阅读与知识问答。', icon: 'assets/media/ai/notebooklm.png', mark: 'N', hue: 220 },
        { name: '秘塔AI搜索', url: 'https://metaso.cn', desc: '中文 AI 搜索，结果结构化呈现。', icon: 'assets/media/ai/metaso.png', mark: '秘', hue: 245 },
        { name: '天工AI', url: 'https://www.tiangong.cn', desc: '昆仑万维 AI 搜索与助手。', icon: 'assets/media/ai/tiangong.png', mark: '天', hue: 235 }
      ]
    },
    {
      name: '办公与写作',
      sites: [
        { name: 'Notion AI', url: 'https://www.notion.com/product/ai', desc: 'Notion 内的写作、总结与知识问答。', icon: 'assets/media/ai/notion.png', mark: 'N', hue: 210 },
        { name: 'Grammarly', url: 'https://www.grammarly.com', desc: '英文写作润色与语法检查。', icon: 'assets/media/ai/grammarly.png', mark: 'G', hue: 165 },
        { name: 'Gamma', url: 'https://gamma.app', desc: 'AI 生成演示文稿与网页。', icon: 'assets/media/ai/gamma.png', mark: 'G', hue: 262 },
        { name: '讯飞星火', url: 'https://xinghuo.xfyun.cn', desc: '科大讯飞大模型助手，办公与学习。', icon: 'assets/media/ai/xinghuo.png', mark: '讯', hue: 215 }
      ]
    }
  ];

  window.DTB = window.DTB || {};
  DTB.aiCategories = CATEGORIES;
})();
