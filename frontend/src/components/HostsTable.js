import React, { useState } from 'react';
import '../styles/HostsTable.css';

function HostsTable({ hosts, onHostClick }) {
    const [sortConfig, setSortConfig] = useState({ key: 'status', direction: 'asc' });
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const filteredHosts = hosts.filter(host =>
        host.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        host.lab.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const sortedHosts = [...filteredHosts].sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (typeof aVal === 'string') {
            return sortConfig.direction === 'asc'
                ? aVal.localeCompare(bVal)
                : bVal.localeCompare(aVal);
        }
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
    });

    // Pagination logic
    const totalPages = Math.ceil(sortedHosts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedHosts = sortedHosts.slice(startIndex, startIndex + itemsPerPage);

    const handleSort = (key) => {
        setSortConfig({
            key,
            direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
        });
        setCurrentPage(1); // Reset to first page on sort
    };

    const goToPage = (page) => {
        const pageNum = Math.max(1, Math.min(page, totalPages));
        setCurrentPage(pageNum);
    };

    return (
        <div className="hosts-table-container">
            <input
                type="text"
                placeholder="Search hosts..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="table-wrapper">
                <table className="hosts-table">
                    <thead>
                        <tr>
                            <th onClick={() => handleSort('name')}>Hostname</th>
                            <th onClick={() => handleSort('lab')}>Lab</th>
                            <th onClick={() => handleSort('status')}>Status</th>
                            <th onClick={() => handleSort('cpu')}>CPU</th>
                            <th onClick={() => handleSort('mem')}>Memory</th>
                            <th onClick={() => handleSort('disk')}>Disk</th>
                            <th onClick={() => handleSort('health')}>Health</th>
                            <th>Uptime</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedHosts.map(host => (
                            <tr key={host.id} className={`host-row status-${host.status}`} onClick={() => onHostClick && onHostClick(host)} style={{ cursor: 'pointer' }}>
                                <td className="hostname">{host.name}</td>
                                <td>{host.lab}</td>
                                <td>
                                    <span className={`status-badge ${host.status}`}>
                                        {host.status.toUpperCase()}
                                    </span>
                                </td>
                                <td>
                                    <div className="metric-bar">
                                        <div className="metric-value" style={{ color: host.cpu > 80 ? '#e74c3c' : '#27ae60' }}>
                                            {host.cpu}%
                                        </div>
                                        <div className="metric-bar-bg">
                                            <div className="metric-fill" style={{ width: `${host.cpu}%` }}></div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div className="metric-bar">
                                        <div className="metric-value" style={{ color: host.mem > 80 ? '#e74c3c' : '#27ae60' }}>
                                            {host.mem}%
                                        </div>
                                        <div className="metric-bar-bg">
                                            <div className="metric-fill" style={{ width: `${host.mem}%` }}></div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div className="metric-bar">
                                        <div className="metric-value" style={{ color: host.disk > 80 ? '#e74c3c' : '#27ae60' }}>
                                            {host.disk}%
                                        </div>
                                        <div className="metric-bar-bg">
                                            <div className="metric-fill" style={{ width: `${host.disk}%` }}></div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className={`health-badge ${host.health}`}>
                                        {host.health.toUpperCase()}
                                    </span>
                                </td>
                                <td>{host.uptimeFormatted}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="table-pagination">
                <div className="pagination-info">
                    Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedHosts.length)} of {sortedHosts.length} hosts (Page {currentPage} of {totalPages})
                </div>
                <div className="pagination-controls">
                    <button
                        className="page-btn"
                        onClick={() => goToPage(1)}
                        disabled={currentPage === 1}
                    >
                        ⟨⟨ First
                    </button>
                    <button
                        className="page-btn"
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        ⟨ Prev
                    </button>

                    <div className="page-numbers">
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter(page => Math.abs(page - currentPage) <= 2 || page === 1 || page === totalPages)
                            .map((page, idx, arr) => {
                                if (idx > 0 && arr[idx - 1] !== page - 1) {
                                    return <span key={`dots-${page}`} className="page-dots">...</span>;
                                }
                                return (
                                    <button
                                        key={page}
                                        className={`page-num ${currentPage === page ? 'active' : ''}`}
                                        onClick={() => goToPage(page)}
                                    >
                                        {page}
                                    </button>
                                );
                            })
                        }
                    </div>

                    <button
                        className="page-btn"
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    >
                        Next ⟩
                    </button>
                    <button
                        className="page-btn"
                        onClick={() => goToPage(totalPages)}
                        disabled={currentPage === totalPages}
                    >
                        Last ⟩⟩
                    </button>
                </div>
            </div>
        </div>
    );
}

export default HostsTable;
