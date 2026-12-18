
type NativeWindow = Window & {
  ReactNativeWebView?: {
    postMessage: (message: string) => void;
  };
};

export async function initializeNativeSession(
  apiUrl: string
): Promise<void> {
  if (typeof window === "undefined") return;

  const bridge = (window as NativeWindow)
    .ReactNativeWebView;

  // Normal website users do not need native storage
  if (typeof bridge?.postMessage !== "function") {
    return;
  }

  const response = await fetch(
    `${apiUrl.replace(/\/$/, "")}/auth/mobile/authorize`,
    {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(
      `Mobile session authorization failed (${response.status}). Please try again.`
    );
  }

  const code = result.data?.code;

  if (
    typeof code !== "string" ||
    !/^[a-f0-9]{64}$/.test(code)
  ) {
    throw new Error(
      "Invalid mobile authorization code."
    );
  }

  bridge.postMessage(
    JSON.stringify({
      type: "LOGIN_SUCCESS",
      code,
    })
  );
}
