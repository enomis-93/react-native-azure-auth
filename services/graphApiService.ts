import { graphConfig } from '../config/azureConfigAdvanced';

export interface GraphUser {
  id: string;
  displayName: string;
  givenName: string;
  surname: string;
  userPrincipalName: string;
  mail: string;
  mobilePhone?: string;
  officeLocation?: string;
  preferredLanguage?: string;
  jobTitle?: string;
  department?: string;
}

export interface GraphError {
  error: {
    code: string;
    message: string;
  };
}

class GraphApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = graphConfig.baseUrl;
  }

  /**
   * Get user profile information
   */
  async getUserProfile(accessToken: string): Promise<GraphUser> {
    const response = await this.makeRequest(
      `${this.baseUrl}${graphConfig.userEndpoint}`,
      accessToken
    );
    return response;
  }

  /**
   * Get user profile photo as blob
   */
  async getUserPhoto(accessToken: string): Promise<string | null> {
    try {
      const response = await fetch(
        `${this.baseUrl}${graphConfig.photoEndpoint}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const blob = await response.blob();
        return URL.createObjectURL(blob);
      }
      
      return null;
    } catch (error) {
      console.warn('Failed to fetch user photo:', error);
      return null;
    }
  }

  /**
   * Get user's manager information
   */
  async getUserManager(accessToken: string): Promise<GraphUser | null> {
    try {
      const response = await this.makeRequest(
        `${this.baseUrl}/me/manager`,
        accessToken
      );
      return response;
    } catch (error) {
      console.warn('Failed to fetch user manager:', error);
      return null;
    }
  }

  /**
   * Get user's direct reports
   */
  async getUserDirectReports(accessToken: string): Promise<GraphUser[]> {
    try {
      const response = await this.makeRequest(
        `${this.baseUrl}/me/directReports`,
        accessToken
      );
      return response.value || [];
    } catch (error) {
      console.warn('Failed to fetch direct reports:', error);
      return [];
    }
  }

  /**
   * Search for users in the organization
   */
  async searchUsers(
    accessToken: string,
    searchTerm: string,
    limit: number = 10
  ): Promise<GraphUser[]> {
    try {
      const encodedSearch = encodeURIComponent(searchTerm);
      const response = await this.makeRequest(
        `${this.baseUrl}/users?$search="displayName:${encodedSearch}"&$top=${limit}`,
        accessToken,
        {
          ConsistencyLevel: 'eventual',
        }
      );
      return response.value || [];
    } catch (error) {
      console.warn('Failed to search users:', error);
      return [];
    }
  }

  /**
   * Get user's calendar events for today
   */
  async getTodayCalendarEvents(accessToken: string): Promise<any[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const startTime = `${today}T00:00:00.000Z`;
      const endTime = `${today}T23:59:59.999Z`;
      
      const response = await this.makeRequest(
        `${this.baseUrl}/me/calendarview?startDateTime=${startTime}&endDateTime=${endTime}&$orderby=start/dateTime`,
        accessToken
      );
      return response.value || [];
    } catch (error) {
      console.warn('Failed to fetch calendar events:', error);
      return [];
    }
  }

  /**
   * Generic method to make Graph API requests
   */
  private async makeRequest(
    url: string,
    accessToken: string,
    additionalHeaders: Record<string, string> = {}
  ): Promise<any> {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...additionalHeaders,
      },
    });

    if (!response.ok) {
      const errorData: GraphError = await response.json();
      throw new Error(
        `Graph API Error: ${errorData.error.code} - ${errorData.error.message}`
      );
    }

    return response.json();
  }

  /**
   * Check if the user has specific permissions
   */
  async checkPermissions(
    accessToken: string,
    permissions: string[]
  ): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    
    for (const permission of permissions) {
      try {
        // Try to access a resource that requires the permission
        // This is a simplified check - in practice, you'd want more specific checks
        await this.makeRequest(
          `${this.baseUrl}/me`,
          accessToken
        );
        results[permission] = true;
      } catch (error) {
        results[permission] = false;
      }
    }
    
    return results;
  }
}

// Export a singleton instance
export const graphApiService = new GraphApiService();
export default graphApiService;
