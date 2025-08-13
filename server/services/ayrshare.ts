interface PostData {
  post: string;
  platforms: string[];
  mediaUrls?: string[];
  scheduleDate?: Date;
}

interface AyrshareResponse {
  id: string;
  status: string;
  postIds: Record<string, string>;
  errors?: any[];
}

export async function postToSocialMedia(postData: PostData): Promise<AyrshareResponse> {
  const apiKey = process.env.AYRSHARE_API_KEY || process.env.VITE_AYRSHARE_API_KEY || "";
  
  if (!apiKey) {
    throw new Error("Ayrshare API key not configured");
  }

  const ayrsharePayload = {
    post: postData.post,
    platforms: postData.platforms,
    mediaUrls: postData.mediaUrls,
    scheduleDate: postData.scheduleDate?.toISOString(),
  };

  try {
    const response = await fetch("https://app.ayrshare.com/api/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify(ayrsharePayload),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Ayrshare API error: ${response.status} - ${errorData}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Ayrshare posting error:", error);
    throw new Error(`Failed to post to social media: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getAyrshareProfile(): Promise<any> {
  const apiKey = process.env.AYRSHARE_API_KEY || process.env.VITE_AYRSHARE_API_KEY || "";
  
  if (!apiKey) {
    throw new Error("Ayrshare API key not configured");
  }

  try {
    const response = await fetch("https://app.ayrshare.com/api/profiles", {
      method: "GET", 
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Ayrshare API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Ayrshare profile error:", error);
    throw error;
  }
}
