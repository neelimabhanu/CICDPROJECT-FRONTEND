import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { coursesAPI, enrollmentsAPI, modulesAPI } from '../services/api';

const CourseDetail = ({ user }) => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourseData();
  }, [id, user]);

  const fetchCourseData = async () => {
    try {
      setError('');
      
      const [courseResponse, modulesResponse] = await Promise.all([
        coursesAPI.getById(id),
        modulesAPI.getByCourse(id)
      ]);

      setCourse(courseResponse.data);
      setModules(modulesResponse.data);

      if (user && user.role === 'STUDENT') {
        await checkEnrollment();
      }
    } catch (error) {
      console.error('Error fetching course details:', error);
      setError('Failed to load course details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const response = await enrollmentsAPI.getByStudentAndCourse(user.id, id);
      setEnrollment(response.data);
      setIsEnrolled(true);
    } catch (error) {
      // 404 is expected if not enrolled
      if (error.response?.status !== 404) {
        console.error('Error checking enrollment:', error);
      }
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      alert('Please log in to enroll in courses');
      return;
    }

    if (user.role !== 'STUDENT') {
      alert('Only students can enroll in courses');
      return;
    }

    try {
      const enrollmentData = {
        studentId: user.id,
        courseId: parseInt(id)
      };

      const response = await enrollmentsAPI.create(enrollmentData);
      setEnrollment(response.data);
      setIsEnrolled(true);
      alert('Successfully enrolled in the course!');
    } catch (error) {
      console.error('Error enrolling in course:', error);
      if (error.response?.status === 400) {
        alert('You are already enrolled in this course!');
      } else {
        alert('Enrollment failed. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading course details...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container">
        <div className="error">Course not found.</div>
        <Link to="/courses" className="btn btn-primary">Back to Courses</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="course-detail">
        {error && <div className="error-message">{error}</div>}
        
        <div className="course-header">
          <h1>{course.title}</h1>
          <p className="course-description">{course.description}</p>
          <p className="instructor">
            <strong>Instructor:</strong> {course.instructor?.username || 'Unknown Instructor'}
          </p>
        </div>
        
        <div className="enrollment-section">
          {!isEnrolled ? (
            <button onClick={handleEnroll} className="btn btn-primary enroll-btn">
              Enroll in this Course
            </button>
          ) : (
            <div className="enrollment-status">
              <div className="enrollment-badge">✅ Enrolled</div>
              {enrollment && (
                <>
                  <div className="progress-container">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${enrollment.progress}%` }}
                      ></div>
                    </div>
                    <span className="progress-text">Progress: {enrollment.progress}%</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        
        <div className="modules-section">
          <h2>Course Content</h2>
          {modules.length === 0 ? (
            <div className="empty-modules">
              <p>No modules available for this course yet.</p>
              <p>Check back soon for updated content!</p>
            </div>
          ) : (
            <div className="modules-list">
              {modules.map((module, index) => (
                <div key={module.id || index} className="module-card">
                  <div className="module-header">
                    <h3 className="module-title">
                      <span className="module-number">Module {index + 1}:</span> {module.title}
                    </h3>
                  </div>
                  <p className="module-content">
                    {module.content && module.content.length > 200
                      ? `${module.content.substring(0, 200)}...`
                      : module.content
                    }
                  </p>
                  <div className="module-actions">
                    {isEnrolled && (
                      <button className="btn btn-secondary study-btn">
                        📖 Study Module
                      </button>
                    )}
                    {module.quiz && isEnrolled && (
                      <Link 
                        to={`/quiz/${module.quiz.id}`}
                        className="btn btn-primary quiz-btn"
                      >
                        🧩 Take Quiz
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="course-actions">
          <Link to="/courses" className="btn btn-secondary">
            ← Back to All Courses
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;