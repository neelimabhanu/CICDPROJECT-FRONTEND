import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { coursesAPI, enrollmentsAPI, filesAPI} from '../services/api';

const Dashboard = ({ user }) => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [adminFiles, setAdminFiles] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const [coursesResponse, filesResponse, announcementsResponse] = await Promise.all([
        coursesAPI.getAll(),
        filesAPI.getUserFiles(user.id),
        announcementsAPI.getUserAnnouncements(user.id)
      ]);

      setCourses(coursesResponse.data);
      setAdminFiles(filesResponse.data || []);
      setAnnouncements(announcementsResponse.data || []);
      // In your Dashboard component, update the enrollment fetching:
const fetchDashboardData = async () => {
  try {
    const [coursesResponse, filesResponse, announcementsResponse] = await Promise.all([
      coursesAPI.getAll(),
      filesAPI.getUserFiles(user.id),
      announcementsAPI.getUserAnnouncements(user.id)
    ]);

    setCourses(coursesResponse.data);
    setAdminFiles(filesResponse.data || []);
    setAnnouncements(announcementsResponse.data || []);

    // For students, get enrollments
    if (user.role === 'STUDENT') {
      try {
        const enrollmentsResponse = await enrollmentsAPI.getByStudent(user.id);
        setEnrollments(enrollmentsResponse.data || []);
      } catch (error) {
        console.log('No enrollments found:', error);
        setEnrollments([]);
      }
    }

    generateRecentActivity();
    calculateStats();

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
  } finally {
    setLoading(false);
  }
};

      // For students, get enrollments
      if (user.role === 'STUDENT') {
        try {
          const enrollmentsResponse = await enrollmentsAPI.getByStudent(user.id);
          setEnrollments(enrollmentsResponse.data || []);
        } catch (error) {
          console.log('No enrollments found:', error);
          setEnrollments([]);
        }
      }

      // Generate recent activity
      generateRecentActivity();
      calculateStats();

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateRecentActivity = () => {
    const activities = [];
    
    // Add announcements as activities
    announcements.slice(0, 3).forEach(announcement => {
      activities.push({
        type: 'announcement',
        message: `New announcement: ${announcement.title}`,
        time: new Date(announcement.createdAt).toLocaleDateString(),
        icon: '📢'
      });
    });

    // Add files as activities
    adminFiles.slice(0, 2).forEach(file => {
      activities.push({
        type: 'file',
        message: `New file shared: ${file.originalName}`,
        time: new Date(file.uploadedAt).toLocaleDateString(),
        icon: '📁'
      });
    });

    // Add enrollment activities
    enrollments.forEach(enrollment => {
      activities.push({
        type: 'enrollment',
        message: `Enrolled in new course`,
        time: new Date(enrollment.enrolledAt).toLocaleDateString(),
        icon: '🎓'
      });
    });

    setRecentActivity(activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5));
  };

  const calculateStats = () => {
    if (user.role === 'STUDENT') {
      const totalCourses = enrollments.length;
      const completedCourses = enrollments.filter(e => e.progress === 100).length;
      const inProgressCourses = totalCourses - completedCourses;
      const averageProgress = enrollments.length > 0 
        ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
        : 0;

      setStats({
        totalCourses,
        completedCourses,
        inProgressCourses,
        averageProgress
      });
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (!user) {
    return (
      <div className="container">
        <div className="auth-required">
          <div className="auth-message">
            <h2>Welcome to Learning Hub</h2>
            <p>Please log in to access your personalized dashboard</p>
            <div className="auth-actions">
              <Link to="/login" className="btn btn-primary">Login</Link>
              <Link to="/register" className="btn btn-secondary">Register</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container">
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="dashboard">
        {/* Header Section */}
        <div className="dashboard-header">
          <div className="welcome-section">
            <h1>{getGreeting()}, {user.username}! 👋</h1>
            <p className="welcome-subtitle">
              {user.role === 'STUDENT' && 'Continue your learning journey'}
              {user.role === 'INSTRUCTOR' && 'Manage your courses and students'}
              {user.role === 'ADMIN' && 'Monitor platform performance'}
            </p>
          </div>
          <div className="user-badge">
            <div className="avatar">{user.username.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <span className="username">{user.username}</span>
              <span className="role-badge">{user.role}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="dashboard-tabs">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            🏫 Courses
          </button>
          <button 
            className={`tab-btn ${activeTab === 'content' ? 'active' : ''}`}
            onClick={() => setActiveTab('content')}
          >
            📚 Learning Content
          </button>
          <button 
            className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            🔔 Recent Activity
          </button>
        </div>

        {/* Content Sections */}
        <div className="dashboard-content">
          {activeTab === 'overview' && (
            <div className="overview-grid">
              {/* Statistics Cards */}
              {user.role === 'STUDENT' && (
                <div className="stats-grid">
                  <div className="stat-card primary">
                    <div className="stat-icon">📚</div>
                    <div className="stat-content">
                      <h3>{stats.totalCourses || 0}</h3>
                      <p>Enrolled Courses</p>
                    </div>
                  </div>
                  <div className="stat-card success">
                    <div className="stat-icon">🎓</div>
                    <div className="stat-content">
                      <h3>{stats.completedCourses || 0}</h3>
                      <p>Completed</p>
                    </div>
                  </div>
                  <div className="stat-card warning">
                    <div className="stat-icon">⏳</div>
                    <div className="stat-content">
                      <h3>{stats.inProgressCourses || 0}</h3>
                      <p>In Progress</p>
                    </div>
                  </div>
                  <div className="stat-card info">
                    <div className="stat-icon">📈</div>
                    <div className="stat-content">
                      <h3>{stats.averageProgress || 0}%</h3>
                      <p>Average Progress</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="quick-actions card">
                <h3>Quick Actions</h3>
                <div className="action-buttons">
                  <Link to="/courses" className="action-btn primary">
                    <span>📚</span>
                    Browse Courses
                  </Link>
                  {user.role === 'INSTRUCTOR' && (
                    <Link to="/courses/create" className="action-btn success">
                      <span>➕</span>
                      Create Course
                    </Link>
                  )}
                  {user.role === 'ADMIN' && (
                    <Link to="/admin" className="action-btn warning">
                      <span>⚙️</span>
                      Admin Panel
                    </Link>
                  )}
                  <Link to="/profile" className="action-btn info">
                    <span>👤</span>
                    My Profile
                  </Link>
                </div>
              </div>

              {/* Recent Announcements */}
              <div className="recent-announcements card">
                <h3>Latest Announcements</h3>
                {announcements.length > 0 ? (
                  <div className="announcements-list">
                    {announcements.slice(0, 3).map(announcement => (
                      <div key={announcement.id} className="announcement-item">
                        <div className="announcement-icon">📢</div>
                        <div className="announcement-content">
                          <h4>{announcement.title}</h4>
                          <p>{announcement.message.substring(0, 100)}...</p>
                          <small>{new Date(announcement.createdAt).toLocaleDateString()}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No announcements yet.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="courses-section">
              <h2>Your Learning Path</h2>
              
              {user.role === 'STUDENT' ? (
                <div className="enrolled-courses">
                  <h3>Your Enrolled Courses</h3>
                  {enrollments.length === 0 ? (
                    <div className="empty-state">
                      <p>You haven't enrolled in any courses yet.</p>
                      <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
                    </div>
                  ) : (
                    <div className="course-grid">
                      {enrollments.map((enrollment) => {
                        const course = courses.find(c => c.id === enrollment.course.id);
                        return course ? (
                          <div key={enrollment.id} className="course-card">
                            <div className="course-card-content">
                              <h4 className="course-card-title">{course.title}</h4>
                              <p className="course-card-description">
                                {course.description && course.description.length > 100
                                  ? `${course.description.substring(0, 100)}...`
                                  : course.description
                                }
                              </p>
                              <div className="progress-container">
                                <div className="progress-bar">
                                  <div 
                                    className="progress-fill" 
                                    style={{ width: `${enrollment.progress}%` }}
                                  ></div>
                                </div>
                                <span className="progress-text">{enrollment.progress}% Complete</span>
                              </div>
                              <Link 
                                to={`/courses/${course.id}`} 
                                className="btn btn-primary"
                              >
                                {enrollment.progress === 0 ? 'Start Learning' : 'Continue'}
                              </Link>
                            </div>
                          </div>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="all-courses">
                  <h3>Available Courses</h3>
                  <div className="course-grid">
                    {courses.map(course => (
                      <div key={course.id} className="course-card">
                        <div className="course-card-content">
                          <h4>{course.title}</h4>
                          <p>{course.description}</p>
                          <p><strong>Instructor:</strong> {course.instructor?.username}</p>
                          <Link to={`/courses/${course.id}`} className="btn btn-primary">
                            View Course
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'content' && (
            <div className="content-section">
              <h2>Learning Resources</h2>
              
              {/* Admin Shared Files */}
              <div className="admin-files">
                <h3>📁 Files Shared by Admin</h3>
                {adminFiles.length > 0 ? (
                  <div className="files-grid">
                    {adminFiles.map(file => (
                      <div key={file.id} className="file-card">
                        <div className="file-icon">📄</div>
                        <div className="file-info">
                          <h4>{file.originalName}</h4>
                          <p>Size: {(file.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                          <p>Uploaded: {new Date(file.uploadedAt).toLocaleDateString()}</p>
                        </div>
                        <button 
                          onClick={() => filesAPI.downloadFile(file.id)}
                          className="btn btn-secondary"
                        >
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No files shared yet.</p>
                )}
              </div>

              {/* Learning Materials */}
              <div className="learning-materials">
                <h3>🎯 Quick Learning</h3>
                <div className="materials-grid">
                  <div className="material-card">
                    <h4>Python Basics</h4>
                    <p>Learn fundamental Python programming concepts</p>
                    <div className="material-actions">
                      <button className="btn btn-primary">Start Learning</button>
                    </div>
                  </div>
                  <div className="material-card">
                    <h4>Web Development</h4>
                    <p>HTML, CSS, and JavaScript fundamentals</p>
                    <div className="material-actions">
                      <button className="btn btn-primary">Start Learning</button>
                    </div>
                  </div>
                  <div className="material-card">
                    <h4>Database Design</h4>
                    <p>SQL and database management basics</p>
                    <div className="material-actions">
                      <button className="btn btn-primary">Start Learning</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="activity-section">
              <h2>Recent Activity</h2>
              <div className="activity-list">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <div key={index} className="activity-item">
                      <div className="activity-icon">{activity.icon}</div>
                      <div className="activity-content">
                        <p className="activity-message">{activity.message}</p>
                        <span className="activity-time">{activity.time}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <p>No recent activity to display.</p>
                    <p>Start exploring courses to see your activity here!</p>
                  </div>
                )}
              </div>

              {/* System Status */}
              <div className="system-status card">
                <h3>📈 Your Learning Statistics</h3>
                <div className="status-grid">
                  <div className="status-item">
                    <span className="status-label">Days Active</span>
                    <span className="status-value">7</span>
                  </div>
                  <div className="status-item">
                    <span className="status-label">Courses Started</span>
                    <span className="status-value">{stats.totalCourses || 0}</span>
                  </div>
                  <div className="status-item">
                    <span className="status-label">Hours Learned</span>
                    <span className="status-value">12</span>
                  </div>
                  <div className="status-item">
                    <span className="status-label">Achievements</span>
                    <span className="status-value">3</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;