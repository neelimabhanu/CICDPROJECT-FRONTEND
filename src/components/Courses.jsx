import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { coursesAPI } from '../services/api';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await coursesAPI.getAll();
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      try {
        const response = await coursesAPI.search(searchTerm);
        setCourses(response.data);
      } catch (error) {
        console.error('Error searching courses:', error);
      }
    } else {
      fetchCourses();
    }
  };

  if (loading) {
    return <div>Loading courses...</div>;
  }
  

  return (
    <div className="container">
      <div className="courses">
        <h1>Available Courses</h1>
        
        <div className="search-bar" style={{ marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '10px', width: '300px', marginRight: '10px' }}
          />
          <button onClick={handleSearch} className="btn btn-primary">
            Search
          </button>
        </div>
        
        <div className="course-grid">
          {courses.map(course => (
            <div key={course.id} className="course-card">
              <div className="course-card-content">
                <h3 className="course-card-title">{course.title}</h3>
                <p className="course-card-description">
                  {course.description && course.description.length > 100
                    ? `${course.description.substring(0, 100)}...`
                    : course.description
                  }
                </p>
                <p>Instructor: {course.instructor?.username}</p>
                <Link 
                  to={`/courses/${course.id}`} 
                  className="btn btn-primary"
                >
                  View Course
                </Link>
              </div>
            </div>
          ))}
        </div>

        {courses.length === 0 && (
          <p>No courses available yet.</p>
        )}
      </div>
    </div>
  );
};

export default Courses;