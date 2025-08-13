import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "" 
});

export interface PostSuggestion {
  suggestion: string;
  type: 'content' | 'hashtag' | 'improvement';
}

export async function generatePostSuggestions(
  content: string, 
  category?: string
): Promise<PostSuggestion[]> {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "";
    
    if (!apiKey) {
      throw new Error("Gemini API key not configured");
    }

    // Create category-specific context for Thai government communications
    const categoryContext = getCategoryContext(category);
    
    const systemPrompt = `คุณเป็นผู้เชี่ยวชาญด้านการสื่อสารของภาครัฐไทย และการสร้างเนื้อหาสำหรับสื่อสังคมออนไลน์ของหน่วยงานราชการ

บริบทของหมวดหมู่: ${categoryContext}

ให้คำแนะนำสำหรับการปรับปรุงเนื้อหาโพสต์ของหน่วยงานราชการไทยในด้านต่างๆ:
1. การเพิ่มเนื้อหาที่เหมาะสม (content)
2. การเพิ่มแฮชแท็กที่เกี่ยวข้อง (hashtag)  
3. การปรับปรุงโครงสร้างและความชัดเจน (improvement)

หลักการสำคัญ:
- ใช้ภาษาไทยที่เป็นทางการแต่เข้าใจง่าย
- เหมาะสมกับการสื่อสารของภาครัฐ
- ครอบคลุมข้อมูลที่จำเป็นสำหรับประชาชน
- มีความชัดเจนในวันที่ เวลา สถานที่ และวิธีการติดต่อ
- เพิ่มอีโมจิที่เหมาะสมเพื่อให้ดูเป็นมิตร

ตอบกลับเป็น JSON array ที่มี suggestion และ type เท่านั้น ไม่ต้องมีคำอธิบายเพิ่มเติม`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              suggestion: { type: "string" },
              type: { type: "string", enum: ["content", "hashtag", "improvement"] }
            },
            required: ["suggestion", "type"]
          }
        },
      },
      contents: `เนื้อหาโพสต์ที่ต้องการคำแนะนำ: "${content}"`,
    });

    const rawJson = response.text;

    if (rawJson) {
      const suggestions: PostSuggestion[] = JSON.parse(rawJson);
      
      // Validate and filter suggestions
      const validSuggestions = suggestions
        .filter(s => s.suggestion && s.type && ['content', 'hashtag', 'improvement'].includes(s.type))
        .slice(0, 3); // Limit to 3 suggestions

      return validSuggestions.length > 0 ? validSuggestions : getDefaultSuggestions(category);
    } else {
      throw new Error("Empty response from Gemini API");
    }
  } catch (error) {
    console.error("Gemini API error:", error);
    
    // Return default suggestions based on category as fallback
    return getDefaultSuggestions(category);
  }
}

function getCategoryContext(category?: string): string {
  switch (category) {
    case 'water':
      return `การให้บริการน้ำประปา - ควรระบุพื้นที่ที่ได้รับผลกระทบ วันเวลาที่หยุดบริการ และช่องทางแจ้งปัญหา`;
    case 'tax':
      return `การจัดเก็บภาษีและค่าธรรมเนียม - ควรระบุระยะเวลาชำระ สถานที่ เอกสารที่ต้องนำมา และช่องทางสอบถาม`;
    case 'announcement':
      return `ประกาศทั่วไป - ควรมีหัวข้อชัดเจน รายละเอียดครบถ้วน และช่องทางติดตามข่าวสาร`;
    case 'emergency':
      return `การแจ้งเหตุฉุกเฉิน - ควรระบุลักษณะเหตุการณ์ พื้นที่ วิธีปฏิบัติ และหมายเลขติดต่อฉุกเฉิน`;
    case 'event':
      return `กิจกรรมชุมชน - ควรระบุวัตถุประสงค์ วันเวลา สถานที่ วิธีสมัคร และผู้ประสานงาน`;
    case 'health':
      return `สาธารณสุข - ควรระบุบริการที่ให้ กลุ่มเป้าหมาย วันเวลา สถานที่ และข้อมูลติดต่อ`;
    default:
      return `การสื่อสารทั่วไปของหน่วยงานราชการ - ควรมีข้อมูลครบถ้วน ชัดเจน และมีช่องทางติดต่อ`;
  }
}

