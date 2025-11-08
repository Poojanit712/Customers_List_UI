import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Search, ChevronDown, ChevronUp, Filter } from 'lucide-react';

// --- MODIFIED LOCAL IMAGE IMPORTS ---
import doubletickLogo from './media/Doubletick Logo.png'; // Used for the header logo
import userAvatarImage from './media/test_user-3.png';    // Used for the "Added by" icon
// Note: test_Filter.png and test_Search-3.png are imported but not used 
// as the component uses Lucide icons (<Filter /> and <Search />) in those spots.

// Generate 1M customer records
const generateCustomers = (count) => {
  const customers = [];
  const names = ['John', 'Jane', 'Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank'];
  const lastNames = ['Smith', 'Doe', 'Johnson', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson'];
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'company.com'];

  for (let i = 1; i <= count; i++) {
    const firstName = names[Math.floor(Math.random() * names.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const score = Math.floor(Math.random() * 100);

    customers.push({
      id: i,
      name: `${firstName} ${lastName}`,
      phone: `+1${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domains[Math.floor(Math.random() * domains.length)]}`,
      score: score,
      lastMessageAt: new Date(2024, 6, 12, 12, 45).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }),
      addedBy: 'Kartikey Mishra',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`
    });
  }

  return customers;
};

const CustomersList = () => {
  const [allCustomers] = useState(() => generateCustomers(1000000));
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [displayedCustomers, setDisplayedCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const containerRef = useRef(null);
  const searchTimeoutRef = useRef(null);
  const ROWS_PER_PAGE = 30;
  const [currentPage, setCurrentPage] = useState(1);

  // Initial load
  useEffect(() => {
    setFilteredCustomers(allCustomers);
    setDisplayedCustomers(allCustomers.slice(0, ROWS_PER_PAGE));
  }, [allCustomers]);

  // Debounced search
  const handleSearch = useCallback((value) => {
    setSearchTerm(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setLoading(true);

      if (!value.trim()) {
        setFilteredCustomers(allCustomers);
        setDisplayedCustomers(allCustomers.slice(0, ROWS_PER_PAGE));
        setCurrentPage(1);
      } else {
        const searchLower = value.toLowerCase();
        const filtered = allCustomers.filter(customer =>
          customer.name.toLowerCase().includes(searchLower) ||
          customer.email.toLowerCase().includes(searchLower) ||
          customer.phone.includes(searchLower)
        );
        setFilteredCustomers(filtered);
        setDisplayedCustomers(filtered.slice(0, ROWS_PER_PAGE));
        setCurrentPage(1);
      }

      setLoading(false);
    }, 250);
  }, [allCustomers]);

  // Sorting
  const handleSort = useCallback((field) => {
    const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortDirection(newDirection);
    const sorted = [...filteredCustomers].sort((a, b) => {
      let aVal = a[field];
      let bVal = b[field];
      if (field === 'score') {
        aVal = parseInt(aVal);
        bVal = parseInt(bVal);
      }
      if (aVal < bVal) return newDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return newDirection === 'asc' ? 1 : -1;
      return 0;
    });
    setFilteredCustomers(sorted);
    setDisplayedCustomers(sorted.slice(0, currentPage * ROWS_PER_PAGE));
  }, [filteredCustomers, sortField, sortDirection, currentPage]);

  // Infinite scroll
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;

    if (scrollTop + clientHeight >= scrollHeight - 100) {
      const nextPage = currentPage + 1;
      const startIdx = currentPage * ROWS_PER_PAGE;
      const endIdx = nextPage * ROWS_PER_PAGE;

      if (startIdx < filteredCustomers.length) {
        setDisplayedCustomers(prev => [
          ...prev,
          ...filteredCustomers.slice(startIdx, endIdx)
        ]);
        setCurrentPage(nextPage);
      }
    }
  }, [currentPage, filteredCustomers]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Header */}
      <div style={{ padding: '24px 32px', backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '0 0 8px 0', color: '#111827' }}>
          2025 - Frontend Assignment - Customers List
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', fontSize: '14px' }}>
          {/* MODIFIED: Replaced remote URL with local 'doubletickLogo' image import */}
          <img src={doubletickLogo} alt="DoubleTick" style={{ width: '20px', height: '20px' }} />
          <span style={{ fontWeight: '600', color: '#059669' }}>DoubleTick</span>
        </div>
      </div>
      {/* Controls */}
      <div style={{ padding: '16px 32px', backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <span style={{ fontSize: '14px', color: '#6b7280' }}>All Customers</span>
          <span style={{
            backgroundColor: '#e0f2fe',
            color: '#0369a1',
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '12px',
            fontWeight: '600'
          }}>
            {filteredCustomers.length.toLocaleString()}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            padding: '8px 12px',
            backgroundColor: 'white'
          }}>
            <Search size={18} color="#9ca3af" />
            <input
              type="text"
              placeholder="Search Customers"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                marginLeft: '8px',
                width: '100%',
                fontSize: '14px'
              }}
            />
          </div>

          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              backgroundColor: 'white',
              cursor: 'pointer',
              fontSize: '14px',
              color: '#374151'
            }}
          >
            <Filter size={16} />
            Add Filters
          </button>
        </div>
        {isFilterOpen && (
          <div style={{
            marginTop: '12px',
            padding: '12px',
            border: '1px solid #e5e7eb',
            borderRadius: '6px',
            backgroundColor: '#f9fafb'
          }}>
            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
              Filter 1
            </div>
            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
              Filter 2
            </div>
            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
              Filter 3
            </div>
            <div style={{ fontSize: '13px', color: '#6b7280' }}>
              Filter 4
            </div>
          </div>
        )}
      </div>
      {/* Table */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          overflow: 'auto',
          backgroundColor: 'white',
          margin: '0 32px 32px 32px',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{
            position: 'sticky',
            top: 0,
            backgroundColor: '#f9fafb',
            zIndex: 10,
            borderBottom: '2px solid #e5e7eb'
          }}>
            <tr>
              <th style={{ padding: '12px 16px', textAlign: 'left', width: '40px' }}>
                <input type="checkbox" />
              </th>
              <th
                onClick={() => handleSort('name')}
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Customer <SortIcon field="name" />
                </div>
              </th>
              <th
                onClick={() => handleSort('phone')}
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Phone <SortIcon field="phone" />
                </div>
              </th>
              <th
                onClick={() => handleSort('score')}
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Score <SortIcon field="score" />
                </div>
              </th>
              <th
                onClick={() => handleSort('email')}
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Email <SortIcon field="email" />
                </div>
              </th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                Last message sent at
              </th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                Added by
              </th>
            </tr>
          </thead>
          <tbody>
            {displayedCustomers.map((customer, idx) => (
              <tr
                key={customer.id}
                style={{
                  borderBottom: '1px solid #f3f4f6',
                  backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? 'white' : '#fafafa'}
              >
                <td style={{ padding: '12px 16px' }}>
                  <input type="checkbox" />
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={customer.avatar}
                      alt={customer.name}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#f3f4f6'
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: '500', color: '#111827', fontSize: '14px' }}>
                        {customer.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                        +91{customer.id.toString().padStart(10, '0')}
                      </div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px 16px', fontSize: '14px', color: '#6b7280' }}>
                  {customer.phone}
                </td>
                <td style={{ padding: '12px 16px', fontSize: '14px', color: '#6b7280' }}>
                  {customer.score}
                </td>
                <td style={{ padding: '12px 16px', fontSize: '14px', color: '#6b7280' }}>
                  {customer.email}
                </td>
                <td style={{ padding: '12px 16px', fontSize: '14px', color: '#6b7280' }}>
                  {customer.lastMessageAt}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#6b7280' }}>
                    {/* MODIFIED: Replaced unicode '👤' with local 'userAvatarImage' image import */}
                    <img
                      src={userAvatarImage}
                      alt="User Icon"
                      style={{ width: '16px', height: '16px' }}
                    />
                    {customer.addedBy}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {loading && (
          <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}>
            Loading...
          </div>
        )}

        {displayedCustomers.length < filteredCustomers.length && !loading && (
          <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
            Scroll down to load more... ({displayedCustomers.length.toLocaleString()} of {filteredCustomers.length.toLocaleString()} shown)
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomersList;