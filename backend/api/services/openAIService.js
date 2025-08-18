
import OpenAI from 'openai';

class OpenAIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.defaultModel = 'gpt-4-turbo-preview';
  }

  async generateContent(prompt, options = {}) {
    try {
      const {
        platform = 'general',
        contentType = 'post',
        tone = 'professional',
        targetAudience = 'general',
        maxTokens = 1000,
        temperature = 0.7
      } = options;

      const systemPrompt = this.buildSystemPrompt(platform, contentType, tone, targetAudience);

      const completion = await this.client.chat.completions.create({
        model: this.defaultModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        max_tokens: maxTokens,
        temperature: temperature,
        n: 3, // Generate 3 variations
      });

      return {
        variations: completion.choices.map((choice, index) => ({
          id: index + 1,
          content: choice.message.content,
          score: this.calculateQualityScore(choice.message.content),
          hashtags: this.extractHashtags(choice.message.content),
          engagement_prediction: this.predictEngagement(choice.message.content, platform)
        })),
        usage: completion.usage,
        generated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error(`Failed to generate content: ${error.message}`);
    }
  }

  async generateHashtags(content, platform = 'general', count = 10) {
    try {
      const prompt = `Generate ${count} relevant hashtags for this ${platform} content: "${content}". Return only hashtags separated by spaces, starting with #.`;

      const completion = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200,
        temperature: 0.3,
      });

      const hashtags = completion.choices[0].message.content
        .split(/\s+/)
        .filter(tag => tag.startsWith('#'))
        .slice(0, count);

      return hashtags;
    } catch (error) {
      console.error('Hashtag generation error:', error);
      throw new Error(`Failed to generate hashtags: ${error.message}`);
    }
  }

  async analyzeSentiment(text) {
    try {
      const prompt = `Analyze the sentiment of this text and provide a score from -1 (very negative) to 1 (very positive), along with the primary emotion and confidence level. Text: "${text}"

      Return in JSON format: {"score": 0.5, "emotion": "positive", "confidence": 0.85, "explanation": "brief explanation"}`;

      const completion = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 150,
        temperature: 0.1,
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      throw new Error(`Failed to analyze sentiment: ${error.message}`);
    }
  }

  async predictOptimalPostTime(contentType, platform, audienceData = {}) {
    try {
      const prompt = `Based on best practices for ${platform} and ${contentType} content, suggest the optimal posting times. Consider audience demographics: ${JSON.stringify(audienceData)}. 

      Return in JSON format: {"optimal_times": ["14:00", "16:00", "19:00"], "timezone": "EST", "reasoning": "explanation"}`;

      const completion = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200,
        temperature: 0.3,
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error('Optimal time prediction error:', error);
      throw new Error(`Failed to predict optimal posting time: ${error.message}`);
    }
  }

  async optimizeContentForPlatform(content, fromPlatform, toPlatform) {
    try {
      const prompt = `Optimize this ${fromPlatform} content for ${toPlatform}. Adjust length, tone, hashtags, and format as appropriate: "${content}"`;

      const completion = await this.client.chat.completions.create({
        model: this.defaultModel,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 800,
        temperature: 0.5,
      });

      return {
        optimized_content: completion.choices[0].message.content,
        platform: toPlatform,
        changes_made: this.identifyChanges(content, completion.choices[0].message.content),
        generated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Content optimization error:', error);
      throw new Error(`Failed to optimize content: ${error.message}`);
    }
  }

  buildSystemPrompt(platform, contentType, tone, targetAudience) {
    return `You are an expert social media content creator. Create engaging ${contentType} content for ${platform} with a ${tone} tone, targeting ${targetAudience}. 

    Guidelines:
    - ${platform === 'twitter' ? 'Keep under 280 characters' : ''}
    - ${platform === 'linkedin' ? 'Professional tone, can be longer form' : ''}
    - ${platform === 'instagram' ? 'Visual-first, include emoji and hashtags' : ''}
    - ${platform === 'facebook' ? 'Conversational, engaging, moderate length' : ''}
    - ${platform === 'tiktok' ? 'Trendy, fun, include trending hashtags' : ''}
    
    Include relevant hashtags and ensure the content is engaging and actionable.`;
  }

  calculateQualityScore(content) {
    // Simple scoring algorithm based on content characteristics
    let score = 0.5;
    
    // Length optimization
    if (content.length > 50 && content.length < 500) score += 0.1;
    
    // Engagement indicators
    if (content.includes('?')) score += 0.1; // Questions increase engagement
    if (content.match(/[!]{1,2}/)) score += 0.05; // Exclamation points
    if (content.includes('#')) score += 0.1; // Hashtags
    if (content.match(/\b(you|your)\b/gi)) score += 0.1; // Direct address
    
    // Call to action
    if (content.match(/\b(comment|share|like|follow|click|learn|discover|join)\b/gi)) score += 0.15;
    
    return Math.min(score, 1.0);
  }

  extractHashtags(content) {
    const hashtags = content.match(/#\w+/g) || [];
    return hashtags.slice(0, 10); // Limit to 10 hashtags
  }

  predictEngagement(content, platform) {
    const score = this.calculateQualityScore(content);
    
    if (score > 0.8) return 'high';
    if (score > 0.6) return 'medium-high';
    if (score > 0.4) return 'medium';
    if (score > 0.2) return 'low-medium';
    return 'low';
  }

  identifyChanges(original, optimized) {
    // Simple change detection
    const changes = [];
    
    if (original.length !== optimized.length) {
      changes.push(`Length adjusted from ${original.length} to ${optimized.length} characters`);
    }
    
    const originalHashtags = this.extractHashtags(original);
    const optimizedHashtags = this.extractHashtags(optimized);
    
    if (originalHashtags.length !== optimizedHashtags.length) {
      changes.push(`Hashtags optimized (${originalHashtags.length} → ${optimizedHashtags.length})`);
    }
    
    return changes;
  }
}

export default new OpenAIService();
