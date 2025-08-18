
const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'demo-key'
    });
    this.isDemo = !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'demo-key';
  }

  async generateContent(prompt, options = {}) {
    if (this.isDemo) {
      return this.generateDemoContent(prompt, options);
    }

    try {
      const {
        contentType = 'social-post',
        platform = 'general',
        tone = 'professional',
        length = 'medium',
        brandVoice = {},
        targetAudience = 'general'
      } = options;

      const systemPrompt = this.buildSystemPrompt(contentType, platform, tone, brandVoice, targetAudience);
      const userPrompt = this.buildUserPrompt(prompt, contentType, length);

      const completion = await this.client.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: this.getMaxTokens(length),
      });

      const content = completion.choices[0].message.content;
      return this.formatResponse(content, contentType, platform);
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('Failed to generate content');
    }
  }

  async generateContentVariations(baseContent, options = {}) {
    if (this.isDemo) {
      return this.generateDemoVariations(baseContent, options);
    }

    try {
      const { platform, tone, count = 3 } = options;
      const variations = [];

      for (let i = 0; i < count; i++) {
        const completion = await this.client.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: `You are a social media content expert. Create variations of the provided content while maintaining the core message. Adapt for ${platform} platform with a ${tone} tone.`
            },
            {
              role: 'user',
              content: `Create a variation of this content: ${baseContent}`
            }
          ],
          temperature: 0.8,
          max_tokens: 500,
        });

        variations.push({
          id: i + 1,
          content: completion.choices[0].message.content,
          platform,
          tone
        });
      }

      return variations;
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('Failed to generate content variations');
    }
  }

  async generateHashtags(content, options = {}) {
    if (this.isDemo) {
      return this.generateDemoHashtags(content, options);
    }

    try {
      const { platform, industry, count = 10 } = options;

      const completion = await this.client.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: `You are a social media hashtag expert. Generate relevant, trending hashtags for ${platform} platform in the ${industry} industry.`
          },
          {
            role: 'user',
            content: `Generate ${count} relevant hashtags for this content: ${content}`
          }
        ],
        temperature: 0.6,
        max_tokens: 200,
      });

      const hashtagText = completion.choices[0].message.content;
      return this.parseHashtags(hashtagText);
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('Failed to generate hashtags');
    }
  }

  async optimizeForPlatform(content, platform) {
    if (this.isDemo) {
      return this.generateDemoOptimization(content, platform);
    }

    try {
      const platformSpecs = this.getPlatformSpecs(platform);
      
      const completion = await this.client.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: `Optimize content for ${platform}. Character limit: ${platformSpecs.charLimit}. Style: ${platformSpecs.style}. Best practices: ${platformSpecs.bestPractices}`
          },
          {
            role: 'user',
            content: `Optimize this content: ${content}`
          }
        ],
        temperature: 0.5,
        max_tokens: 500,
      });

      return {
        optimizedContent: completion.choices[0].message.content,
        platform,
        recommendations: platformSpecs.recommendations
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('Failed to optimize content for platform');
    }
  }

  buildSystemPrompt(contentType, platform, tone, brandVoice, targetAudience) {
    let prompt = `You are an expert social media content creator.`;
    
    switch (contentType) {
      case 'social-post':
        prompt += ` Create engaging social media posts.`;
        break;
      case 'blog-post':
        prompt += ` Write comprehensive blog posts.`;
        break;
      case 'email':
        prompt += ` Craft compelling email content.`;
        break;
      case 'ad-copy':
        prompt += ` Write persuasive advertising copy.`;
        break;
      case 'video-script':
        prompt += ` Create engaging video scripts.`;
        break;
    }

    prompt += ` Platform: ${platform}. Tone: ${tone}. Target audience: ${targetAudience}.`;
    
    if (brandVoice.personality) {
      prompt += ` Brand personality: ${brandVoice.personality}.`;
    }
    if (brandVoice.values) {
      prompt += ` Brand values: ${brandVoice.values}.`;
    }
    if (brandVoice.doNots) {
      prompt += ` Avoid: ${brandVoice.doNots}.`;
    }

    return prompt;
  }

  buildUserPrompt(prompt, contentType, length) {
    let lengthGuidance = '';
    switch (length) {
      case 'short':
        lengthGuidance = ' Keep it concise and punchy.';
        break;
      case 'medium':
        lengthGuidance = ' Use moderate length with good detail.';
        break;
      case 'long':
        lengthGuidance = ' Create comprehensive, detailed content.';
        break;
    }

    return `${prompt}${lengthGuidance}`;
  }

  getMaxTokens(length) {
    switch (length) {
      case 'short': return 150;
      case 'medium': return 500;
      case 'long': return 1000;
      default: return 500;
    }
  }

  getPlatformSpecs(platform) {
    const specs = {
      twitter: {
        charLimit: 280,
        style: 'concise, engaging',
        bestPractices: 'Use hashtags, mention users, include CTAs',
        recommendations: ['Use 1-2 hashtags', 'Include engaging visuals', 'Post at optimal times']
      },
      linkedin: {
        charLimit: 3000,
        style: 'professional, thought-provoking',
        bestPractices: 'Share insights, ask questions, provide value',
        recommendations: ['Use professional tone', 'Include industry insights', 'Encourage engagement']
      },
      instagram: {
        charLimit: 2200,
        style: 'visual, creative, authentic',
        bestPractices: 'Visual storytelling, use relevant hashtags',
        recommendations: ['Focus on visuals', 'Use 5-10 hashtags', 'Tell stories']
      },
      facebook: {
        charLimit: 63206,
        style: 'conversational, community-focused',
        bestPractices: 'Encourage discussion, share valuable content',
        recommendations: ['Create conversation starters', 'Use native video', 'Post consistently']
      }
    };

    return specs[platform] || specs.twitter;
  }

  parseHashtags(hashtagText) {
    const hashtags = hashtagText.match(/#\w+/g) || [];
    return hashtags.map((tag, index) => ({
      id: index + 1,
      tag: tag,
      popularity: Math.floor(Math.random() * 100) + 1,
      trending: Math.random() > 0.7
    }));
  }

  formatResponse(content, contentType, platform) {
    return {
      content,
      contentType,
      platform,
      wordCount: content.split(' ').length,
      characterCount: content.length,
      estimatedReadTime: Math.ceil(content.split(' ').length / 200),
      suggestions: this.generateSuggestions(content, platform)
    };
  }

  generateSuggestions(content, platform) {
    const suggestions = [];
    
    if (content.length > 280 && platform === 'twitter') {
      suggestions.push('Consider shortening for Twitter\'s character limit');
    }
    
    if (!content.includes('#') && ['twitter', 'instagram'].includes(platform)) {
      suggestions.push('Consider adding relevant hashtags');
    }
    
    if (!content.includes('?') && platform === 'facebook') {
      suggestions.push('Add a question to encourage engagement');
    }

    return suggestions;
  }

  // Demo implementations
  generateDemoContent(prompt, options) {
    const { contentType = 'social-post', platform = 'general' } = options;
    
    const demoContent = {
      'social-post': `🌟 ${prompt} - this is where your amazing AI-generated content would appear! Our advanced AI understands your brand voice and creates engaging posts that resonate with your audience. #AI #SocialMedia #ContentCreation`,
      'blog-post': `# ${prompt}\n\nThis is a demo of our AI-powered blog post generation. In the full version, you'd get comprehensive, well-structured articles tailored to your brand voice and target audience.\n\n## Key Benefits\n- Brand-consistent messaging\n- SEO optimization\n- Engaging storytelling\n\nConnect your OpenAI API key to unlock the full potential!`,
      'email': `Subject: ${prompt}\n\nHi there!\n\nThis is a demo of our AI email generation. The full version creates compelling email campaigns that drive engagement and conversions.\n\nBest regards,\nYour AI Assistant`,
    };

    return this.formatResponse(
      demoContent[contentType] || demoContent['social-post'],
      contentType,
      platform
    );
  }

  generateDemoVariations(baseContent, options) {
    return [
      { id: 1, content: `Variation 1: ${baseContent} (Demo)`, platform: options.platform, tone: options.tone },
      { id: 2, content: `Variation 2: ${baseContent} (Demo)`, platform: options.platform, tone: options.tone },
      { id: 3, content: `Variation 3: ${baseContent} (Demo)`, platform: options.platform, tone: options.tone }
    ];
  }

  generateDemoHashtags(content, options) {
    return [
      { id: 1, tag: '#demo', popularity: 85, trending: true },
      { id: 2, tag: '#ai', popularity: 92, trending: true },
      { id: 3, tag: '#socialmedia', popularity: 78, trending: false },
      { id: 4, tag: '#contentcreation', popularity: 65, trending: false },
      { id: 5, tag: '#marketing', popularity: 88, trending: true }
    ];
  }

  generateDemoOptimization(content, platform) {
    return {
      optimizedContent: `[${platform.toUpperCase()} OPTIMIZED] ${content} (Demo optimization)`,
      platform,
      recommendations: [`Optimized for ${platform}`, 'Added platform-specific elements', 'Improved engagement potential']
    };
  }
}

module.exports = new OpenAIService();
