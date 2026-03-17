import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

export interface ProfileData {
  id?: number;
  KodeEmiten: string;
  NamaEmiten: string;
  Sektor?: string;
  SubSektor?: string;
  Industri?: string;
  SubIndustri?: string;
  PapanPencatatan?: string;
  Telepon?: string;
  Email?: string;
  Website?: string;
  Alamat?: string;
  Logo?: string;
  TanggalPencatatan?: string;
}

export interface Direktur {
  Nama: string;
  Jabatan: string;
  Afiliasi?: boolean;
}

export interface Komisaris {
  Nama: string;
  Jabatan: string;
  Independen?: boolean;
}

export interface PemegangSaham {
  Nama: string;
  Jumlah: number;
  Kategori: string;
  Pengendali: boolean;
  Persentase: number;
}

export interface EmitenDetail {
  kode_emiten: string;
  raw_data: {
    Profiles?: ProfileData[];
    Direktur?: Direktur[];
    Komisaris?: Komisaris[];
    PemegangSaham?: PemegangSaham[];
    [key: string]: any;
  };
  fetched_at?: string;
}

interface UseEmitenDetailOptions {
  limit?: number;
  offset?: number;
  search?: string;
}

export function useEmitenDetail(options?: UseEmitenDetailOptions) {
  const [data, setData] = useState<EmitenDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
  const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

  useEffect(() => {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      setError("Supabase credentials not configured");
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

        // Apply search across all text fields
        if (options?.search) {
          const searchTerm = options.search.toLowerCase();
          
          // Use Supabase ilike for case-insensitive search
          // Search in kode_emiten primarily
          let query = supabase
            .from("emiten_detail")
            .select("*", { count: "exact" })
            .ilike("kode_emiten", `%${searchTerm}%`);

          const limit = options?.limit || 100;
          const offset = options?.offset || 0;
          query = query.range(offset, offset + limit - 1);

          const { data: fetchedData, count, error: err } = await query;

          if (err) {
            throw err;
          }

          setData(fetchedData || []);
          setTotal(count || 0);
        } else {
          // Normal pagination without search
          let query = supabase.from("emiten_detail").select("*", {
            count: "exact",
          });

          const limit = options?.limit || 100;
          const offset = options?.offset || 0;
          query = query.range(offset, offset + limit - 1);

          const { data: fetchedData, count, error: err } = await query;

          if (err) {
            throw err;
          }

          setData(fetchedData || []);
          setTotal(count || 0);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch emiten detail"
        );
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [options?.offset, options?.limit, options?.search, SUPABASE_URL, SUPABASE_KEY]);

  return {
    data,
    loading,
    error,
    total,
  };
}

// Helper function to search in emiten detail recursively
function searchInEmitenDetail(item: EmitenDetail, searchTerm: string): boolean {
  // Search in kode_emiten (main identifier)
  if (item.kode_emiten?.toLowerCase().includes(searchTerm)) {
    return true;
  }

  // Search in raw_data
  if (item.raw_data) {
    const rawDataStr = JSON.stringify(item.raw_data).toLowerCase();
    if (rawDataStr.includes(searchTerm)) {
      return true;
    }
  }

  // Search in entire item as fallback
  const searchableText = JSON.stringify(item).toLowerCase();
  return searchableText.includes(searchTerm);
}

// Extract profile from raw_data
export function getProfile(detail: EmitenDetail): ProfileData | null {
  if (detail.raw_data?.Profiles && detail.raw_data.Profiles.length > 0) {
    return detail.raw_data.Profiles[0];
  }
  return null;
}

// Extract directors list
export function getDirekturs(detail: EmitenDetail): Direktur[] {
  return detail.raw_data?.Direktur || [];
}

// Extract commissioners list
export function getKomisaris(detail: EmitenDetail): Komisaris[] {
  return detail.raw_data?.Komisaris || [];
}

// Extract shareholders list
export function getPemegangSaham(detail: EmitenDetail): PemegangSaham[] {
  return detail.raw_data?.PemegangSaham || [];
}
