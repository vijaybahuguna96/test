import { useState, useRef, useEffect } from 'react';
import { HexColorPicker } from 'react-colorful';

// Available fonts
const FONT_FAMILIES = [
  'Poppins',
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Arial',
  'Georgia',
  'Times New Roman',
  'Courier New',
  'Verdana',
  'Comic Sans MS'
];

// Mock user data with status and shop details
const initialUsers = [
  { id: 1, name: 'Rajesh Kumar', mobile: '+91 98765 43210', status: 'active' as const, shopName: 'Kumar Electronics', shopAddress: 'Shop No. 15, MG Road, Mumbai' },
  { id: 2, name: 'Priya Sharma', mobile: '+91 98765 43211', status: 'active' as const, shopName: 'Sharma Traders', shopAddress: 'Plot 42, Sector 18, Delhi' },
  { id: 3, name: 'Amit Patel', mobile: '+91 98765 43212', status: 'inactive' as const, shopName: 'Patel Hardware', shopAddress: 'Near Bus Stand, Ahmedabad' },
  { id: 4, name: 'Sneha Desai', mobile: '+91 98765 43213', status: 'active' as const, shopName: 'Desai Fashion Hub', shopAddress: 'Market Road, Pune' },
  { id: 5, name: 'Vikram Singh', mobile: '+91 98765 43214', status: 'blocked' as const, shopName: 'Singh General Store', shopAddress: 'Main Bazar, Jaipur' },
  { id: 6, name: 'Anita Reddy', mobile: '+91 98765 43215', status: 'active' as const, shopName: 'Reddy Textiles', shopAddress: 'Commercial Street, Bangalore' },
  { id: 7, name: 'Suresh Nair', mobile: '+91 98765 43216', status: 'active' as const, shopName: 'Nair Provisions', shopAddress: 'Temple Road, Kochi' },
  { id: 8, name: 'Kavita Joshi', mobile: '+91 98765 43217', status: 'inactive' as const, shopName: 'Joshi Jewellers', shopAddress: 'Gold Market, Surat' },
];

// Mock campaigns
const mockCampaigns = [
  { id: 1, name: 'Diwali Special', sent: 150, pending: 0, date: '2026-03-25', status: 'completed' },
  { id: 2, name: 'New Year Wishes', sent: 89, pending: 11, date: '2026-03-28', status: 'active' },
  { id: 3, name: 'Product Launch', sent: 0, pending: 200, date: '2026-04-05', status: 'scheduled' },
];

interface TextElement {
  id: string;
  text: string;
  size: number;
  color: string;
  align: 'left' | 'center' | 'right';
  isDynamic: boolean;
  fontFamily: string;
}

interface SavedBanner {
  id: number;
  name: string;
  image: string;
  footerHeight: number;
  bgType: 'solid' | 'gradient';
  solidColor: string;
  gradientColor1: string;
  gradientColor2: string;
  textElements: TextElement[];
  createdAt: string;
}

