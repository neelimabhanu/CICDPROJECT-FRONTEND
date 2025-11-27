import { useState, useEffect } from 'react';
import { usersAPI, coursesAPI, filesAPI } from '../services/api'; // REMOVED EXTRA COMMA

const AdminDashboard = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);
  
  // Upload states
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [announcement, setAnnouncement] = useState({ 
    title: '', 
    message: '',
    targetUsers: 'all'
  });
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [uploadMessage, setUploadMessage] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [usersResponse, coursesResponse] = await Promise.all([
        usersAPI.getAll(),
        coursesAPI.getAll()
      ]);
      setUsers(usersResponse.data);
      setCourses(coursesResponse.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    
    // Check if user is logged in
    if (!user) {
      setUploadMessage('❌ Please log in first');
      return;
    }

    if (!selectedFile) {
      setUploadMessage('❌ Please select a file first!');
      return;
    }

    try {
      setUploadProgress(0);
      setUploadMessage('Uploading...');

      console.log('Starting file upload...');
      console.log('Selected file:', selectedFile.name);
      console.log('User ID:', user.id);
      console.log('JWT Token exists:', !!localStorage.getItem('token'));

      // Create FormData
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('userId', user.id.toString());

      // Log FormData contents for debugging
      console.log('FormData contents:');
      for (let [key, value] of formData.entries()) {
        console.log(key, value);
      }

      const response = await filesAPI.upload(formData);
      
      console.log('Upload successful! Response:', response);
      setUploadMessage('✅ File uploaded successfully!');
      setSelectedFile(null);
      setUploadProgress(100);
      
      // Refresh data
      fetchAdminData();
      
    } catch (error) {
      console.error('❌ Upload error details:', error);
      console.error('Error response:', error.response);
      
      if (error.response) {
        // Server responded with error status
        setUploadMessage(`❌ Upload failed: ${error.response.status} - ${error.response.data}`);
      } else if (error.request) {
        // Request was made but no response received
        setUploadMessage('❌ No response from server. Check if backend is running.');
      } else {
        // Something else happened
        setUploadMessage('❌ Upload failed: ' + error.message);
      }
      setUploadProgress(0);
    }
  };

  const handleAnnouncement = async (e) => {
    e.preventDefault();
    if (!announcement.title || !announcement.message || !user) {
      setUploadMessage('Please fill in all fields!');
      return;
    }

    try {
      const announcementData = {
        title: announcement.title,
        message: announcement.message
      };
      
      // Use filesAPI since announcements are handled in FileController
      const response = await filesAPI.createAnnouncement(announcementData, {
        params: { userId: user.id }
      });
      
      console.log('Announcement response:', response);
      setUploadMessage('✅ Announcement sent to users!');
      setAnnouncement({ title: '', message: '', targetUsers: 'all' });
      setSelectedUsers([]);
      
    } catch (error) {
      console.error('Announcement error:', error);
      setUploadMessage('❌ Announcement failed: ' + error.message);
    }
  };

  const handleUserSelection = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const getTargetUsersCount = () => {
    switch (announcement.targetUsers) {
      case 'all': return users.length;
      case 'students': return users.filter(u => u.role === 'STUDENT').length;
      case 'instructors': return users.filter(u => u.role === 'INSTRUCTOR').length;
      case 'specific': return selectedUsers.length;
      default: return 0;
    }
  };

  if (loading) return <div className="loading">Loading admin dashboard...</div>;

  return (
    <div className="container">
      <div className="admin-dashboard">
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user?.username}! Manage content and communicate with users</p>
        
        {/* Navigation Tabs */}
        <div className="admin-tabs">
          <button 
            onClick={() => setActiveTab('users')} 
            className={activeTab === 'users' ? 'active' : ''}
          >
            👥 Users ({users.length})
          </button>
          <button 
            onClick={() => setActiveTab('courses')} 
            className={activeTab === 'courses' ? 'active' : ''}
          >
            📚 Courses ({courses.length})
          </button>
          <button 
            onClick={() => setActiveTab('upload')} 
            className={activeTab === 'upload' ? 'active' : ''}
          >
            📤 Share Content
          </button>
          <button 
            onClick={() => setActiveTab('announcements')} 
            className={activeTab === 'announcements' ? 'active' : ''}
          >
            📢 Announcements
          </button>
        </div>

        {/* Upload Message */}
        {uploadMessage && (
          <div className={`message ${uploadMessage.includes('✅') ? 'success' : 'error'}`}>
            {uploadMessage}
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="tab-content">
            <h2>Share Files with Users</h2>
            
            <div className="upload-section">
              <div className="upload-form">
                <h3>📁 Upload File</h3>
                
                <div className="form-group">
                  <label>Select File:</label>
                  <input 
                    type="file" 
                    onChange={(e) => {
                      setSelectedFile(e.target.files[0]);
                      setUploadMessage(''); // Clear previous messages
                    }}
                    className="file-input"
                  />
                  {selectedFile && (
                    <p style={{marginTop: '10px', color: '#666'}}>
                      Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                </div>

                <button 
                  onClick={handleFileUpload} 
                  className="btn btn-primary"
                  disabled={!selectedFile}
                >
                  📤 Upload File
                </button>
              </div>

              <div className="upload-info">
                <h4>📋 Recently Shared Files</h4>
                <div className="recent-files">
                  <p>No files shared yet. Upload your first file!</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Announcements Tab */}
        {activeTab === 'announcements' && (
          <div className="tab-content">
            <h2>Send Announcements</h2>
            
            <div className="announcement-form">
              <div className="form-group">
                <label>Announcement Title:</label>
                <input
                  type="text"
                  value={announcement.title}
                  onChange={(e) => setAnnouncement({...announcement, title: e.target.value})}
                  placeholder="Important update..."
                />
              </div>

              <div className="form-group">
                <label>Message:</label>
                <textarea
                  value={announcement.message}
                  onChange={(e) => setAnnouncement({...announcement, message: e.target.value})}
                  placeholder="Type your announcement message here..."
                  rows="5"
                />
              </div>

              <button 
                onClick={handleAnnouncement}
                className="btn btn-primary"
                disabled={!announcement.title || !announcement.message}
              >
                📢 Send Announcement
              </button>
            </div>
          </div>
        )}

        {/* Other tabs */}
        {activeTab === 'users' && (
          <div className="tab-content">
            <h2>User Management</h2>
            <div className="users-grid">
              {users.map(user => (
                <div key={user.id} className="user-card">
                  <div className="user-header">
                    <h3>{user.username}</h3>
                    <span className={`role-badge ${user.role.toLowerCase()}`}>
                      {user.role}
                    </span>
                  </div>
                  <p>📧 {user.email}</p>
                  <p>🆔 ID: {user.id}</p>
                  <p>📅 Joined: {new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="tab-content">
            <h2>Course Management</h2>
            <div className="courses-grid">
              {courses.map(course => (
                <div key={course.id} className="course-card">
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  <p>Instructor: {course.instructor?.username}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;