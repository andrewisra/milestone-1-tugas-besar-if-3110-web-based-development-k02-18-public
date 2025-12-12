export type AuctionStatus = 'scheduled' | 'active' | 'ended' | 'cancelled';

export interface AuctionListItem {
  auction_id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  store_id: number;
  store_name: string;
  starting_price: number;
  current_price: number;
  min_increment: number;
  quantity: number;
  start_time: string;
  end_time: string | null;
  status: AuctionStatus;
  bidders_count: number;
}

export interface AuctionDetail extends AuctionListItem {
  product_description: string;
  product_stock: number;
}

export interface Bid {
  bid_id: number;
  bidder_id: number;
  bidder_name: string;
  bid_amount: number;
  bid_time: string;
}

export async function nodeGet<T = any>(url: string, token: string | null = null): Promise<T> {
  const res = await fetch(`/api/node${url}`, {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });
  return res.json();
}

export async function nodePost<T = any>(url: string, body: any, token: string | null = null): Promise<T> {
  const res = await fetch(`/api/node${url}`, {
    method: 'POST',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function nodePut<T = any>(url: string, body: any, token: string | null = null): Promise<T> {
  const res = await fetch(`/api/node${url}`, {
    method: 'PUT',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function fetchAuctions(params: {
  status: 'active' | 'scheduled';
  search?: string;
  page?: number;
  pageSize?: number;
  token?: string | null;
}): Promise<{ data: AuctionListItem[]; page: number; pageSize: number; total: number }> {
  const { status, search = '', page = 1, pageSize = 12, token = null } = params;
  const query = new URLSearchParams();
  if (search) query.set('search', search);
  query.set('pageSize', String(pageSize));

  const path = page > 1 ? `/auction/${status}/page/${page}` : `/auction/${status}`;
  const qs = query.toString();
  const res = await fetch(`/api/${path}${qs ? `?${qs}` : ''}`, {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  if (res.status === 403) {
    const body = await res.json().catch(() => ({}));
    const error: any = new Error(body.reason || body.message || 'Auction disabled');
    error.code = 'AUCTION_DISABLED';
    error.reason = body.reason;
    throw error;
  }

  if (!res.ok) {
    throw new Error('Gagal memuat daftar lelang');
  }

  return res.json();
}

export async function fetchAuctionDetail(
  auctionId: number,
  token: string | null = null
): Promise<{ auction: AuctionDetail; bids: Bid[]; total_bids?: number; total_bidders?: number }> {
  const res = await fetch(`/api/auction/${auctionId}`, {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  if (res.status === 403) {
    const body = await res.json().catch(() => ({}));
    const error: any = new Error(body.reason || body.message || 'Auction disabled');
    error.code = 'AUCTION_DISABLED';
    error.reason = body.reason;
    throw error;
  }

  if (!res.ok) {
    throw new Error('Gagal memuat detail lelang');
  }

  return res.json();
}

export async function fetchBidHistory(
  auctionId: number,
  offset: number,
  limit = 10
): Promise<{ data: Bid[]; total: number; totalBidders: number; hasMore: boolean }> {
  const res = await fetch(`/api/auction/${auctionId}/bids?offset=${offset}&limit=${limit}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  });

  if (res.status === 403) {
    const body = await res.json().catch(() => ({}));
    const error: any = new Error(body.reason || body.message || 'Auction disabled');
    error.code = 'AUCTION_DISABLED';
    error.reason = body.reason;
    throw error;
  }

  if (!res.ok) {
    throw new Error('Gagal memuat riwayat bid');
  }

  return res.json();
}

export async function stopAuction(auctionId: number): Promise<{ auction: AuctionDetail }> {
  const res = await fetch(`/api/auction/${auctionId}/stop`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message ?? 'Gagal menghentikan lelang');
  }
  return res.json();
}

export async function cancelAuction(auctionId: number): Promise<{ message: string }> {
  const res = await fetch(`/api/auction/${auctionId}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message ?? 'Gagal membatalkan lelang');
  }
  return res.json();
}
