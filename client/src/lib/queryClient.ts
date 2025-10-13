import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = await res.text();
    let errorMessage = res.statusText;
    
    // Try to parse as JSON to extract error message
    try {
      const json = JSON.parse(text);
      
      // Check if it's a Zod validation error (array of errors)
      if (Array.isArray(json.error)) {
        errorMessage = json.error.map((err: any) => err.message || err).join(", ");
      }
      // Check if there's a custom message field
      else if (json.message) {
        errorMessage = json.message;
      }
      // Otherwise use the error field
      else if (json.error) {
        // If error is an object, stringify it
        errorMessage = typeof json.error === 'string' ? json.error : JSON.stringify(json.error);
      }
    } catch {
      // If not JSON, use the text as-is
      if (text) {
        errorMessage = text;
      }
    }
    
    const error = new Error(errorMessage);
    (error as any).status = res.status;
    throw error;
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: 30000, // Actualizar datos cada 30 segundos
      refetchOnWindowFocus: true, // Actualizar cuando el usuario vuelve a la pestaña
      staleTime: 10000, // Considerar datos "viejos" después de 10 segundos
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