type UserStatus = 'active' | 'blocked' | 'inactive';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [users, setUsers] = useState(initialUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [previewName, setPreviewName] = useState('John Doe');
  const [previewShopName, setPreviewShopName] = useState('Your Shop Name');
  const [previewShopAddress, setPreviewShopAddress] = useState('Shop Address Here');
  const [dragOver, setDragOver] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  // Saved Banners
  const [savedBanners, setSavedBanners] = useState<SavedBanner[]>([]);
  const [bannerName, setBannerName] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Scheduler state
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleDateTime, setScheduleDateTime] = useState('');
  const [selectedBanner, setSelectedBanner] = useState<number | null>(null);
  const [userSelectionType, setUserSelectionType] = useState<'all' | 'specific'>('all');
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);

  // Current Banner being edited
  const [currentBanner, setCurrentBanner] = useState({
    image: null as string | null,
    footerHeight: 100,
    bgType: 'solid' as 'solid' | 'gradient',
    solidColor: '#4CAF50',
    gradientColor1: '#667eea',
    gradientColor2: '#764ba2',
    textElements: [
      {
        id: '1',
        text: 'Hello,',
        size: 24,
        color: '#ffffff',
        align: 'center' as const,
        isDynamic: false,
        fontFamily: 'Poppins'
      },
      {
        id: '2',
        text: '{name}',
        size: 32,
        color: '#ffffff',
        align: 'center' as const,
        isDynamic: true,
        fontFamily: 'Poppins'
      }
    ]
  });

  const [selectedTextElement, setSelectedTextElement] = useState<string | null>(null);
  const [showColorPicker, setShowColorPicker] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Stats
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === 'active').length;
  const blockedUsers = users.filter(u => u.status === 'blocked').length;
  const inactiveUsers = users.filter(u => u.status === 'inactive').length;

  // Pagination
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.mobile.includes(searchTerm) ||
    user.shopName.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  // Logout handler
  const handleLogout = () => {
    // Could redirect to login or show confirmation
    alert('Logged out successfully!');
  };

  // Toggle sidebar
  const toggleSidebar = () => {
    if (window.innerWidth <= 992) {
      setSidebarVisible(!sidebarVisible);
    } else {
      setSidebarCollapsed(!sidebarCollapsed);
    }
  };

  // Change user status
  const changeUserStatus = (userId: number, newStatus: UserStatus) => {
    setUsers(users.map(user =>
      user.id === userId ? { ...user, status: newStatus } : user
    ));
  };

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setUploading(true);
    setTimeout(() => {
      setUploadSuccess(true);
      setUploading(false);
      setTimeout(() => setUploadSuccess(false), 5000);
    }, 1500);
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Handle banner image upload - immediate preview
  const handleBannerUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        setCurrentBanner({ ...currentBanner, image: imageUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  // Save Banner to Database
  const handleSaveBanner = () => {
    if (!currentBanner.image) {
      alert('Please upload a banner image first!');
      return;
    }
    if (!bannerName.trim()) {
      alert('Please enter a banner name!');
      return;
    }

    const newBanner: SavedBanner = {
      id: Date.now(),
      name: bannerName,
      image: currentBanner.image,
      footerHeight: currentBanner.footerHeight,
      bgType: currentBanner.bgType,
      solidColor: currentBanner.solidColor,
      gradientColor1: currentBanner.gradientColor1,
      gradientColor2: currentBanner.gradientColor2,
      textElements: currentBanner.textElements,
      createdAt: new Date().toISOString()
    };

    setSavedBanners([...savedBanners, newBanner]);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
    setBannerName('');
  };

  // Add new text element
  const addTextElement = () => {
    const newElement: TextElement = {
      id: Date.now().toString(),
      text: 'New Text',
      size: 24,
      color: '#ffffff',
      align: 'center',
      isDynamic: false,
      fontFamily: 'Poppins'
    };
    setCurrentBanner({
      ...currentBanner,
      textElements: [...currentBanner.textElements, newElement]
    });
  };

  // Update text element
  const updateTextElement = (id: string, updates: Partial<TextElement>) => {
    setCurrentBanner({
      ...currentBanner,
      textElements: currentBanner.textElements.map(el =>
        el.id === id ? { ...el, ...updates } : el
      )
    });
  };

  // Delete text element
  const deleteTextElement = (id: string) => {
    setCurrentBanner({
      ...currentBanner,
      textElements: currentBanner.textElements.filter(el => el.id !== id)
    });
  };

  // Get footer background
  const getFooterBackground = () => {
    if (currentBanner.bgType === 'gradient') {
      return `linear-gradient(135deg, ${currentBanner.gradientColor1}, ${currentBanner.gradientColor2})`;
    }
    return currentBanner.solidColor;
  };

  // Render text with dynamic name replacement
  const renderText = (text: string, isDynamic: boolean) => {
    if (isDynamic) {
      if (text === '{name}') return previewName;
      if (text === '{shopName}') return previewShopName;
      if (text === '{shopAddress}') return previewShopAddress;
    }
    return text;
  };

  // Toggle user selection for specific users
  const toggleUserSelection = (userId: number) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  // Schedule campaign
  const handleScheduleCampaign = () => {
    if (!selectedBanner) {
      alert('Please select a banner!');
      return;
    }
    if (scheduleEnabled && !scheduleDateTime) {
      alert('Please select date and time!');
      return;
    }
    if (userSelectionType === 'specific' && selectedUsers.length === 0) {
      alert('Please select at least one user!');
      return;
    }

    const banner = savedBanners.find(b => b.id === selectedBanner);
    const activeSelectedUsers = userSelectionType === 'all' 
      ? users.filter(u => u.status === 'active')
      : users.filter(u => selectedUsers.includes(u.id) && u.status === 'active');
    
    alert(`Campaign scheduled successfully!\nBanner: ${banner?.name}\nActive Users: ${activeSelectedUsers.length}\nSchedule: ${scheduleEnabled ? scheduleDateTime : 'Send Now'}`);
    
    // Reset
    setSelectedBanner(null);
    setUserSelectionType('all');
    setSelectedUsers([]);
    setScheduleDateTime('');
  };

  // Close color picker when clicking outside
  useEffect(() => {
    const handleClick = () => {
      setShowColorPicker(null);
      setShowProfileDropdown(false);
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const menuItems = [
    { id: 'dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { id: 'users', icon: 'bi-people', label: 'Users' },
    { id: 'banner', icon: 'bi-image', label: 'Banner Manager' },
    { id: 'campaigns', icon: 'bi-megaphone', label: 'Campaigns' },
    { id: 'scheduler', icon: 'bi-calendar-event', label: 'Scheduler' },
    { id: 'settings', icon: 'bi-gear', label: 'Settings' },
  ];

  // Get status badge style
  const getStatusBadgeStyle = (status: UserStatus) => {
    switch (status) {
      case 'active':
        return { backgroundColor: '#d4edda', color: '#155724' };
      case 'blocked':
        return { backgroundColor: '#f8d7da', color: '#721c24' };
      case 'inactive':
        return { backgroundColor: '#fff3cd', color: '#856404' };
    }
  };

  return (
    <div className="dashboard-wrapper">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${sidebarVisible ? 'show' : ''}`}>
        <div className="sidebar-brand">
          <h3>
            <i className="bi bi-whatsapp"></i>
            <span className="brand-text"> Banner</span>
          </h3>
        </div>
        <nav className="sidebar-nav">
          <ul className="nav flex-column">
            {menuItems.map(item => (
              <li className="nav-item" key={item.id}>
                <a
                  href="#"
                  className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab(item.id);
                    if (window.innerWidth <= 992) {
                      setSidebarVisible(false);
                    }
                  }}
                >
                  <i className={`bi ${item.icon}`}></i>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        {/* Top Navbar */}
        <nav className="top-navbar">
          <div className="navbar-left">
            <button className="toggle-btn" onClick={toggleSidebar}>
              <i className="bi bi-list"></i>
            </button>
            <div className="search-bar-navbar">
              <i className="bi bi-search"></i>
              <input type="text" placeholder="Search..." />
            </div>
          </div>
          <div className="navbar-right">
            <div className="notification-icon">
              <i className="bi bi-bell"></i>
              <span className="notification-badge">3</span>
            </div>
            <div className="profile-dropdown" onClick={(e) => e.stopPropagation()}>
              <img
                src="https://ui-avatars.com/api/?name=Admin&background=4CAF50&color=fff&size=128"
                alt="Profile"
                className="profile-img"
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              />
              <div className={`dropdown-menu-custom ${showProfileDropdown ? 'show' : ''}`}>
                <div className="dropdown-item-custom">
                  <i className="bi bi-person"></i>
                  <span>My Profile</span>
                </div>
                <div className="dropdown-item-custom">
                  <i className="bi bi-gear"></i>
                  <span>Settings</span>
                </div>
                <div className="dropdown-divider-custom"></div>
                <div className="dropdown-item-custom" onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right"></i>
                  <span>Logout</span>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Dashboard Content */}
        <div className="dashboard-content">
          {/* Dashboard Overview Tab */}
          {activeTab === 'dashboard' && (
            <>
              <h2 className="page-title">Dashboard Overview</h2>

              {/* Stats Cards */}
              <div className="row g-4 mb-4">
                <div className="col-lg-3 col-md-6">
                  <div className="stats-card">
                    <div className="stats-icon primary">
                      <i className="bi bi-people"></i>
                    </div>
                    <div className="stats-title">Total Users</div>
                    <div className="stats-value">{totalUsers}</div>
                  </div>
                </div>
                <div className="col-lg-3 col-md-6">
                  <div className="stats-card">
                    <div className="stats-icon success">
                      <i className="bi bi-check-circle"></i>
                    </div>
                    <div className="stats-title">Active Users</div>
                    <div className="stats-value">{activeUsers}</div>
                  </div>
                </div>
                <div className="col-lg-3 col-md-6">
                  <div className="stats-card">
                    <div className="stats-icon info">
                      <i className="bi bi-collection"></i>
                    </div>
                    <div className="stats-title">Saved Banners</div>
                    <div className="stats-value">{savedBanners.length}</div>
                  </div>
                </div>
                <div className="col-lg-3 col-md-6">
                  <div className="stats-card">
                    <div className="stats-icon" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                      <i className="bi bi-ban"></i>
                    </div>
                    <div className="stats-title">Blocked Users</div>
                    <div className="stats-value">{blockedUsers}</div>
                  </div>
                </div>
              </div>

              {/* Upload Section */}
              <div className="custom-card mb-4">
                <div className="custom-card-header">
                  <h5 className="custom-card-title">
                    <i className="bi bi-file-earmark-spreadsheet me-2"></i>
                    Upload Excel File
                  </h5>
                </div>
                <div className="custom-card-body">
                  {uploadSuccess && (
                    <div className="alert alert-success custom-alert mb-3" role="alert">
                      <i className="bi bi-check-circle-fill me-2"></i>
                      File uploaded successfully! Users have been imported.
                    </div>
                  )}
                  <div
                    className={`upload-box ${dragOver ? 'dragover' : ''}`}
                    onClick={handleUploadClick}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div className="upload-icon">
                      <i className="bi bi-cloud-upload"></i>
                    </div>
                    <div className="upload-text">
                      Drag & Drop your Excel file here
                    </div>
                    <div className="upload-subtext">
                      or click to browse (Supported: .xlsx, .xls, .csv)
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept=".xlsx,.xls,.csv"
                      style={{ display: 'none' }}
                    />
                  </div>
                  {uploading && (
                    <div className="progress-custom">
                      <div className="progress-bar-custom" style={{ width: '100%' }}></div>
                    </div>
                  )}
                  <div className="text-center mt-3">
                    <button className="btn btn-custom-primary" onClick={handleUploadClick}>
                      <i className="bi bi-upload me-2"></i>
                      Choose File
                    </button>
                  </div>
                </div>
              </div>

              {/* Saved Banners */}
              {savedBanners.length > 0 && (
                <div className="custom-card">
                  <div className="custom-card-header">
                    <h5 className="custom-card-title">
                      <i className="bi bi-collection me-2"></i>
                      Saved Banners ({savedBanners.length})
                    </h5>
                  </div>
                  <div className="custom-card-body">
                    <div className="row g-3">
                      {savedBanners.map(banner => (
                        <div key={banner.id} className="col-md-4">
                          <div style={{
                            border: '1px solid #e9ecef',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                          }}>
                            <img src={banner.image} alt={banner.name} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
                            <div style={{ padding: '12px' }}>
                              <strong style={{ display: 'block', marginBottom: '5px' }}>{banner.name}</strong>
                              <small style={{ color: '#6c757d' }}>
                                {new Date(banner.createdAt).toLocaleDateString()}
                              </small>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <>
              <h2 className="page-title">Users Management</h2>
              <div className="custom-card mb-4">
                <div className="custom-card-header d-flex justify-content-between align-items-center">
                  <h5 className="custom-card-title mb-0">
                    <i className="bi bi-people me-2"></i>
                    Distributors List
                  </h5>
                  <span className="badge bg-secondary">{filteredUsers.length} distributors</span>
                </div>
                <div className="custom-card-body">
                  {/* Search Box */}
                  <div className="search-box">
                    <i className="bi bi-search"></i>
                    <input
                      type="text"
                      placeholder="Search by name, mobile, or shop name..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                      }}
                    />
                  </div>

                  {/* Table */}
                  <div className="table-responsive">
                    <table className="table custom-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Distributor</th>
                          <th>Mobile</th>
                          <th>Shop Details</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentUsers.length > 0 ? (
                          currentUsers.map((user, index) => (
                            <tr key={user.id}>
                              <td>{indexOfFirstUser + index + 1}</td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <img
                                    src={`https://ui-avatars.com/api/?name=${user.name}&background=random&size=40`}
                                    alt={user.name}
                                    className="rounded-circle me-2"
                                    width="40"
                                    height="40"
                                  />
                                  <span>{user.name}</span>
                                </div>
                              </td>
                              <td>
                                <i className="bi bi-phone me-2"></i>
                                {user.mobile}
                              </td>
                              <td>
                                <div style={{ fontSize: '13px' }}>
                                  <strong style={{ display: 'block', marginBottom: '3px' }}>{user.shopName}</strong>
                                  <small style={{ color: '#6c757d' }}>{user.shopAddress}</small>
                                </div>
                              </td>
                              <td>
                                <span 
                                  className="status-badge" 
                                  style={getStatusBadgeStyle(user.status)}
                                >
                                  {user.status === 'active' && <i className="bi bi-check-circle me-1"></i>}
                                  {user.status === 'blocked' && <i className="bi bi-ban me-1"></i>}
                                  {user.status === 'inactive' && <i className="bi bi-clock me-1"></i>}
                                  {user.status.toUpperCase()}
                                </span>
                              </td>
                              <td>
                                <select 
                                  className="form-select form-select-sm"
                                  value={user.status}
                                  onChange={(e) => changeUserStatus(user.id, e.target.value as UserStatus)}
                                  style={{
                                    borderRadius: '6px',
                                    fontSize: '13px',
                                    padding: '6px 12px',
                                    cursor: 'pointer',
                                    minWidth: '120px'
                                  }}
                                >
                                  <option value="active">Active</option>
                                  <option value="inactive">Inactive</option>
                                  <option value="blocked">Blocked</option>
                                </select>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="text-center py-4">
                              <i className="bi bi-inbox" style={{ fontSize: '48px', color: '#6c757d' }}></i>
                              <p className="mt-2 mb-0" style={{ color: '#6c757d' }}>No users found</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="pagination-custom">
                      <button
                        className="page-btn"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        <i className="bi bi-chevron-left"></i>
                      </button>
                      {[...Array(totalPages)].map((_, i) => (
                        <button
                          key={i}
                          className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                          onClick={() => setCurrentPage(i + 1)}
                        >
                          {i + 1}
                        </button>
                      ))}
                      <button
                        className="page-btn"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                      >
                        <i className="bi bi-chevron-right"></i>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* User Statistics */}
              <div className="row g-4">
                <div className="col-md-4">
                  <div className="custom-card">
                    <div className="custom-card-body">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <div style={{ fontSize: '14px', color: '#6c757d', marginBottom: '5px' }}>Active</div>
                          <div style={{ fontSize: '24px', fontWeight: '700', color: '#28a745' }}>{activeUsers}</div>
                        </div>
                        <i className="bi bi-check-circle" style={{ fontSize: '40px', color: '#28a745', opacity: 0.3 }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="custom-card">
                    <div className="custom-card-body">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <div style={{ fontSize: '14px', color: '#6c757d', marginBottom: '5px' }}>Inactive</div>
                          <div style={{ fontSize: '24px', fontWeight: '700', color: '#ffc107' }}>{inactiveUsers}</div>
                        </div>
                        <i className="bi bi-clock" style={{ fontSize: '40px', color: '#ffc107', opacity: 0.3 }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="custom-card">
                    <div className="custom-card-body">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <div style={{ fontSize: '14px', color: '#6c757d', marginBottom: '5px' }}>Blocked</div>
                          <div style={{ fontSize: '24px', fontWeight: '700', color: '#dc3545' }}>{blockedUsers}</div>
                        </div>
                        <i className="bi bi-ban" style={{ fontSize: '40px', color: '#dc3545', opacity: 0.3 }}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Banner Manager Tab */}
          {activeTab === 'banner' && (
            <>
              <h2 className="page-title">Banner Manager & Customization</h2>
              
              {saveSuccess && (
                <div className="alert alert-success custom-alert mb-3" role="alert">
                  <i className="bi bi-check-circle-fill me-2"></i>
                  Banner saved successfully to database!
                </div>
              )}

              <div className="row g-4">
                {/* Banner Preview */}
                <div className="col-lg-7">
                  <div className="custom-card mb-4">
                    <div className="custom-card-header">
                      <h5 className="custom-card-title">
                        <i className="bi bi-eye me-2"></i>
                        Live Preview
                      </h5>
                    </div>
                    <div className="custom-card-body">
                      <div className="banner-canvas">
                        {currentBanner.image ? (
                          <img 
                            src={currentBanner.image} 
                            alt="Banner" 
                            className="banner-image"
                            style={{ height: '400px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div 
                            style={{ 
                              height: '400px',
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '24px'
                            }}
                          >
                            <div style={{ textAlign: 'center' }}>
                              <i className="bi bi-image" style={{ fontSize: '64px', display: 'block', marginBottom: '15px' }}></i>
                              <div>Upload Banner Image</div>
                            </div>
                          </div>
                        )}
                        <div 
                          className="banner-footer" 
                          style={{ 
                            background: getFooterBackground(),
                            height: `${currentBanner.footerHeight}px`,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '15px'
                          }}
                        >
                          {currentBanner.textElements.map((element) => (
                            <p 
                              key={element.id}
                              className="banner-text" 
                              style={{ 
                                fontSize: `${element.size}px`,
                                color: element.color,
                                textAlign: element.align,
                                fontFamily: element.fontFamily,
                                margin: 0,
                                lineHeight: 1.2
                              }}
                            >
                              {renderText(element.text, element.isDynamic)}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="mt-3">
                        <label className="form-label-custom">Preview with details:</label>
                        <div className="row g-2">
                          <div className="col-md-4">
                            <input
                              type="text"
                              className="form-control"
                              value={previewName}
                              onChange={(e) => setPreviewName(e.target.value)}
                              placeholder="Distributor name"
                              style={{ borderRadius: '8px', padding: '10px', fontSize: '13px' }}
                            />
                          </div>
                          <div className="col-md-4">
                            <input
                              type="text"
                              className="form-control"
                              value={previewShopName}
                              onChange={(e) => setPreviewShopName(e.target.value)}
                              placeholder="Shop name"
                              style={{ borderRadius: '8px', padding: '10px', fontSize: '13px' }}
                            />
                          </div>
                          <div className="col-md-4">
                            <input
                              type="text"
                              className="form-control"
                              value={previewShopAddress}
                              onChange={(e) => setPreviewShopAddress(e.target.value)}
                              placeholder="Shop address"
                              style={{ borderRadius: '8px', padding: '10px', fontSize: '13px' }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Save Banner */}
                  <div className="custom-card">
                    <div className="custom-card-header">
                      <h5 className="custom-card-title">
                        <i className="bi bi-save me-2"></i>
                        Save Banner
                      </h5>
                    </div>
                    <div className="custom-card-body">
                      <label className="form-label-custom">Banner Name</label>
                      <input
                        type="text"
                        className="form-control mb-3"
                        value={bannerName}
                        onChange={(e) => setBannerName(e.target.value)}
                        placeholder="Enter banner name (e.g., Diwali 2026)"
                        style={{
                          borderRadius: '8px',
                          padding: '12px 15px',
                          border: '1px solid #dee2e6'
                        }}
                      />
                      <button 
                        className="btn btn-custom-primary w-100" 
                        style={{ padding: '15px' }}
                        onClick={handleSaveBanner}
                      >
                        <i className="bi bi-save me-2"></i>
                        Save to Database
                      </button>
                    </div>
                  </div>
                </div>

                {/* Customization Panel */}
                <div className="col-lg-5">
                  <div className="banner-customization">
                    {/* Upload Banner Image */}
                    <div className="customization-section">
                      <div className="section-title">
                        <i className="bi bi-upload"></i>
                        Upload Banner Image
                      </div>
                      <div 
                        className="image-upload-preview" 
                        onClick={() => bannerInputRef.current?.click()}
                        style={{ maxWidth: '100%' }}
                      >
                        {currentBanner.image ? (
                          <img src={currentBanner.image} alt="Preview" />
                        ) : (
                          <div className="image-upload-placeholder">
                            <i className="bi bi-cloud-upload"></i>
                            <div style={{ fontSize: '12px' }}>Click to upload</div>
                          </div>
                        )}
                      </div>
                      <input
                        type="file"
                        ref={bannerInputRef}
                        onChange={handleBannerUpload}
                        accept="image/*"
                        style={{ display: 'none' }}
                      />
                    </div>

                    {/* Footer Space Height */}
                    <div className="customization-section">
                      <div className="section-title">
                        <i className="bi bi-arrows-vertical"></i>
                        Footer Space Height
                      </div>
                      <div className="slider-container">
                        <input
                          type="range"
                          className="slider-custom"
                          min="80"
                          max="300"
                          value={currentBanner.footerHeight}
                          onChange={(e) => setCurrentBanner({ ...currentBanner, footerHeight: Number(e.target.value) })}
                        />
                        <div className="slider-value">{currentBanner.footerHeight}px</div>
                      </div>
                    </div>

                    {/* Footer Background */}
                    <div className="customization-section">
                      <div className="section-title">
                        <i className="bi bi-palette"></i>
                        Footer Background
                      </div>
                      <div className="bg-type-toggle">
                        <button
                          className={`bg-type-btn ${currentBanner.bgType === 'solid' ? 'active' : ''}`}
                          onClick={() => setCurrentBanner({ ...currentBanner, bgType: 'solid' })}
                        >
                          <i className="bi bi-square-fill me-2"></i>
                          Solid Color
                        </button>
                        <button
                          className={`bg-type-btn ${currentBanner.bgType === 'gradient' ? 'active' : ''}`}
                          onClick={() => setCurrentBanner({ ...currentBanner, bgType: 'gradient' })}
                        >
                          <i className="bi bi-droplet-half me-2"></i>
                          Gradient
                        </button>
                      </div>
                      {currentBanner.bgType === 'solid' ? (
                        <div className="color-picker-wrapper" onClick={(e) => e.stopPropagation()}>
                          <label className="form-label-custom">Select Color</label>
                          <div 
                            className="color-preview" 
                            style={{ backgroundColor: currentBanner.solidColor }}
                            onClick={() => setShowColorPicker(showColorPicker === 'solid' ? null : 'solid')}
                          ></div>
                          {showColorPicker === 'solid' && (
                            <div className="color-picker-popover">
                              <HexColorPicker 
                                color={currentBanner.solidColor} 
                                onChange={(color) => setCurrentBanner({ ...currentBanner, solidColor: color })} 
                              />
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="gradient-picker">
                          <div className="gradient-color-item" onClick={(e) => e.stopPropagation()}>
                            <label className="form-label-custom">Color 1</label>
                            <div 
                              className="color-preview" 
                              style={{ backgroundColor: currentBanner.gradientColor1 }}
                              onClick={() => setShowColorPicker(showColorPicker === 'gradient1' ? null : 'gradient1')}
                            ></div>
                            {showColorPicker === 'gradient1' && (
                              <div className="color-picker-popover">
                                <HexColorPicker 
                                  color={currentBanner.gradientColor1} 
                                  onChange={(color) => setCurrentBanner({ ...currentBanner, gradientColor1: color })} 
                                />
                              </div>
                            )}
                          </div>
                          <div className="gradient-color-item" onClick={(e) => e.stopPropagation()}>
                            <label className="form-label-custom">Color 2</label>
                            <div 
                              className="color-preview" 
                              style={{ backgroundColor: currentBanner.gradientColor2 }}
                              onClick={() => setShowColorPicker(showColorPicker === 'gradient2' ? null : 'gradient2')}
                            ></div>
                            {showColorPicker === 'gradient2' && (
                              <div className="color-picker-popover">
                                <HexColorPicker 
                                  color={currentBanner.gradientColor2} 
                                  onChange={(color) => setCurrentBanner({ ...currentBanner, gradientColor2: color })} 
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Text Elements */}
                    <div className="customization-section">
                      <div className="section-title">
                        <i className="bi bi-fonts"></i>
                        Text Elements
                        <button 
                          className="btn btn-sm btn-custom-primary ms-auto"
                          onClick={addTextElement}
                          style={{ padding: '4px 12px', fontSize: '12px' }}
                        >
                          <i className="bi bi-plus"></i> Add Text
                        </button>
                      </div>
                      
                      {currentBanner.textElements.map((element, index) => (
                        <div key={element.id} style={{
                          padding: '12px',
                          border: selectedTextElement === element.id ? '2px solid #4CAF50' : '1px solid #e9ecef',
                          borderRadius: '8px',
                          marginBottom: '10px',
                          cursor: 'pointer'
                        }} onClick={() => setSelectedTextElement(element.id)}>
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <strong style={{ fontSize: '14px' }}>Text {index + 1}</strong>
                            <button 
                              className="btn btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteTextElement(element.id);
                              }}
                              style={{ color: '#dc3545', padding: '2px 6px' }}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                          
                          <input
                            type="text"
                            className="form-control mb-2"
                            value={element.text}
                            onChange={(e) => updateTextElement(element.id, { text: e.target.value })}
                            placeholder="Text or {name}, {shopName}, {shopAddress}"
                            style={{ fontSize: '12px', padding: '6px 10px' }}
                            onClick={(e) => e.stopPropagation()}
                          />

                          {/* Font Family */}
                          <div className="mb-2">
                            <label style={{ fontSize: '11px', color: '#6c757d' }}>Font Family</label>
                            <select
                              className="form-select form-select-sm"
                              value={element.fontFamily}
                              onChange={(e) => updateTextElement(element.id, { fontFamily: e.target.value })}
                              style={{ fontSize: '12px', padding: '6px 10px' }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {FONT_FAMILIES.map(font => (
                                <option key={font} value={font} style={{ fontFamily: font }}>
                                  {font}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: '11px', color: '#6c757d' }}>Size</label>
                              <input
                                type="number"
                                className="form-control"
                                value={element.size}
                                onChange={(e) => updateTextElement(element.id, { size: Number(e.target.value) })}
                                style={{ fontSize: '12px', padding: '6px 10px' }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                            <div className="col-6" onClick={(e) => e.stopPropagation()}>
                              <label style={{ fontSize: '11px', color: '#6c757d' }}>Color</label>
                              <div 
                                className="color-preview" 
                                style={{ 
                                  backgroundColor: element.color,
                                  height: '34px'
                                }}
                                onClick={() => setShowColorPicker(showColorPicker === element.id ? null : element.id)}
                              ></div>
                              {showColorPicker === element.id && (
                                <div className="color-picker-popover">
                                  <HexColorPicker 
                                    color={element.color} 
                                    onChange={(color) => updateTextElement(element.id, { color })} 
                                  />
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-2">
                            <label style={{ fontSize: '11px', color: '#6c757d' }}>Alignment</label>
                            <div className="alignment-buttons">
                              <button
                                className={`alignment-btn ${element.align === 'left' ? 'active' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTextElement(element.id, { align: 'left' });
                                }}
                                style={{ fontSize: '14px', padding: '6px' }}
                              >
                                <i className="bi bi-text-left"></i>
                              </button>
                              <button
                                className={`alignment-btn ${element.align === 'center' ? 'active' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTextElement(element.id, { align: 'center' });
                                }}
                                style={{ fontSize: '14px', padding: '6px' }}
                              >
                                <i className="bi bi-text-center"></i>
                              </button>
                              <button
                                className={`alignment-btn ${element.align === 'right' ? 'active' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTextElement(element.id, { align: 'right' });
                                }}
                                style={{ fontSize: '14px', padding: '6px' }}
                              >
                                <i className="bi bi-text-right"></i>
                              </button>
                            </div>
                          </div>

                          <div className="form-check mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={element.isDynamic}
                              onChange={(e) => {
                                updateTextElement(element.id, { 
                                  isDynamic: e.target.checked
                                });
                              }}
                              onClick={(e) => e.stopPropagation()}
                            />
                            <label className="form-check-label" style={{ fontSize: '12px' }}>
                              Dynamic Field (use {'{name}'}, {'{shopName}'}, {'{shopAddress}'})
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Campaigns Tab */}
          {activeTab === 'campaigns' && (
            <>
              <h2 className="page-title">Campaign Tracking</h2>
              <div className="custom-card">
                <div className="custom-card-header">
                  <h5 className="custom-card-title">
                    <i className="bi bi-megaphone me-2"></i>
                    Campaign History
                  </h5>
                </div>
                <div className="custom-card-body">
                  <div className="table-responsive">
                    <table className="table custom-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Campaign Name</th>
                          <th>Sent</th>
                          <th>Pending</th>
                          <th>Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mockCampaigns.map((campaign, index) => (
                          <tr key={campaign.id}>
                            <td>{index + 1}</td>
                            <td>
                              <strong>{campaign.name}</strong>
                            </td>
                            <td>
                              <span style={{ color: '#28a745', fontWeight: 600 }}>
                                {campaign.sent}
                              </span>
                            </td>
                            <td>
                              <span style={{ color: '#ffc107', fontWeight: 600 }}>
                                {campaign.pending}
                              </span>
                            </td>
                            <td>{campaign.date}</td>
                            <td>
                              <span className={`campaign-badge ${campaign.status}`}>
                                {campaign.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Scheduler Tab */}
          {activeTab === 'scheduler' && (
            <>
              <h2 className="page-title">WhatsApp Scheduler</h2>
              
              <div className="custom-card mb-4">
                <div className="custom-card-header">
                  <h5 className="custom-card-title">
                    <i className="bi bi-calendar-event me-2"></i>
                    Schedule New Campaign
                  </h5>
                </div>
                <div className="custom-card-body">
                  {savedBanners.length === 0 ? (
                    <div className="alert alert-warning" role="alert">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      No banners available. Please create and save a banner first in the Banner Manager.
                    </div>
                  ) : (
                    <>
                      {/* Select Banner */}
                      <div className="mb-3">
                        <label className="form-label-custom">
                          <i className="bi bi-image me-2"></i>
                          Select Banner
                        </label>
                        <select 
                          className="form-control"
                          value={selectedBanner || ''}
                          onChange={(e) => setSelectedBanner(Number(e.target.value))}
                          style={{
                            borderRadius: '8px',
                            padding: '12px 15px',
                            border: '1px solid #dee2e6'
                          }}
                        >
                          <option value="">Choose a banner...</option>
                          {savedBanners.map(banner => (
                            <option key={banner.id} value={banner.id}>
                              {banner.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* User Selection */}
                      <div className="mb-3">
                        <label className="form-label-custom">
                          <i className="bi bi-people me-2"></i>
                          Select Distributors (Only Active Users)
                        </label>
                        <div className="bg-type-toggle">
                          <button
                            className={`bg-type-btn ${userSelectionType === 'all' ? 'active' : ''}`}
                            onClick={() => {
                              setUserSelectionType('all');
                              setSelectedUsers([]);
                            }}
                          >
                            <i className="bi bi-people-fill me-2"></i>
                            All Active ({users.filter(u => u.status === 'active').length})
                          </button>
                          <button
                            className={`bg-type-btn ${userSelectionType === 'specific' ? 'active' : ''}`}
                            onClick={() => setUserSelectionType('specific')}
                          >
                            <i className="bi bi-person-check me-2"></i>
                            Specific Users
                          </button>
                        </div>
                      </div>

                      {/* Specific Users Selection */}
                      {userSelectionType === 'specific' && (
                        <div className="mb-3" style={{
                          maxHeight: '250px',
                          overflowY: 'auto',
                          border: '1px solid #e9ecef',
                          borderRadius: '8px',
                          padding: '12px'
                        }}>
                          {users.filter(u => u.status === 'active').map(user => (
                            <div key={user.id} className="form-check" style={{ marginBottom: '10px', padding: '8px', borderRadius: '6px', backgroundColor: selectedUsers.includes(user.id) ? '#e8f5e9' : 'transparent' }}>
                              <input
                                className="form-check-input"
                                type="checkbox"
                                checked={selectedUsers.includes(user.id)}
                                onChange={() => toggleUserSelection(user.id)}
                                id={`user-${user.id}`}
                              />
                              <label className="form-check-label" htmlFor={`user-${user.id}`} style={{ fontSize: '14px', cursor: 'pointer' }}>
                                <strong>{user.name}</strong> - {user.mobile}
                                <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '2px' }}>
                                  {user.shopName}
                                </div>
                              </label>
                            </div>
                          ))}
                          {users.filter(u => u.status === 'active').length === 0 && (
                            <p style={{ textAlign: 'center', color: '#6c757d', margin: '20px 0' }}>
                              No active users available
                            </p>
                          )}
                        </div>
                      )}

                      {/* Schedule Toggle */}
                      <div className="schedule-toggle">
                        <div 
                          className={`toggle-switch ${scheduleEnabled ? 'active' : ''}`}
                          onClick={() => setScheduleEnabled(!scheduleEnabled)}
                        >
                          <div className="toggle-slider"></div>
                        </div>
                        <span style={{ fontWeight: 500 }}>
                          {scheduleEnabled ? 'Schedule for Later' : 'Send Now'}
                        </span>
                      </div>

                      {/* Date Time Picker */}
                      {scheduleEnabled && (
                        <div className="mb-3">
                          <label className="form-label-custom">Select Date & Time</label>
                          <input
                            type="datetime-local"
                            className="datetime-input"
                            value={scheduleDateTime}
                            onChange={(e) => setScheduleDateTime(e.target.value)}
                          />
                        </div>
                      )}

                      {/* Summary */}
                      <div className="alert alert-info mb-3" role="alert" style={{ borderRadius: '8px' }}>
                        <strong><i className="bi bi-info-circle me-2"></i>Campaign Summary:</strong><br/>
                        <div style={{ marginTop: '10px', fontSize: '14px' }}>
                          <div style={{ marginBottom: '5px' }}>
                            📋 Banner: <strong>{selectedBanner ? savedBanners.find(b => b.id === selectedBanner)?.name : 'Not selected'}</strong>
                          </div>
                          <div style={{ marginBottom: '5px' }}>
                            👥 Users: <strong>
                              {userSelectionType === 'all' 
                                ? `All Active Users (${users.filter(u => u.status === 'active').length})` 
                                : `${selectedUsers.filter(id => users.find(u => u.id === id)?.status === 'active').length} Selected Active Users`}
                            </strong>
                          </div>
                          <div>
                            ⏰ Schedule: <strong>{scheduleEnabled ? (scheduleDateTime || 'Not set') : 'Send Immediately'}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <button 
                        className="btn btn-custom-primary w-100" 
                        style={{ padding: '15px' }}
                        onClick={handleScheduleCampaign}
                      >
                        <i className="bi bi-whatsapp me-2"></i>
                        {scheduleEnabled ? 'Schedule Campaign' : 'Send Now'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Scheduled Campaigns List */}
              <div className="custom-card">
                <div className="custom-card-header">
                  <h5 className="custom-card-title">
                    <i className="bi bi-clock-history me-2"></i>
                    Scheduled Campaigns
                  </h5>
                </div>
                <div className="custom-card-body">
                  {mockCampaigns.filter(c => c.status === 'scheduled').length > 0 ? (
                    mockCampaigns.filter(c => c.status === 'scheduled').map(campaign => (
                      <div 
                        key={campaign.id}
                        style={{
                          padding: '15px',
                          border: '1px solid #e9ecef',
                          borderRadius: '8px',
                          marginBottom: '10px'
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <strong>{campaign.name}</strong>
                            <div style={{ fontSize: '14px', color: '#6c757d', marginTop: '5px' }}>
                              <i className="bi bi-calendar me-2"></i>
                              {campaign.date}
                            </div>
                            <div style={{ fontSize: '14px', color: '#6c757d', marginTop: '5px' }}>
                              <i className="bi bi-people me-2"></i>
                              {campaign.pending} distributors
                            </div>
                          </div>
                          <button className="btn btn-sm btn-outline-danger">
                            <i className="bi bi-x-circle me-1"></i>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: '#6c757d', textAlign: 'center', padding: '20px 0' }}>
                      <i className="bi bi-calendar-x" style={{ fontSize: '48px', display: 'block', marginBottom: '10px', opacity: 0.3 }}></i>
                      No scheduled campaigns
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <>
              <h2 className="page-title">Settings</h2>
              <div className="custom-card">
                <div className="custom-card-header">
                  <h5 className="custom-card-title">
                    <i className="bi bi-gear me-2"></i>
                    Application Settings
                  </h5>
                </div>
                <div className="custom-card-body">
                  <p style={{ color: '#6c757d' }}>Settings panel coming soon...</p>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
