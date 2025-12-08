import { useAdminAuth } from "../hooks/useAdminAuth";

export async function nodeGet(url: string, token: string | null) {
  const res = await fetch(`/api/node${url}`, {
    headers: {
      "Authorization": token ? `Bearer ${token}` : "",
      "Content-Type": "application/json"
    },
  });

  return res.json();
}

export async function nodePost(url: string, body: any, token?: string | null) {
  const res = await fetch(`/api/node${url}`, {
    method: "POST",
    headers: {
      "Authorization": token ? `Bearer ${token}` : "",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body),
  });

  return res.json();
}

export async function nodePut(url: string, body: any, token?: string | null) {
  const res = await fetch(`/api/node${url}`, {
    method: "PUT",
    headers: {
      "Authorization": token ? `Bearer ${token}` : "",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body),
  });

  return res.json();
}