function getDefaultSuggestions(category?: string): PostSuggestion[] {
  const defaultSuggestions: Record<string, PostSuggestion[]> = {
    water: [
      {
        suggestion: "เพิ่มรายละเอียดพื้นที่ที่ได้รับผลกระทบและแผนที่ประกอบ",
        type: "content"
      },
      {
        suggestion: "เพิ่มแฮชแท็ก #น้ำประปา #บริการประชาชน #แจ้งข่าวสาร",
        type: "hashtag"
      },
      {
        suggestion: "ระบุหมายเลขโทรศัพท์สำหรับแจ้งปัญหาเร่งด่วน",
        type: "improvement"
      }
    ],
    tax: [
      {
        suggestion: "เพิ่มรายการเอกสารที่ต้องนำมาและขั้นตอนการชำระ",
        type: "content"
      },
      {
        suggestion: "เพิ่มแฮชแท็ก #ภาษีป้าย #ชำระภาษี #บริการประชาชน",
        type: "hashtag"
      },
      {
        suggestion: "ระบุช่องทางชำระออนไลน์หากมีบริการ",
        type: "improvement"
      }
    ],
    event: [
      {
        suggestion: "เพิ่มรายละเอียดผลประโยชน์ที่ผู้เข้าร่วมจะได้รับ",
        type: "content"
      },
      {
        suggestion: "เพิ่มแฮชแท็ก #กิจกรรมชุมชน #ชุมชนเข้มแข็ง #มาร่วมกัน",
        type: "hashtag"
      },
      {
        suggestion: "ระบุจำนวนผู้เข้าร่วมและเงื่อนไขการสมัคร",
        type: "improvement"
      }
    ],
    default: [
      {
        suggestion: "เพิ่มอีโมจิที่เหมาะสมเพื่อให้โพสต์ดูน่าสนใจมากขึ้น",
        type: "content"
      },
      {
        suggestion: "เพิ่มแฮชแท็ก #บริการประชาชน #หน่วยงานราชการ #ข่าวสาร",
        type: "hashtag"
      },
      {
        suggestion: "ระบุข้อมูลติดต่อและช่องทางสอบถามเพิ่มเติม",
        type: "improvement"
      }
    ]
  };

  return defaultSuggestions[category || 'default'];
}

export async function generateGovernmentContent(
  prompt: string,
  category: string = 'announcement'
): Promise<string> {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "";
    
    if (!apiKey) {
      throw new Error("Gemini API key not configured");
    }

    const categoryContext = getCategoryContext(category);
    
    const systemPrompt = `คุณเป็นนักเขียนเนื้อหาสำหรับหน่วยงานราชการไทย สร้างเนื้อหาโพสต์สื่อสังคมออนไลน์ที่:

บริบท: ${categoryContext}

หลักการ:
- ใช้ภาษาไทยที่เป็นทางการแต่เข้าใจง่าย
- เหมาะสมกับหน่วยงานราชการ
- ให้ข้อมูลครบถ้วนและมีประโยชน์
- มีอีโมจิประกอบอย่างเหมาสม
- ยาวประมาณ 200-300 คำ`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: prompt,
    });

    return response.text || "ไม่สามารถสร้างเนื้อหาได้ กรุณาลองใหม่อีกครั้ง";
  } catch (error) {
    console.error("Content generation error:", error);
    throw new Error("ไม่สามารถสร้างเนื้อหาได้ กรุณาตรวจสอบการเชื่อมต่อ");
  }
}
