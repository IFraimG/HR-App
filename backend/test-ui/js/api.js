import { sleep } from './utils.js';

export class ApiClient {
    constructor(baseUrl) {
        this.baseUrl = baseUrl.replace(/\/$/, '');
    }

    async request(method, endpoint, options = {}) {
        const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}/${endpoint.replace(/^\//, '')}`;
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        const config = {
            method,
            headers
        };

        if (options.body && ['POST', 'PUT', 'PATCH'].includes(method)) {
            config.body = JSON.stringify(options.body);
        }

        const startTime = Date.now();
        let response;
        let responseData;
        let parsedData = null;

        try {
            response = await fetch(url, config);
            responseData = await response.text();
            
            try {
                parsedData = JSON.parse(responseData);
            } catch {
                parsedData = responseData;
            }

            return {
                ok: response.ok,
                status: response.status,
                statusText: response.statusText,
                data: parsedData,
                headers: response.headers,
                duration: Date.now() - startTime
            };
        } catch (error) {
            return {
                ok: false,
                status: 0,
                statusText: 'Network Error',
                error: error.message,
                duration: Date.now() - startTime
            };
        }
    }

    async get(endpoint, options = {}) {
        return this.request('GET', endpoint, options);
    }

    async post(endpoint, body, options = {}) {
        return this.request('POST', endpoint, { ...options, body });
    }

    async put(endpoint, body, options = {}) {
        return this.request('PUT', endpoint, { ...options, body });
    }

    async delete(endpoint, options = {}) {
        return this.request('DELETE', endpoint, options);
    }

    setToken(token) {
        this.token = token;
    }

    getAuthHeaders() {
        if (this.token) {
            return {
                'Authorization': `Bearer ${this.token}`
            };
        }
        return {};
    }

    async authenticatedRequest(method, endpoint, options = {}) {
        return this.request(method, endpoint, {
            ...options,
            headers: {
                ...this.getAuthHeaders(),
                ...options.headers
            }
        });
    }

    async authenticatedGet(endpoint, options = {}) {
        return this.authenticatedRequest('GET', endpoint, options);
    }

    async authenticatedPost(endpoint, body, options = {}) {
        return this.authenticatedRequest('POST', endpoint, { ...options, body });
    }

    async authenticatedPut(endpoint, body, options = {}) {
        return this.authenticatedRequest('PUT', endpoint, { ...options, body });
    }

    async authenticatedDelete(endpoint, options = {}) {
        return this.authenticatedRequest('DELETE', endpoint, options);
    }
}

