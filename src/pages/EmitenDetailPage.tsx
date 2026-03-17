import { useState, useMemo } from "react";
import React from "react";
import {
  useEmitenDetail,
  getProfile,
  getDirekturs,
  getKomisaris,
  getPemegangSaham,
} from "../hooks/useEmitenDetail";
import "./EmitenDetailPage.css";

const ITEMS_PER_PAGE = 100;

interface EmitenDetailPageProps {
  onNavigateToDashboard?: () => void;
}

// Helper function to highlight search term in text
function HighlightText({ text, searchTerm }: { text: string | undefined; searchTerm: string }) {
  if (!text || !searchTerm) return text;

  const parts = text.split(new RegExp(`(${searchTerm})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === searchTerm.toLowerCase() ? (
          <mark key={i} className="highlight">{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

// Extracted component for expanded details
function ExpandedDetail({ item, searchTerm }: { item: any; searchTerm?: string }) {
  const profile = getProfile(item);
  const direkturs = getDirekturs(item);
  const komisaris = getKomisaris(item);
  const saham = getPemegangSaham(item);

  return (
    <div className="detail-panel">
      {profile && (
        <div className="detail-section">
          <h3>Profil Perusahaan</h3>
          <div className="detail-grid">
            <div className="detail-row">
              <span className="label">Nama:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.NamaEmiten} searchTerm={searchTerm} />
                ) : (
                  profile.NamaEmiten
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Sektor:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.Sektor} searchTerm={searchTerm} />
                ) : (
                  profile.Sektor
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Sub Sektor:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.SubSektor} searchTerm={searchTerm} />
                ) : (
                  profile.SubSektor
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Industri:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.Industri} searchTerm={searchTerm} />
                ) : (
                  profile.Industri
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Sub Industri:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.SubIndustri} searchTerm={searchTerm} />
                ) : (
                  profile.SubIndustri
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Papan Pencatatan:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.PapanPencatatan} searchTerm={searchTerm} />
                ) : (
                  profile.PapanPencatatan
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Telepon:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.Telepon} searchTerm={searchTerm} />
                ) : (
                  profile.Telepon
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Email:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.Email} searchTerm={searchTerm} />
                ) : (
                  profile.Email
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Website:</span>
              <span>
                {profile.Website && (
                  <a
                    href={`https://${profile.Website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {searchTerm ? (
                      <HighlightText text={profile.Website} searchTerm={searchTerm} />
                    ) : (
                      profile.Website
                    )}
                  </a>
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Alamat:</span>
              <span>
                {searchTerm ? (
                  <HighlightText text={profile.Alamat} searchTerm={searchTerm} />
                ) : (
                  profile.Alamat
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {direkturs.length > 0 && (
        <div className="detail-section">
          <h3>Direktur ({direkturs.length})</h3>
          <div className="list-table">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Jabatan</th>
                </tr>
              </thead>
              <tbody>
                {direkturs.map((d, idx) => (
                  <tr key={idx}>
                    <td>
                      {searchTerm ? (
                        <HighlightText text={d.Nama} searchTerm={searchTerm} />
                      ) : (
                        d.Nama
                      )}
                    </td>
                    <td>
                      {searchTerm ? (
                        <HighlightText text={d.Jabatan} searchTerm={searchTerm} />
                      ) : (
                        d.Jabatan
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {komisaris.length > 0 && (
        <div className="detail-section">
          <h3>Komisaris ({komisaris.length})</h3>
          <div className="list-table">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Jabatan</th>
                  <th>Independen</th>
                </tr>
              </thead>
              <tbody>
                {komisaris.map((k, idx) => (
                  <tr key={idx}>
                    <td>
                      {searchTerm ? (
                        <HighlightText text={k.Nama} searchTerm={searchTerm} />
                      ) : (
                        k.Nama
                      )}
                    </td>
                    <td>
                      {searchTerm ? (
                        <HighlightText text={k.Jabatan} searchTerm={searchTerm} />
                      ) : (
                        k.Jabatan
                      )}
                    </td>
                    <td>{k.Independen ? "Ya" : "Tidak"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {saham.length > 0 && (
        <div className="detail-section">
          <h3>Pemegang Saham Utama ({saham.length})</h3>
          <div className="list-table">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Kategori</th>
                  <th>Persentase</th>
                  <th>Pengendali</th>
                </tr>
              </thead>
              <tbody>
                {saham.slice(0, 20).map((s, idx) => (
                  <tr key={idx}>
                    <td>
                      {searchTerm ? (
                        <HighlightText text={s.Nama} searchTerm={searchTerm} />
                      ) : (
                        s.Nama
                      )}
                    </td>
                    <td>
                      {searchTerm ? (
                        <HighlightText text={s.Kategori} searchTerm={searchTerm} />
                      ) : (
                        s.Kategori
                      )}
                    </td>
                    <td>{s.Persentase.toFixed(2)}%</td>
                    <td>{s.Pengendali ? "Ya" : "Tidak"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EmitenDetailPage({ onNavigateToDashboard }: EmitenDetailPageProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [expandAll, setExpandAll] = useState(false);

  // If searching, fetch all data for search. Otherwise paginate.
  const offset = searchTerm ? 0 : (currentPage - 1) * ITEMS_PER_PAGE;
  const { data, loading, error, total } = useEmitenDetail({
    limit: searchTerm ? 10000 : ITEMS_PER_PAGE,
    offset: offset,
    search: searchTerm || undefined,
  });

  // Filter data for display
  const displayData = useMemo(() => {
    if (!searchTerm) return data;

    const lowerSearch = searchTerm.toLowerCase();
    return data.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(lowerSearch)
    );
  }, [data, searchTerm]);

  const totalPages = searchTerm
    ? Math.ceil(displayData.length / ITEMS_PER_PAGE)
    : Math.ceil(total / ITEMS_PER_PAGE);

  const paginatedData = useMemo(() => {
    if (!searchTerm) {
      // Hook already paginated the data, use it directly
      return data;
    }
    
    // When searching, slice for pagination
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIdx = startIdx + ITEMS_PER_PAGE;
    return displayData.slice(startIdx, endIdx);
  }, [displayData, currentPage, searchTerm, data]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const toggleExpand = (kode: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(kode)) {
      newExpanded.delete(kode);
    } else {
      newExpanded.add(kode);
    }
    setExpandedRows(newExpanded);
  };

  const handleExpandAll = () => {
    if (expandAll) {
      setExpandedRows(new Set());
      setExpandAll(false);
    } else {
      const allKodes = new Set(paginatedData.map((item) => item.kode_emiten));
      setExpandedRows(allKodes);
      setExpandAll(true);
    }
  };

  // Reset expand all when paginating
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setExpandAll(false);
  };

  if (error) {
    return (
      <div className="emiten-detail-page error">
        <h1>Error</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="emiten-detail-page">
      <div className="header">
        <div className="header-top">
          <button className="back-btn" onClick={onNavigateToDashboard}>
            ← Kembali ke Dashboard
          </button>
          <h1>Detail Emiten</h1>
        </div>
        <div className="search-box">
          <input
            type="text"
            placeholder="Cari berdasarkan kode, nama, direktur, komisaris, dll..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <span className="search-result-count">
              {displayData.length} hasil ditemukan
            </span>
          )}
        </div>
      </div>

      {loading && <div className="loading">Loading...</div>}

      {paginatedData.length === 0 && !loading && (
        <div className="no-data">
          {searchTerm ? "Tidak ada hasil pencarian" : "Tidak ada data"}
        </div>
      )}

      {paginatedData.length > 0 && (
        <div className="table-with-pagination">
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination pagination-left">
              <button
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                First
              </button>
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                Prev
              </button>

              <div className="page-numbers">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`page-num ${
                        currentPage === pageNum ? "active" : ""
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                Next
              </button>
              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                Last
              </button>

              <span className="page-info">
                Page {currentPage} of {totalPages} ({displayData.length} total)
              </span>
            </div>
          )}

          <>
          <div className="table-container">
            <div className="expand-all-control">
              <label>
                <input
                  type="checkbox"
                  checked={expandAll}
                  onChange={handleExpandAll}
                />
                Expand All
              </label>
            </div>
            <table className="emiten-table">
              <thead>
                <tr>
                  <th style={{ width: "50px" }}>Aksi</th>
                  <th style={{ width: "100px" }}>Kode Emiten</th>
                  <th>Nama Emiten</th>
                  <th style={{ width: "150px" }}>Sektor</th>
                  <th style={{ width: "150px" }}>Industri</th>
                  <th style={{ width: "120px" }}>Papan</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((item) => {
                  const profile = getProfile(item);
                  const isExpanded = expandedRows.has(item.kode_emiten);

                  return (
                    <React.Fragment key={item.kode_emiten}>
                      <tr className="table-row">
                        <td className="action-cell">
                          <button
                            onClick={() => toggleExpand(item.kode_emiten)}
                            className={`expand-btn ${isExpanded ? "expanded" : ""}`}
                          >
                            {isExpanded ? "−" : "+"}
                          </button>
                        </td>
                        <td className="kode-cell">
                          {searchTerm ? (
                            <HighlightText text={item.kode_emiten} searchTerm={searchTerm} />
                          ) : (
                            item.kode_emiten
                          )}
                        </td>
                        <td className="nama-cell">
                          {searchTerm ? (
                            <HighlightText text={profile?.NamaEmiten || "—"} searchTerm={searchTerm} />
                          ) : (
                            profile?.NamaEmiten || "—"
                          )}
                        </td>
                        <td>
                          {searchTerm ? (
                            <HighlightText text={profile?.Sektor || "—"} searchTerm={searchTerm} />
                          ) : (
                            profile?.Sektor || "—"
                          )}
                        </td>
                        <td>
                          {searchTerm ? (
                            <HighlightText text={profile?.Industri || "—"} searchTerm={searchTerm} />
                          ) : (
                            profile?.Industri || "—"
                          )}
                        </td>
                        <td>
                          {searchTerm ? (
                            <HighlightText text={profile?.PapanPencatatan || "—"} searchTerm={searchTerm} />
                          ) : (
                            profile?.PapanPencatatan || "—"
                          )}
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="expanded-row">
                          <td colSpan={6}>
                            <ExpandedDetail item={item} searchTerm={searchTerm} />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
        </div>
      )}
    </div>
  );
}
