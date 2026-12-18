import { GoogleGenAI } from "@google/genai";
import { Rotation3DState, GenerationOptions } from "../types";

const getSystemPrompt = (angles: Rotation3DState, options: GenerationOptions, userPrompt: string) => {
  const { azimuth, elevation } = angles;
  const { hasShadow, quality, background } = options;
  
  // 1. Phân tích Góc Ngang (Horizontal Logic)
  let hDesc = "Front Face";
  let hInstruction = "Show the front of the object directly.";
  
  // Normalize azimuth to 0-360
  const az = (azimuth % 360 + 360) % 360;

  if (az >= 337.5 || az < 22.5) {
    hDesc = "Front View";
  } else if (az >= 22.5 && az < 67.5) {
    hDesc = "Front-Right Three-Quarter View";
    hInstruction = "Show both the FRONT and RIGHT side significantly.";
  } else if (az >= 67.5 && az < 112.5) {
    hDesc = "Right Side Profile";
    hInstruction = "Show the RIGHT side profile completely.";
  } else if (az >= 112.5 && az < 157.5) {
    hDesc = "Back-Right Three-Quarter View";
    hInstruction = "Show the BACK and RIGHT side.";
  } else if (az >= 157.5 && az < 202.5) {
    hDesc = "Back View";
    hInstruction = "Show the REAR/BACK of the object.";
  } else if (az >= 202.5 && az < 247.5) {
    hDesc = "Back-Left Three-Quarter View";
    hInstruction = "Show the BACK and LEFT side.";
  } else if (az >= 247.5 && az < 292.5) {
    hDesc = "Left Side Profile";
    hInstruction = "Show the LEFT side profile completely.";
  } else if (az >= 292.5 && az < 337.5) {
    hDesc = "Front-Left Three-Quarter View";
    hInstruction = "Show both the FRONT and LEFT side significantly.";
  }

  // 2. Phân tích Góc Dọc (Vertical Logic - Quan trọng cho việc thấy Nắp/Đáy)
  let vDesc = "Eye-Level";
  let vInstruction = "Camera is parallel to the ground.";
  let visibleSurfaces = [];

  if (elevation > 60) {
    vDesc = "Top-Down / Overhead View";
    vInstruction = "Camera is looking straight down.";
    visibleSurfaces.push("TOP SURFACE / LID / ROOF (Primary Focus)");
  } else if (elevation > 25) {
    vDesc = "High-Angle View";
    vInstruction = "Camera is above the object looking down.";
    visibleSurfaces.push("TOP SURFACE / LID (Clearly Visible)");
    visibleSurfaces.push("Upper details");
  } else if (elevation < -25) {
    vDesc = "Low-Angle View";
    vInstruction = "Camera is below the object looking up.";
    visibleSurfaces.push("BOTTOM SURFACE / BASE (Clearly Visible)");
  } else {
    // Eye level
    visibleSurfaces.push("Vertical sides");
  }

  // 3. Tổng hợp mặt phẳng hiển thị (Visible Faces Logic)
  // Logic này giúp AI hiểu khối hình học
  if (az > 10 && az < 170) visibleSurfaces.push("RIGHT FACE");
  if (az > 190 && az < 350) visibleSurfaces.push("LEFT FACE");
  if (az > 270 || az < 90) visibleSurfaces.push("FRONT FACE");
  if (az > 90 && az < 270) visibleSurfaces.push("BACK FACE");

  const visibilityPrompt = `MUST RENDER VISIBLE SURFACES: [ ${visibleSurfaces.join(" + ")} ]`;

  // 4. Options
  let shadowPrompt = hasShadow 
    ? "Shadows: Realistic contact shadows grounding the object." 
    : "Shadows: None, white void style.";

  let qualityPrompt = quality === 'hd'
    ? "Quality: Product Photography, 8k, Ray-tracing, Hard surface modeling details."
    : "Quality: Standard 3D render.";

  let bgPrompt = "";
  switch(background) {
    case 'white': bgPrompt = "Background: #FFFFFF (Pure White)."; break;
    case 'black': bgPrompt = "Background: #000000 (Pure Black)."; break;
    case 'gray': bgPrompt = "Background: Studio Gray."; break;
    case 'studio': bgPrompt = "Background: Three-point studio lighting setup."; break;
    default: bgPrompt = "Background: Neutral.";
  }

  return `
    ROLE: Expert 3D Product Photographer & Geometry Engine.
    OBJECTIVE: Perform a "Novel View Synthesis" (create a new angle) of the input object.
    
    === TARGET GEOMETRY ===
    HORIZONTAL ANGLE: ${azimuth}° -> ${hDesc}
    VERTICAL ANGLE:   ${elevation}° -> ${vDesc}
    
    === GEOMETRY INSTRUCTIONS (STRICT) ===
    1. ${hInstruction}
    2. ${vInstruction}
    3. ${visibilityPrompt}
    
    *** IMPORTANT FOR OBLIQUE ANGLES ***
    - If Elevation is POSITIVE (>25°), the viewer MUST see the TOP (Lid/Cap/Roof) of the object along with the sides. Perspective lines must converge downwards.
    - If Elevation is NEGATIVE (<-25°), the viewer MUST see the BOTTOM (Base/Feet) of the object. Perspective lines must converge upwards.
    - Do NOT produce a flat 2D rotation. Create VOLUME and DEPTH.

    === RENDER SETTINGS ===
    - ${shadowPrompt}
    - ${qualityPrompt}
    - ${bgPrompt}
    - Keep object identity 100% consistent with input.
    
    USER EXTRA NOTES: "${userPrompt}"
  `;
};

export const generateRotatedImage = async (
  imageBase64: string,
  angles: Rotation3DState,
  options: GenerationOptions,
  promptDescription: string
): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key chưa được cấu hình (process.env.API_KEY).");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const cleanBase64 = imageBase64.split(',')[1] || imageBase64;
    const promptText = getSystemPrompt(angles, options, promptDescription);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64
            }
          },
          {
            text: promptText
          }
        ]
      }
    });

    let resultImageBase64 = '';

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          resultImageBase64 = part.inlineData.data;
          break;
        }
      }
    }

    if (!resultImageBase64) {
      throw new Error("Không tìm thấy dữ liệu hình ảnh trong phản hồi từ Gemini.");
    }

    return `data:image/png;base64,${resultImageBase64}`;

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};
